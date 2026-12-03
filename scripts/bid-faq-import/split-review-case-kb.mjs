#!/usr/bin/env node
// Split 211958 (复盘/纪要) + 172429 (服务案例) out of BD竞标 into a restricted KB.
//
//   node scripts/bid-faq-import/split-review-case-kb.mjs --apply
//   node scripts/bid-faq-import/split-review-case-kb.mjs --cutover
//
// --apply:
//   create 竞标复盘与服务案例 KB, its eDoc source (211958+172429), sync it,
//   create 复盘参考 agent, grant test/chengs.
//
// --cutover:
//   after the new KB is verified, shrink the old edoc-竞标PPT source back to
//   204100 and sync. With sync_deletions=true this removes the 202 review/case
//   docs from BD竞标, so they are no longer visible to the 103 BD竞标 users.
//
// The two steps are separate on purpose: never delete from BD竞标 before the
// new KB has the content and parses cleanly.
//
// Credentials are read from the existing eDoc source and decrypted in memory
// with SYSTEM_AES_KEY. They are never printed or written to disk.

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const out = join(repo, 'docs/bid-faq-import');
const API = process.env.APP_URL || 'http://localhost:8080/api/v1';
const TENANT_ID = 10000;
const ADMIN_USER_ID = '1b93934f-43b0-4fda-8e5e-6204e7b4a483';
const OLD_DS_ID = 'f4f16796-83d1-4274-96f0-21149e817df5';
const OLD_KB_ID = '128316d5-f301-44f2-95f1-ea29c6b69aa7';
const NEW_KB_NAME = '竞标复盘与服务案例';
const NEW_DS_NAME = 'edoc-复盘与服务案例';
const NEW_AGENT_NAME = '复盘参考';
const RESOURCE_IDS = ['211958', '172429'];
const OLD_RESOURCE_IDS = ['204100'];
const STORAGE_BACKEND_ID = '2250a85a-708b-461b-bd87-b76850812efb';
const EMBEDDING_MODEL_ID = '15d8d4ab-b04b-43e5-9f14-decf8b837d40';
const SUMMARY_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const CHAT_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const RERANK_MODEL_ID = 'fcb1e2b0-cf8e-49a4-93b2-d1690e8569f9';
const SYNC_SCHEDULE = '0 30 6 * * *';
const REVIEW_USERS = [
  { user_id: '6f8aba25-6c56-4217-884e-cbdf5f71187a', email: 'test@unionclin.com' },
  { user_id: '8cd84673-f989-43fe-8e56-4f1f05ced955', email: 'chengs@unionclin.com' },
];
const apply = process.argv.includes('--apply');
const cutover = process.argv.includes('--cutover');

function psql(sql) {
  return execFileSync('docker', [
    'exec', '-i', 'WeKnora-postgres', 'psql', '-U', 'postgres', '-d', 'WeKnora',
    '-v', 'ON_ERROR_STOP=1', '-q', '-tA',
  ], { input: sql, encoding: 'utf8' }).trim();
}

function aesKey() {
  const env = readFileSync(join(repo, '.env'), 'utf8');
  const line = env.split(/\r?\n/).find((l) => l.startsWith('SYSTEM_AES_KEY='));
  if (!line) throw new Error('SYSTEM_AES_KEY not found in .env');
  const key = Buffer.from(line.slice('SYSTEM_AES_KEY='.length));
  if (key.length !== 32) throw new Error(`SYSTEM_AES_KEY must be 32 bytes, got ${key.length}`);
  return key;
}

function decryptStored(value, key) {
  if (typeof value !== 'string' || !value.startsWith('enc:v1:')) return value;
  const data = Buffer.from(value.slice('enc:v1:'.length), 'base64url');
  const nonce = data.subarray(0, 12);
  const tag = data.subarray(data.length - 16);
  const ct = data.subarray(12, data.length - 16);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
}

function readExistingCredentials() {
  const raw = psql(`SELECT config::text FROM data_sources WHERE id='${OLD_DS_ID}';`);
  if (!raw) throw new Error('existing eDoc data source not found');
  const cfg = JSON.parse(raw);
  const key = aesKey();
  const creds = {};
  for (const [k, v] of Object.entries(cfg.credentials || {})) creds[k] = decryptStored(v, key);
  if (!creds.integration_key || !creds.base_url) throw new Error('decrypted credentials incomplete');
  return creds;
}

