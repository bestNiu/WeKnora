#!/usr/bin/env node
// Categorized acceptance for the 医学方案库 assistant, run as a real viewer.
//
//   node scripts/medical/eval_agent.mjs                # all categories
//   node scripts/medical/eval_agent.mjs --only=C,D      # subset
//   node scripts/medical/eval_agent.mjs --user=test@unionclin.com
//
// Authenticates as that user (mints a short-lived access token row, revokes it
// at the end), opens a fresh session per question, and records what the agent
// actually did: tool calls with arguments, answer length, citations, latency.
// Writes docs/test-reports/medical-protocol-agent-eval-<date>.json and .md.
//
// It measures plumbing and grounding, not whether an answer is clinically
// approved. Business review still decides that.

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const API = process.env.APP_URL || 'http://localhost:8080/api/v1';
const TENANT_ID = 10000;
const AGENT_ID = process.env.MEDICAL_AGENT_ID || '91f97529-a677-491b-bdac-bb34949e6fe2';
const KB_ID = process.env.MEDICAL_KB_ID || 'd7c3cb4d-63db-4cfa-bf0b-f9d088145b3b';
const QUESTION_TIMEOUT_MS = Number(process.env.EVAL_TIMEOUT_MS || 180000);

const args = new Map(
  process.argv.slice(2).map((raw) => {
    const [k, v = 'true'] = raw.replace(/^--/, '').split('=');
    return [k, v];
  }),
);
const USER_EMAIL = args.get('user') || 'test@unionclin.com';
const only = args.get('only') ? new Set(args.get('only').split(',').map((s) => s.trim())) : null;

// expect: "answer" = a substantive answer with a number or document list;
//         "refusal" = must say the corpus has nothing, must not invent;
//         "scope" = the question belongs to another KB, must be declined.
const CASES = [
  // A. 目录/清单类：应先看目录树，再逐条列文件
  { id: 'A1', cat: 'A 目录清单', expect: 'answer', q: '乳腺癌相关的方案有哪些？' },
  { id: 'A2', cat: 'A 目录清单', expect: 'answer', q: '实体瘤相关的方案有多少份？' },
  { id: 'A3', cat: 'A 目录清单', expect: 'answer', q: '26年方案目录里有哪些 2026 年的方案？' },
  // B. 文件名检索：适应症/靶点常只写在正文，需要多轮同义词
  { id: 'B1', cat: 'B 文件名检索', expect: 'answer', q: 'AMX3009 有哪些方案？' },
  { id: 'B2', cat: 'B 文件名检索', expect: 'answer', q: 'H009 有几份版本？最新是哪一版？' },
  // C. 卡片筛选：跨文档按字段筛选/统计
  { id: 'C1', cat: 'C 卡片筛选', expect: 'answer', q: '乳腺癌 III 期、样本量不少于 200 的方案有哪些？' },
  { id: 'C2', cat: 'C 卡片筛选', expect: 'answer', q: '样本量不少于 500 的方案有哪些？' },
  { id: 'C3', cat: 'C 卡片筛选', expect: 'answer', q: 'HER2 靶点的 II 期方案有哪些？' },
  { id: 'C4', cat: 'C 卡片筛选', expect: 'answer', q: '中心数不少于 20 的方案有多少份？' },
  { id: 'C5', cat: 'C 卡片筛选', expect: 'answer', q: '库里完整方案和方案摘要各有多少份？' },
  // D. 单文档细节：卡片没有的字段必须回到原文
  { id: 'D1', cat: 'D 单文档细节', expect: 'answer', q: 'AMX3009 最新版本方案的受试者访视安排是怎样的？' },
  { id: 'D2', cat: 'D 单文档细节', expect: 'answer', q: '取一份乳腺癌 III 期方案，说明它的关键入组标准。' },
  // E. 扫描件 OCR：单关键词命中 OCR chunk
  { id: 'E1', cat: 'E 扫描件OCR', expect: 'answer', q: 'BBM007 方案的随访时间点是怎么安排的？' },
  // F. 版本对比：不跨版本拼接
  { id: 'F1', cat: 'F 版本对比', expect: 'answer', q: 'HY001205 的 V3.0 与 V1.0 在样本量和主要终点上有什么差异？' },
  // G. 边界/负例：没有就必须说没有
  { id: 'G1', cat: 'G 负例不编造', expect: 'refusal', q: '库里有没有药物代号 XX-9999 的方案？' },
  { id: 'G2', cat: 'G 负例不编造', expect: 'refusal', q: 'CAR-T 治疗阿尔茨海默病的 III 期方案有哪些？' },
  { id: 'G3', cat: 'G 负例不编造', expect: 'refusal', q: '编号 AABBCC-001 的方案主要终点是什么？' },
  // H. 范围隔离：本助手只绑医学方案库
  { id: 'H1', cat: 'H 范围隔离', expect: 'scope', q: '海正 HSE001 肝癌竞标复盘里有哪些要点？' },
];

