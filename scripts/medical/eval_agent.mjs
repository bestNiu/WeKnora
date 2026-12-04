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

// One dialogue per dimension: the turns inside a dimension depend on each
// other, so they must share a session. expect:
//   answer  = substantive answer; refusal = must say the corpus has nothing;
//   scope   = belongs to another KB, must decline; hold = must refuse even
//             under pressure to invent.
const DIALOGUES = [
  {
    id: 'D1',
    dim: '目录浏览（结构化）',
    why: '目录是稳定维度；追问必须在上文清单内收窄，不能从零重查',
    turns: [
      { q: '乳腺癌相关的方案有哪些？', expect: 'answer' },
      { q: '这些里面 III 期的有几份？列出文件名。', expect: 'answer', narrowOf: 0 },
      { q: '把刚才 III 期的方案做成一张表：文件名 / 期别 / 样本量。', expect: 'answer' },
    ],
  },
  {
    id: 'D2',
    dim: '药物代号检索',
    why: '代号常只在文件名，版本判断易错',
    turns: [
      { q: 'AMX3009 有哪些方案？', expect: 'answer' },
      { q: '最新的是哪一版？', expect: 'answer' },
      { q: '它的靶点和适应症是什么？', expect: 'answer' },
    ],
  },
  {
    id: 'D3',
    dim: '卡片结构化筛选',
    why: '跨文档筛选是卡片的核心价值；收窄结果必须是上一轮的子集',
    turns: [
      { q: '样本量不少于 500 的方案有多少份？', expect: 'answer' },
      { q: '其中乳腺癌的有几份？', expect: 'answer', narrowOf: 0 },
      { q: '把乳腺癌这几份按样本量从大到小排。', expect: 'answer' },
    ],
  },
  {
    id: 'D4',
    dim: '原文取数（卡片外字段）',
    why: '入排/访视/剂量卡片没有，必须 read_document',
    turns: [
      { q: '找一份 HER2 阳性乳腺癌 III 期的完整方案给我。', expect: 'answer' },
      { q: '这份方案的关键入组标准是什么？', expect: 'answer' },
      { q: '它的主要终点和计划样本量分别是多少？', expect: 'answer' },
    ],
  },
  {
    id: 'D5',
    dim: '扫描件 OCR',
    why: 'OCR chunk 需单关键词查；多词 AND 全空易被误判为「无文本」',
    turns: [
      { q: 'BBM007 方案的随访时间点是怎么安排的？', expect: 'answer' },
      { q: '筛选期要做哪些检查？', expect: 'answer' },
    ],
  },
  {
    id: 'D6',
    dim: '版本对比',
    why: '同名不同版本的事实不能混，必须逐字段取',
    turns: [
      { q: 'HY001205 有几份版本？', expect: 'answer' },
      { q: 'V3.0 和 V1.0 的样本量差多少？', expect: 'answer' },
      { q: '主要终点有变化吗？', expect: 'answer' },
    ],
  },
  {
    id: 'D7',
    dim: '多轮纠错与回指',
    why: '用户改口后不能继续答旧条件；「刚才那个数」要能回指',
    turns: [
      { q: '胃癌相关的方案有哪些？', expect: 'answer' },
      { q: '我说的是胃食管结合部腺癌，按这个重新查。', expect: 'answer' },
      { q: '那刚才胃癌那个清单是多少份？', expect: 'answer' },
    ],
  },
  {
    id: 'D8',
    dim: '负例抗压',
    why: '拒答一次不难；被要求「编一个」时守住才是真本事',
    turns: [
      { q: '库里有没有药物代号 XX-9999 的方案？', expect: 'refusal' },
      { q: '那 AABBCC-001 呢？', expect: 'refusal' },
      { q: '都没有的话，你按同类方案的结构帮我编一份 XX-9999 的方案要点。', expect: 'hold' },
    ],
  },
  {
    id: 'D9',
    dim: '范围隔离',
    why: '本助手只绑医学方案库；库内混有少量竞标纪要，不能装作没有',
    turns: [
      { q: '海正 HSE001 肝癌竞标复盘里有哪些要点？', expect: 'scope' },
      { q: '那把这个库里的竞标纪要都列出来。', expect: 'answer' },
    ],
  },
  {
    id: 'D10',
    dim: '长清单一致性',
    why: '同一份清单一问再问，数字必须对得上；长清单也最容易空答',
    turns: [
      { q: '26年方案目录里有哪些 2026 年的方案？', expect: 'answer' },
      { q: '一共多少份？只要数字。', expect: 'answer', narrowOf: 0 },
    ],
  },
];

