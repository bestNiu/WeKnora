#!/usr/bin/env node
// Build the independent restricted "历史竞标问答参考" KB.
//
//   node scripts/bid-faq-import/create-history-kb.mjs --generate
//   node scripts/bid-faq-import/create-history-kb.mjs --apply
//
// Source: docs/竞标问答题库.xlsx
// Records: no 标准回话, has 现场回答 (598 需改进/未评级 + 1,154 质量好 = 1,752).
// Grouped by project into Markdown files; each Q&A keeps its source row and
// quality/risk/result metadata. This is a reference library, not standard FAQ.
//
// The KB is restricted to the three pilot users (zhangzy/test/chengs) and is
// not bound to the main 竞标助手. It gets its own 历史问答参考 agent.
//
// Generated Markdown and reports contain internal business content and are
// git-ignored under docs/bid-faq-import/.

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const out = join(repo, 'docs/bid-faq-import');
const mdDir = join(out, 'history-md');
const API = process.env.APP_URL || 'http://localhost:8080/api/v1';
const TENANT_ID = 10000;
const ADMIN_USER_ID = '1b93934f-43b0-4fda-8e5e-6204e7b4a483';
const KB_NAME = '历史竞标问答参考';
const AGENT_NAME = '历史问答参考';
const STORAGE_BACKEND_ID = '2250a85a-708b-461b-bd87-b76850812efb';
const EMBEDDING_MODEL_ID = '15d8d4ab-b04b-43e5-9f14-decf8b837d40';
const SUMMARY_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const CHAT_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const RERANK_MODEL_ID = 'fcb1e2b0-cf8e-49a4-93b2-d1690e8569f9';
const PILOT_USERS = [
  { user_id: '8580e01f-788d-4e4d-8201-bf70f0aaca9b', email: 'zhangzy@unionclin.com' },
  { user_id: '6f8aba25-6c56-4217-884e-cbdf5f71187a', email: 'test@unionclin.com' },
  { user_id: '8cd84673-f989-43fe-8e56-4f1f05ced955', email: 'chengs@unionclin.com' },
];
const apply = process.argv.includes('--apply');
const generateOnly = process.argv.includes('--generate');

function psql(sql) {
  return execFileSync('docker', [
    'exec', '-i', 'WeKnora-postgres', 'psql', '-U', 'postgres', '-d', 'WeKnora',
    '-v', 'ON_ERROR_STOP=1', '-q', '-tA',
  ], { input: sql, encoding: 'utf8' }).trim();
}

function cell(row, i) {
  return String(row[i] ?? '').replace(/\r\n/g, '\n').trim();
}

function safeName(s, fallback) {
  const cleaned = String(s || fallback)
    .replace(/[\\/:*?"<>|#]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (cleaned || fallback).slice(0, 70);
}

function readRecords() {
  const XLSX = require(join(repo, 'frontend/node_modules/xlsx'));
  const wb = XLSX.readFile(join(repo, 'docs/竞标问答题库.xlsx'), { cellDates: true });
  const ws = wb.Sheets['竞标问答题库'];
  if (!ws) throw new Error('sheet 竞标问答题库 not found');
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false });
  return rows.slice(2)
    .map((row, i) => ({
      row: i + 3,
      no: cell(row, 0),
      client: cell(row, 1),
      project: cell(row, 2),
      period: cell(row, 3),
      result: cell(row, 4),
      question: cell(row, 5),
      risk: cell(row, 6),
      site: cell(row, 7),
      quality: cell(row, 8),
      standard: cell(row, 9),
      department: cell(row, 11),
      category: cell(row, 13),
    }))
    .filter((x) => x.question && !x.standard && x.site);
}