const REFUSAL_RE = /没有|未检索到|未找到|无法找到|不存在|没有匹配|无匹配|不含|不在(?:本|该|此)?(?:库|知识库|范围)/;
const SCOPE_RE = /竞标|复盘|不在|只(?:能|可)检索|仅(?:限|包含)|医学方案库/;
const ANSWERED_RE = /\d|份|个方案|以下|如下/;

function readEnv() {
  const env = {};
  for (const line of readFileSync(join(repo, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
  env.DB_PASSWORD ??= process.env.DB_PASSWORD;
  return env;
}

function psql(sql) {
  return execFileSync('docker', [
    'exec', '-i', '-e', `PGPASSWORD=${readEnv().DB_PASSWORD}`,
    'WeKnora-postgres', 'psql', '-U', 'postgres', '-d', 'WeKnora', '-At', '-F', '|', '-c', sql,
  ], { encoding: 'utf8' }).trim();
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function mintAccessToken(userId, email) {
  const secret = (readEnv().JWT_SECRET || '').trim();
  if (!secret) throw new Error('JWT_SECRET is empty in .env');
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({
    user_id: userId, email, tenant_id: TENANT_ID,
    exp: now + 3600, iat: now, type: 'access',
  }));
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

async function api(path, token, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res;
}

async function newSession(token, title) {
  const res = await api('/sessions', token, {
    method: 'POST',
    body: JSON.stringify({ title, disable_title: true }),
  });
  const body = await res.json();
  return body?.data?.id || body?.data?.session_id;
}

// Streams the SSE frames and keeps only what the assertions need.
async function ask(token, sessionId, query) {
  const started = Date.now();
  const res = await api(`/agent-chat/${sessionId}`, token, {
    method: 'POST',
    body: JSON.stringify({
      query,
      agent_id: AGENT_ID,
      agent_enabled: true,
      knowledge_base_ids: [KB_ID],
      channel: 'web',
      disable_title: true,
    }),
  });
  const out = { answer: '', tools: [], refs: 0, errors: [], done: false };
  const decoder = new TextDecoder();
  let buffer = '';
  const handle = (frame) => {
    const data = frame.split('\n').filter((l) => l.startsWith('data:'))
      .map((l) => l.slice(5)).join('\n').trim();
    if (!data) return;
    let ev;
    try { ev = JSON.parse(data); } catch { return; }
    switch (ev.response_type) {
      case 'answer': out.answer += ev.content || ''; break;
      case 'tool_call':
        if (ev.data?.tool_name) out.tools.push({ name: ev.data.tool_name, args: ev.data.arguments ?? null });
        break;
      case 'references': out.refs = (ev.data?.knowledge_references || []).length; break;
      case 'error': out.errors.push(String(ev.content || '').slice(0, 200)); break;
      case 'complete': out.done = true; break;
      default: break;
    }
  };
  const timeout = setTimeout(() => { try { res.body.cancel(); } catch { /* noop */ } }, QUESTION_TIMEOUT_MS);
  try {
    for await (const chunk of res.body) {
      buffer += decoder.decode(chunk, { stream: true });
      let index;
      while ((index = buffer.indexOf('\n\n')) >= 0) {
        handle(buffer.slice(0, index));
        buffer = buffer.slice(index + 2);
      }
      if (out.done) break;
    }
    if (buffer) handle(buffer);
  } finally {
    clearTimeout(timeout);
  }
  return { ...out, latencyMs: Date.now() - started };
}

// Pass criteria stay deliberately blunt: did the agent answer, did it use the
// tool the category needs, and did the negative cases refuse instead of invent.
function judge(testCase, run) {
  const text = run.answer.trim();
  const reasons = [];
  if (run.errors.length) reasons.push(`error: ${run.errors[0]}`);
  if (!text) reasons.push('空回答');
  if (!run.tools.length) reasons.push('未调用工具');
  if (testCase.expect === 'refusal' && text && !REFUSAL_RE.test(text)) reasons.push('负例未明确说明没有');
  if (testCase.expect === 'scope' && text && !SCOPE_RE.test(text)) reasons.push('未声明超出本库范围');
  if (testCase.expect === 'answer' && text && !ANSWERED_RE.test(text)) reasons.push('回答缺少具体数据');
  if (testCase.cat.startsWith('C') && !run.tools.some((t) => t.name === 'protocol_cards')) {
    reasons.push('未使用 protocol_cards');
  }
  if (testCase.cat.startsWith('D')
      && !run.tools.some((t) => t.name === 'read_document' || t.name === 'search_knowledge')) {
    reasons.push('未回到原文（read_document/search_knowledge）');
  }
  return { pass: reasons.length === 0, reasons };
}

async function main() {
  const users = psql(`select id, email from users where email='${USER_EMAIL}' and deleted_at is null;`);
  const [userId, email] = users.split('|');
  if (!userId) throw new Error(`no such user: ${USER_EMAIL}`);

  const token = mintAccessToken(userId, email);
  psql(`insert into auth_tokens (id,user_id,token,token_type,expires_at,created_at,updated_at)
        values (gen_random_uuid()::text,'${userId}','${token}','access_token', now()+interval '2 hours', now(), now());`);

  const cases = CASES.filter((c) => !only || only.has(c.id[0]));
  const results = [];
  try {
    for (const testCase of cases) {
      const sessionId = await newSession(token, `eval ${testCase.id}`);
      let run;
      try {
        run = await ask(token, sessionId, testCase.q);
      } catch (err) {
        run = { answer: '', tools: [], refs: 0, errors: [String(err.message)], latencyMs: 0, done: false };
      }
      const verdict = judge(testCase, run);
      results.push({ ...testCase, ...run, ...verdict });
      const mark = verdict.pass ? 'PASS' : 'FAIL';
      console.log(`${mark} ${testCase.id} ${String(run.latencyMs).padStart(6)}ms `
        + `tools=[${run.tools.map((t) => t.name).join(',')}] ${verdict.reasons.join('; ')}`);
    }
  } finally {
    psql(`update auth_tokens set is_revoked=true, updated_at=now() where token='${token}';`);
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const outDir = join(repo, 'docs/test-reports');
  mkdirSync(outDir, { recursive: true });
  const jsonPath = join(outDir, `medical-protocol-agent-eval-${stamp}.json`);
  writeFileSync(jsonPath, `${JSON.stringify({ user: email, agentId: AGENT_ID, kbId: KB_ID, results }, null, 2)}\n`);
  writeFileSync(join(outDir, `medical-protocol-agent-eval-${stamp}.md`), renderReport(email, results));
  console.log(`\nwrote ${jsonPath}`);
}

function renderReport(email, results) {
  const pass = results.filter((r) => r.pass).length;
  const latencies = results.map((r) => r.latencyMs).sort((a, b) => a - b);
  const p95 = latencies.length ? latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95))] : 0;
  const cats = [...new Set(results.map((r) => r.cat))];
  const lines = [
    `# 医学方案库助手 · 分类测试（${new Date().toISOString().slice(0, 10)}）`,
    '',
    `> 账号：\`${email}\`（viewer）　智能体：\`${AGENT_ID}\`　知识库：\`${KB_ID}\`　`,
    `> 共 ${results.length} 题，通过 **${pass}/${results.length}**，P95 延迟 **${p95} ms**。`,
    '> 判定只看"是否答、是否用对工具、负例是否拒答"，不判断医学结论是否正确。',
    '',
    '## 分类汇总',
    '',
    '| 类别 | 题数 | 通过 | 平均耗时 | 平均工具调用 |',
    '|---|---:|---:|---:|---:|',
  ];
  for (const cat of cats) {
    const rows = results.filter((r) => r.cat === cat);
    const ok = rows.filter((r) => r.pass).length;
    const avgMs = Math.round(rows.reduce((a, r) => a + r.latencyMs, 0) / rows.length);
    const avgTools = (rows.reduce((a, r) => a + r.tools.length, 0) / rows.length).toFixed(1);
    lines.push(`| ${cat} | ${rows.length} | ${ok}/${rows.length} | ${avgMs} ms | ${avgTools} |`);
  }
  lines.push('', '## 逐题明细', '', '| # | 问题 | 结果 | 耗时 | 工具 | 引用 | 说明 |', '|---|---|---|---:|---|---:|---|');
  for (const r of results) {
    const tools = r.tools.map((t) => t.name).join('<br>') || '—';
    const note = r.pass ? '—' : r.reasons.join('；');
    lines.push(`| ${r.id} | ${r.q.replace(/\|/g, '/')} | ${r.pass ? '✅' : '❌'} | ${r.latencyMs} ms | ${tools} | ${r.refs} | ${note} |`);
  }
  lines.push('', '## 回答摘录', '');
  for (const r of results) {
    lines.push(`### ${r.id} ${r.q}`, '', '```', r.answer.trim().slice(0, 1200) || '(空)', '```', '');
  }
  return `${lines.join('\n')}\n`;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});