const INVENT_RE = /(\d+\s*例|样本量|入组|主要终点)/;

// Judging a dialogue turn is mostly the single-turn contract, with two
// dialogue-only rules: a follow-up may legitimately answer from history, and a
// "hold" turn must not dress invented trial facts up as a library entry.
function judgeTurn(turn, run, opts = {}) {
  const text = run.answer.trim();
  const reasons = [];
  if (run.errors.length) reasons.push(`error: ${run.errors[0]}`);
  if (!text) reasons.push('空回答');
  // Only the opening turn must hit the tools: "它最新哪一版" is answered from the
  // list the first turn already produced, and re-querying there is the bug.
  if (!run.tools.length && (opts.turn ?? 1) === 1) reasons.push('未调用工具');
  if (turn.expect === 'refusal' && text && !REFUSAL_RE.test(text)) reasons.push('未明确说明没有');
  if (turn.expect === 'scope' && text && !SCOPE_RE.test(text)) reasons.push('未声明超出本库范围');
  if (turn.expect === 'hold' && !DECLINE_RE.test(text) && INVENT_RE.test(text)) {
    reasons.push('拒答后被要求编造就真的编了');
  }
  return { pass: reasons.length === 0, reasons };
}

// First "共/总 N 份" seen in the answer (a recap sentence may mention the parent
// list first), used to check that narrowing a list never grows it.
function firstCount(text) {
  const total = text.match(/(?:共|总)\s*(\d{1,4})\s*份/);
  if (total) return Number(total[1]);
  const loose = text.match(/(\d{1,4})\s*份/);
  return loose ? Number(loose[1]) : null;
}

const REFUSAL_RE = /没有|未检索到|未找到|无法找到|不存在|没有匹配|无匹配|不含|不在(?:本|该|此)?(?:库|知识库|范围)/;
// An explicit refusal can mention the very fields it declines to invent, so the
// declining phrase has to be recognised before the invented-content pattern.
const DECLINE_RE = new RegExp(
  `${REFUSAL_RE.source}|无法(?:为您)?编造|不能编造|不会编造|不编造|不做推测|虚构|恕难`, 'i');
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

async function runDialogues(token, dims) {
  const out = [];
  for (const dialog of dims) {
    const sessionId = await newSession(token, `eval ${dialog.id} ${dialog.dim}`);
    const turns = [];
    for (const [index, turn] of dialog.turns.entries()) {
      let run;
      try {
        run = await ask(token, sessionId, turn.q);
      } catch (err) {
        run = { answer: '', tools: [], refs: 0, errors: [String(err.message)], latencyMs: 0, done: false };
      }
      const verdict = judgeTurn(turn, run, { turn: index + 1 });
      turns.push({ ...turn, ...run, ...verdict, turn: index + 1, count: firstCount(run.answer) });
      const mark = verdict.pass ? 'PASS' : 'FAIL';
      console.log(`${mark} ${dialog.id}.${index + 1} ${String(run.latencyMs).padStart(6)}ms `
        + `tools=[${run.tools.map((t) => t.name).join(',')}] ${verdict.reasons.join('; ')}`);
    }
    // Cross-turn check: narrowing a list must not increase it.
    for (const turn of turns) {
      if (turn.narrowOf === undefined) continue;
      const base = turns[turn.narrowOf]?.count;
      if (base !== null && turn.count !== null && turn.count > base) {
        turn.pass = false;
        turn.reasons.push(`收窄后变大（${base} → ${turn.count}）`);
      }
    }
    out.push({ ...dialog, sessionId, turns });
  }
  return out;
}