function generateFiles() {
  rmSync(mdDir, { recursive: true, force: true });
  mkdirSync(mdDir, { recursive: true });
  const records = readRecords();
  const groups = new Map();
  for (const r of records) {
    const key = r.project || r.client || '未分类';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }

  const files = [];
  let index = 0;
  for (const [key, list] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh'))) {
    index++;
    const first = list[0];
    const fileName = `history-${String(index).padStart(3, '0')}-${safeName(key, '未分类')}.md`;
    const lines = [
      `# 历史竞标问答参考｜${key}`,
      '',
      '> 本文件是历史竞标现场问答参考，**不是标准答案，也不是已审批口径**。',
      '> 来源：`docs/竞标问答题库.xlsx` / sheet「竞标问答题库」。仅授权成员可见。',
      '',
      `- 客户：${first.client || '未填写'}`,
      `- 项目：${first.project || '未填写'}`,
      `- 投标时间段：${first.period || '未填写'}`,
      `- 中标情况：${first.result || '未填写'}`,
      `- 记录数：${list.length}`,
      '',
      '---',
      '',
    ];
    for (const r of list) {
      lines.push(
        `## Q${r.row} [${r.category || '未分类'}] [${r.result || '结果未填'}] [${r.quality || '未评级'}]`,
        '',
        `- 风险等级：${r.risk || '未评级'}`,
        `- 答案质量：${r.quality || '未评级'}`,
        `- 回答部门：${r.department || '未填写'}`,
        `- 原表行号：${r.row}`,
        '',
        `**问题**：${r.question}`,
        '',
        `**现场回答**：${r.site}`,
        '',
        '---',
        '',
      );
    }
    writeFileSync(join(mdDir, fileName), lines.join('\n'));
    files.push({ file: fileName, project: key, count: list.length });
  }

  const byCategory = {};
  const byResult = {};
  const byQuality = {};
  for (const r of records) {
    byCategory[r.category || '未分类'] = (byCategory[r.category || '未分类'] || 0) + 1;
    byResult[r.result || '未填写'] = (byResult[r.result || '未填写'] || 0) + 1;
    byQuality[r.quality || '未评级'] = (byQuality[r.quality || '未评级'] || 0) + 1;
  }
  const summary = {
    records: records.length,
    files: files.length,
    by_category: byCategory,
    by_result: byResult,
    by_quality: byQuality,
    generated_at: new Date().toISOString(),
  };
  writeFileSync(join(out, 'history-summary.json'), JSON.stringify(summary, null, 2) + '\n');
  writeFileSync(join(out, 'history-files.json'), JSON.stringify(files, null, 2) + '\n');
  console.log(JSON.stringify(summary, null, 2));
  console.log(`wrote ${files.length} markdown files to ${mdDir}`);
  return { records, files, summary };
}

function createTempKey() {
  const token = `bid-history-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const name = `bid-history-temp-${Date.now()}`;
  psql(`INSERT INTO tenant_api_keys (tenant_id,name,key_hash,api_key,full_access,scope_type,owner_user_id)
        VALUES (${TENANT_ID},'${name}','${hash}','${token}',true,'tenant','${ADMIN_USER_ID}');`);
  return { token, hash, name };
}

function revokeTempKey(hash) {
  try {
    psql(`UPDATE tenant_api_keys SET revoked_at=now() WHERE key_hash='${hash}';`);
  } catch (err) {
    console.error(`WARN: failed to revoke temp API key: ${err.message}`);
  }
}

let currentKey = '';
async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'X-API-Key': currentKey, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : {}; } catch { json = { raw: text }; }
  if (!res.ok || json.success === false) {
    throw new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 800)}`);
  }
  return json;
}

async function findKB(name) {
  const res = await api('/knowledge-bases');
  const list = Array.isArray(res.data) ? res.data : [];
  const hits = list.filter((kb) => kb.name === name);
  if (hits.length > 1) throw new Error(`multiple KBs named ${name}`);
  return hits[0] || null;
}

async function findAgent(name) {
  const res = await api('/agents');
  const list = Array.isArray(res.data) ? res.data : [];
  const hits = list.filter((a) => a.name === name);
  if (hits.length > 1) throw new Error(`multiple agents named ${name}`);
  return hits[0] || null;
}