function createTempKey() {
  const token = `bid-split-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const name = `bid-split-temp-${Date.now()}`;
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

async function findDS(name, kbID) {
  const res = await api(`/datasource?kb_id=${encodeURIComponent(kbID)}`);
  const list = Array.isArray(res) ? res : (Array.isArray(res.data) ? res.data : []);
  const hits = list.filter((ds) => ds.name === name);
  if (hits.length > 1) throw new Error(`multiple data sources named ${name}`);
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
    name: NEW_KB_NAME,
    type: 'document',
    description: '竞标复盘/会议纪要（eDoc 211958）+ 09服务案例（eDoc 172429）。受限库，仅授权竞标成员可见；与原 BD竞标 的竞标 PPT 分开。',
    embedding_model_id: EMBEDDING_MODEL_ID,
    summary_model_id: SUMMARY_MODEL_ID,
    storage_backend_id: STORAGE_BACKEND_ID,
    visibility_mode: 'restricted',
    chunking_config: {
      chunk_size: 512,
      chunk_overlap: 50,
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

function dsPayload(kbID, creds, resourceIDs) {
  return {
    knowledge_base_id: kbID,
    name: NEW_DS_NAME,
    type: 'edoc',
    sync_mode: 'incremental',
    sync_schedule: SYNC_SCHEDULE,
    conflict_strategy: 'overwrite',
    sync_deletions: true,
    config: {
      type: 'edoc',
      resource_ids: resourceIDs,
      settings: { current_version_only: true },
      credentials: creds,
    },
  };
}

function agentPayload(kbID) {
  const prompt = readFileSync(join(here, 'review-agent-prompt.md'), 'utf8').trim();
  const starters = JSON.parse(readFileSync(join(here, 'review-starters.json'), 'utf8')).starters;
  return {
    name: NEW_AGENT_NAME,
    description: '竞标复盘、会议纪要、服务案例检索；仅授权成员。证据优先，区分原文结论与建议。',
    avatar: '📝',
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
      members: REVIEW_USERS.map((u) => ({ user_id: u.user_id, can_view: true, can_download: true })),
    },
  });
}

async function setAgentAccess(agentID) {
  return api(`/agents/${agentID}/access`, {
    method: 'PUT',
    body: {
      visibility_mode: 'allowlist',
      members: REVIEW_USERS.map((u) => ({ user_id: u.user_id, can_view: true })),
    },
  });
}

function latestSync(dsID) {
  const raw = psql(`SELECT row_to_json(t) FROM (
    SELECT id,status,items_total,items_created,items_updated,items_deleted,items_skipped,items_failed,error_message
    FROM sync_logs WHERE data_source_id='${dsID}' ORDER BY created_at DESC LIMIT 1
  ) t;`);
  return raw ? JSON.parse(raw) : null;
}

async function triggerAndWait(dsID, label) {
  let latest = latestSync(dsID);
  if (!latest || latest.status === 'success' || latest.status === 'failed') {
    await api(`/datasource/${dsID}/sync`, { method: 'POST' });
    console.log(`${label}: sync triggered`);
  } else {
    console.log(`${label}: existing sync ${latest.status}, waiting`);
  }
  for (let i = 0; i < 180; i++) {
    latest = latestSync(dsID);
    if (latest && latest.status !== 'running' && latest.status !== 'pending') {
      if (latest.status !== 'success') {
        throw new Error(`${label} sync ${latest.status}: ${latest.error_message || ''}`);
      }
      console.log(`${label}: sync success ${JSON.stringify(latest)}`);
      return latest;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`${label}: sync did not finish within 15 minutes`);
}

async function ensureKB() {
  let kb = await findKB(NEW_KB_NAME);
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

async function ensureDS(kbID, creds) {
  let ds = await findDS(NEW_DS_NAME, kbID);
  if (!ds) {
    const created = await api('/datasource', { method: 'POST', body: dsPayload(kbID, creds, RESOURCE_IDS) });
    ds = created.data || created;
    console.log(`DS created: ${ds.id}`);
  } else {
    console.log(`DS reused: ${ds.id}`);
    const current = await api(`/datasource/${ds.id}`);
    const got = current.data || current;
    const resources = got.config?.resource_ids || [];
    if (JSON.stringify(resources) !== JSON.stringify(RESOURCE_IDS)) {
      await api(`/datasource/${ds.id}`, {
        method: 'PUT',
        body: {
          name: NEW_DS_NAME,
          type: 'edoc',
          sync_mode: 'incremental',
          sync_schedule: SYNC_SCHEDULE,
          conflict_strategy: 'overwrite',
          sync_deletions: true,
          config: {
            type: 'edoc',
            resource_ids: RESOURCE_IDS,
            settings: { current_version_only: true },
          },
        },
      });
      console.log(`DS scope updated to ${RESOURCE_IDS.join(',')}`);
    }
  }
  return ds;
}

async function ensureAgent(kbID) {
  let agent = await findAgent(NEW_AGENT_NAME);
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

async function doApply() {
  const report = { started_at: new Date().toISOString(), steps: {} };
  const creds = readExistingCredentials();
  const temp = createTempKey();
  currentKey = temp.token;
  try {
    const kb = await ensureKB();
    report.steps.kb = { id: kb.id, name: kb.name };
    const ds = await ensureDS(kb.id, creds);
    report.steps.ds = { id: ds.id, name: ds.name, resources: RESOURCE_IDS };
    report.steps.sync = await triggerAndWait(ds.id, 'review-case');

    const counts = JSON.parse(psql(`SELECT row_to_json(t) FROM (
      SELECT count(*) AS total,
             count(*) FILTER (WHERE parse_status='completed') AS completed,
             count(*) FILTER (WHERE parse_status='failed') AS failed,
             count(*) FILTER (WHERE parse_status IN ('pending','processing')) AS pending
      FROM knowledges WHERE knowledge_base_id='${kb.id}' AND deleted_at IS NULL
    ) t;`));
    report.steps.kb_counts = counts;
    if (counts.completed === 0) throw new Error('new KB has 0 completed docs; refusing to continue');

    const agent = await ensureAgent(kb.id);
    report.steps.agent = { id: agent.id, name: agent.name };
    report.steps.access = {
      kb: REVIEW_USERS.map((u) => u.email),
      agent: REVIEW_USERS.map((u) => u.email),
      download: true,
    };
    report.status = 'completed';
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'split-review-report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    report.status = 'failed';
    report.error = err.message;
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'split-review-report.json'), JSON.stringify(report, null, 2) + '\n');
    throw err;
  } finally {
    revokeTempKey(temp.hash);
    console.log('temp API key revoked');
  }
}

async function doCutover() {
  const report = { started_at: new Date().toISOString(), steps: {} };
  const temp = createTempKey();
  currentKey = temp.token;
  try {
    const old = await api(`/datasource/${OLD_DS_ID}`);
    const got = old.data || old;
    if (JSON.stringify(got.config?.resource_ids || []) === JSON.stringify(OLD_RESOURCE_IDS)) {
      console.log('old source already scoped to 204100; nothing to cut over');
      report.status = 'completed';
      report.steps.old_source = { id: OLD_DS_ID, resources: OLD_RESOURCE_IDS, changed: false };
    } else {
      await api(`/datasource/${OLD_DS_ID}`, {
        method: 'PUT',
        body: {
          name: got.name,
          type: 'edoc',
          sync_mode: got.sync_mode,
          sync_schedule: got.sync_schedule,
          conflict_strategy: got.conflict_strategy,
          sync_deletions: true,
          config: { type: 'edoc', resource_ids: OLD_RESOURCE_IDS, settings: { current_version_only: true } },
        },
      });
      console.log(`old source scope -> ${OLD_RESOURCE_IDS.join(',')}`);
      report.steps.old_source = { id: OLD_DS_ID, resources: OLD_RESOURCE_IDS, changed: true };
      report.steps.sync = await triggerAndWait(OLD_DS_ID, 'old-bd');
    }
    const counts = JSON.parse(psql(`SELECT row_to_json(t) FROM (
      SELECT count(*) AS total,
             count(*) FILTER (WHERE parse_status='completed') AS completed
      FROM knowledges WHERE knowledge_base_id='${OLD_KB_ID}' AND deleted_at IS NULL
    ) t;`));
    report.steps.old_kb_counts = counts;
    report.status = 'completed';
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'split-cutover-report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    report.status = 'failed';
    report.error = err.message;
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'split-cutover-report.json'), JSON.stringify(report, null, 2) + '\n');
    throw err;
  } finally {
    revokeTempKey(temp.hash);
    console.log('temp API key revoked');
  }
}

async function main() {
  if (!apply && !cutover) {
    console.log('mode=PLAN');
    console.log(JSON.stringify({
      apply: {
        kb: NEW_KB_NAME,
        ds: NEW_DS_NAME,
        resources: RESOURCE_IDS,
        sync_schedule: SYNC_SCHEDULE,
        agent: NEW_AGENT_NAME,
        visible_to: REVIEW_USERS.map((u) => u.email),
        download: true,
      },
      cutover: {
        old_source: OLD_DS_ID,
        old_resources: OLD_RESOURCE_IDS,
        effect: 'delete 211958/172429 docs from BD竞标 after new KB is verified',
      },
      note: 'No writes performed. Use --apply then --cutover.',
    }, null, 2));
    return;
  }
  if (apply) await doApply();
  if (cutover) await doCutover();
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});