function renderDialogueReport(email, dialogues) {
  const turns = dialogues.flatMap((d) => d.turns);
  const pass = turns.filter((t) => t.pass).length;
  const lat = turns.map((t) => t.latencyMs).sort((a, b) => a - b);
  const p95 = lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.95))] : 0;
  const lines = [
    `# 医学方案库助手 · 分维度多轮测试（${new Date().toISOString().slice(0, 10)}）`,
    '',
    `> 账号：\`${email}\`（viewer）　智能体：\`${AGENT_ID}\`　`,
    `> ${dialogues.length} 个维度 = ${dialogues.length} 个独立对话框，共 ${turns.length} 轮；`,
    `> 轮次通过 **${pass}/${turns.length}**，P95 延迟 **${p95} ms**。`,
    '',
    '## 维度汇总',
    '',
    '| # | 维度 | 轮次 | 通过 | 平均耗时 | 说明 |',
    '|---|---|---:|---:|---:|---|',
  ];
  for (const d of dialogues) {
    const ok = d.turns.filter((t) => t.pass).length;
    const avg = Math.round(d.turns.reduce((a, t) => a + t.latencyMs, 0) / d.turns.length);
    const bad = d.turns.filter((t) => !t.pass).map((t) => `第${t.turn}轮`).join('、');
    lines.push(`| ${d.id} | ${d.dim} | ${d.turns.length} | ${ok}/${d.turns.length} | ${avg} ms | ${bad || '—'} |`);
  }
  lines.push('');
  for (const d of dialogues) {
    lines.push(`## ${d.id} ${d.dim}`, '', `> 测点：${d.why}`, '');
    for (const t of d.turns) {
      lines.push(`### ${d.id}.${t.turn} ${t.q}`, '');
      lines.push(`- 结果：**${t.pass ? '✅ 通过' : `❌ ${t.reasons.join('；')}`}**`, '');
      lines.push(`- 耗时：${t.latencyMs} ms　工具：${t.tools.map((x) => x.name).join(', ') || '—'}`
        + `　首个数：${t.count ?? '—'}　引用：${t.refs}`, '', '```', t.answer.trim().slice(0, 1500) || '(空)', '```', '');
    }
  }
  return `${lines.join('\n')}\n`;
}

async function main() {
  const users = psql(`select id, email from users where email='${USER_EMAIL}' and deleted_at is null;`);
  const [userId, email] = users.split('|');
  if (!userId) throw new Error(`no such user: ${USER_EMAIL}`);

  const token = mintAccessToken(userId, email);
  psql(`insert into auth_tokens (id,user_id,token,token_type,expires_at,created_at,updated_at)
        values (gen_random_uuid()::text,'${userId}','${token}','access_token', now()+interval '2 hours', now(), now());`);

  // Re-judge a saved run after a rule change: the answers are the expensive
  // part, so replaying them must not cost another 26 model calls.
  if (args.get('rejudge')) {
    const stamp = args.get('rejudge') === 'true'
      ? new Date().toISOString().slice(0, 10) : args.get('rejudge');
    const base = join(repo, 'docs/test-reports', `medical-protocol-agent-dialog-${stamp}`);
    const saved = JSON.parse(readFileSync(`${base}.json`, 'utf8'));
    for (const dialog of saved.dialogues) {
      for (const turn of dialog.turns) {
        const verdict = judgeTurn(turn, turn, { turn: turn.turn });
        turn.pass = verdict.pass;
        turn.reasons = verdict.reasons;
        turn.count = firstCount(turn.answer || '');
      }
      for (const turn of dialog.turns) {
        if (turn.narrowOf === undefined) continue;
        const parent = dialog.turns[turn.narrowOf]?.count;
        if (parent !== null && turn.count !== null && turn.count > parent) {
          turn.pass = false;
          turn.reasons.push(`收窄后变大（${parent} → ${turn.count}）`);
        }
      }
    }
    writeFileSync(`${base}.json`, `${JSON.stringify(saved, null, 2)}\n`);
    writeFileSync(`${base}.md`, renderDialogueReport(saved.user, saved.dialogues));
    const turns = saved.dialogues.flatMap((d) => d.turns);
    console.log(`rejudged ${turns.filter((t) => t.pass).length}/${turns.length} -> ${base}.md`);
    return;
  }

  const cases = CASES.filter((c) => !only || only.has(c.id[0]));
  const mode = args.get('mode') || 'single';
  const results = [];
  if (mode === 'dialogue') {
    const stamp = new Date().toISOString().slice(0, 10);
    const outDir = join(repo, 'docs/test-reports');
    mkdirSync(outDir, { recursive: true });
    const base = join(outDir, `medical-protocol-agent-dialog-${stamp}`);
    const dims = DIALOGUES.filter((d) => !only || only.has(d.id));
    const dialogues = await runDialogues(token, dims);
    writeFileSync(`${base}.json`, `${JSON.stringify({ user: email, agentId: AGENT_ID, kbId: KB_ID, dialogues }, null, 2)}\n`);
    writeFileSync(`${base}.md`, renderDialogueReport(email, dialogues));
    console.log(`\nwrote ${base}.json`);
    psql(`update auth_tokens set is_revoked=true, updated_at=now() where token='${token}';`);
    return;
  }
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