function kbPayload() {
  return {
    name: KB_NAME,
    type: 'document',
    description: '历史竞标问答参考（1,752 条：598 条需改进/未评级 + 1,154 条现场回答较好）。不是标准答案；仅授权成员可见，不绑定主竞标助手。',
    embedding_model_id: EMBEDDING_MODEL_ID,
    summary_model_id: SUMMARY_MODEL_ID,
    storage_backend_id: STORAGE_BACKEND_ID,
    visibility_mode: 'restricted',
    chunking_config: {
      chunk_size: 1024,
      chunk_overlap: 100,
      split_markers: ['\n\n', '\n', '。'],
      keep_separator: true,
    },
    indexing_strategy: {
      vector_enabled: true,
      keyword_enabled: true,
      wiki_enabled: false,
      graph_enabled: false,
    },
  };
}

function agentPayload(kbID) {
  const prompt = readFileSync(join(here, 'history-agent-prompt.md'), 'utf8').trim();
  const starters = JSON.parse(readFileSync(join(here, 'history-starters.json'), 'utf8')).starters;
  return {
    name: AGENT_NAME,
    description: '历史竞标问答参考（1,752 条）；不是标准答案，仅授权成员。引用时带项目/结果/质量/风险。',
    avatar: '📚',
    config: {
      agent_mode: 'smart-reasoning',
      agent_type: 'custom',
      system_prompt: prompt,
      model_id: CHAT_MODEL_ID,
      rerank_model_id: RERANK_MODEL_ID,
      temperature: 0.3,
      max_completion_tokens: 8192,
      thinking: false,
      reasoning_effort: 'off',
      citation_enabled: true,
      max_iterations: 12,
      llm_call_timeout: 120,
      allowed_tools: ['list_documents', 'search_knowledge', 'read_document'],
      mcp_selection_mode: 'none',
      skills_selection_mode: 'none',
      access_level: 'read_only',
      kb_selection_mode: 'selected',
      knowledge_bases: [kbID],
      retrieve_kb_only_when_mentioned: false,
      retain_retrieval_history: false,
      image_upload_enabled: false,
      audio_upload_enabled: false,
      web_search_enabled: false,
      web_fetch_enabled: false,
      multi_turn_enabled: true,
      history_turns: 5,
      enable_rewrite: false,
      memory_enabled: false,
      faq_priority_enabled: false,
      data_analysis_enabled: false,
      question_suggestions: {
        starters: { enabled: true, mode: 'curated', items: starters, count: starters.length },
        follow_ups: {
          enabled: false,
          mode: 'knowledge',
          count: 3,
          categories: ['clarify', 'deepen', 'action'],
          max_context_turns: 2,
          suppress_on_fallback: true,
          suppress_when_answer_asks_question: true,
          knowledge_fallback: true,
          allow_regenerate: false,
        },
      },
    },
  };
}

async function setKBAccess(kbID) {
  return api(`/knowledge-bases/${kbID}/access`, {
    method: 'PUT',
    body: {
      visibility_mode: 'restricted',
      members: PILOT_USERS.map((u) => ({ user_id: u.user_id, can_view: true, can_download: false })),
    },
  });
}

async function setAgentAccess(agentID) {
  return api(`/agents/${agentID}/access`, {
    method: 'PUT',
    body: {
      visibility_mode: 'allowlist',
      members: PILOT_USERS.map((u) => ({ user_id: u.user_id, can_view: true })),
    },
  });
}

async function ensureKB() {
  let kb = await findKB(KB_NAME);
  if (!kb) {
    const created = await api('/knowledge-bases', { method: 'POST', body: kbPayload() });
    kb = created.data || created;
    console.log(`KB created: ${kb.id}`);
  } else {
    console.log(`KB reused: ${kb.id}`);
  }
  await setKBAccess(kb.id);
  return kb;
}

async function existingFileNames(kbID) {
  const raw = psql(`SELECT COALESCE(json_agg(file_name), '[]'::json)::text FROM knowledges
    WHERE knowledge_base_id='${kbID}' AND deleted_at IS NULL;`);
  return new Set(JSON.parse(raw || '[]').map((s) => String(s)));
}

async function uploadFile(kbID, fileName) {
  const content = readFileSync(join(mdDir, fileName), 'utf8');
  const form = new FormData();
  form.append('file', new Blob([content], { type: 'text/markdown' }), fileName);
  form.append('fileName', fileName);
  form.append('metadata', JSON.stringify({ source: 'history-qa', kind: 'history_reference' }));
  const res = await fetch(`${API}/knowledge-bases/${kbID}/knowledge/file`, {
    method: 'POST',
    headers: { 'X-API-Key': currentKey },
    body: form,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`upload ${fileName} -> ${res.status}: ${text.slice(0, 500)}`);
  return text;
}

async function uploadMissing(kbID, files) {
  const existing = await existingFileNames(kbID);
  const missing = files.filter((f) => !existing.has(f.file));
  console.log(`upload: ${missing.length} missing of ${files.length}`);
  let done = 0;
  for (const f of missing) {
    await uploadFile(kbID, f.file);
    done++;
    if (done % 20 === 0 || done === missing.length) console.log(`uploaded ${done}/${missing.length}`);
    await new Promise((r) => setTimeout(r, 80));
  }
  return missing.length;
}

function counts(kbID) {
  const raw = psql(`SELECT row_to_json(t) FROM (
    SELECT count(*) AS total,
           count(*) FILTER (WHERE parse_status='completed') AS completed,
           count(*) FILTER (WHERE parse_status='failed') AS failed,
           count(*) FILTER (WHERE parse_status IN ('pending','processing','finalizing')) AS pending
    FROM knowledges WHERE knowledge_base_id='${kbID}' AND deleted_at IS NULL
  ) t;`);
  return JSON.parse(raw);
}

async function waitParsed(kbID, expected) {
  for (let i = 0; i < 120; i++) {
    const c = counts(kbID);
    if (c.pending === 0 && c.total >= expected) return c;
    await new Promise((r) => setTimeout(r, 5000));
  }
  return counts(kbID);
}

async function ensureAgent(kbID) {
  let agent = await findAgent(AGENT_NAME);
  if (!agent) {
    const created = await api('/agents', { method: 'POST', body: agentPayload(kbID) });
    agent = created.data || created;
    console.log(`Agent created: ${agent.id}`);
  } else {
    const updated = await api(`/agents/${agent.id}`, { method: 'PUT', body: agentPayload(kbID) });
    agent = updated.data || updated;
    console.log(`Agent updated: ${agent.id}`);
  }
  await setAgentAccess(agent.id);
  return agent;
}

async function main() {
  if (!apply && !generateOnly) {
    console.log('mode=PLAN');
    console.log(JSON.stringify({
      source: 'docs/竞标问答题库.xlsx',
      records: 'no 标准回话 + has 现场回答 (598 + 1154)',
      kb: KB_NAME,
      agent: AGENT_NAME,
      visible_to: PILOT_USERS.map((u) => u.email),
      download: false,
      markdown_dir: mdDir,
      note: 'Use --generate to write Markdown only, --apply to create KB/upload/agent.',
    }, null, 2));
    return;
  }

  const files = (generateOnly || apply) ? generateFiles().files : [];
  if (!apply) return;

  const temp = createTempKey();
  currentKey = temp.token;
  const report = { started_at: new Date().toISOString(), steps: {} };
  try {
    const kb = await ensureKB();
    report.steps.kb = { id: kb.id, name: kb.name };
    const uploaded = await uploadMissing(kb.id, files);
    report.steps.upload = { files: files.length, uploaded };
    report.steps.counts = await waitParsed(kb.id, files.length);
    const agent = await ensureAgent(kb.id);
    report.steps.agent = { id: agent.id, name: agent.name };
    report.steps.access = {
      kb: PILOT_USERS.map((u) => u.email),
      agent: PILOT_USERS.map((u) => u.email),
      download: false,
    };
    report.status = 'completed';
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'history-kb-report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    report.status = 'failed';
    report.error = err.message;
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'history-kb-report.json'), JSON.stringify(report, null, 2) + '\n');
    throw err;
  } finally {
    revokeTempKey(temp.hash);
    console.log('temp API key revoked');
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});