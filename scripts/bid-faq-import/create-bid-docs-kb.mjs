#!/usr/bin/env node
// Create the restricted 报价标书库 + its eDoc data source (204102) and pause it.
//
//   node scripts/bid-faq-import/create-bid-docs-kb.mjs            # plan only
//   node scripts/bid-faq-import/create-bid-docs-kb.mjs --apply    # create
//
// Why paused: 204102 has ~796 files across 120 folders and is sensitive. The
// source is created and validated, but no sync starts until the pricing-group
// access list and storage capacity are confirmed. Resume with:
//   POST /api/v1/datasource/{id}/resume
//
// Credentials are read from the existing edoc-竞标PPT data source and decrypted
// in memory with SYSTEM_AES_KEY. They are never printed or written to disk.
// The temporary full-access API key is revoked in a finally block.

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const out = join(repo, 'docs/bid-faq-import');
const API = process.env.APP_URL || 'http://localhost:8080/api/v1';
const TENANT_ID = 10000;
const ADMIN_USER_ID = '1b93934f-43b0-4fda-8e5e-6204e7b4a483';
const EXISTING_DS_ID = 'f4f16796-83d1-4274-96f0-21149e817df5';
const KB_NAME = '报价标书库';
const DS_NAME = 'edoc-标书';
const RESOURCE_IDS = ['204102'];
const STORAGE_BACKEND_ID = '2250a85a-708b-461b-bd87-b76850812efb';
const EMBEDDING_MODEL_ID = '15d8d4ab-b04b-43e5-9f14-decf8b837d40';
const SUMMARY_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const SYNC_SCHEDULE = '0 0 12 * * *';
const apply = process.argv.includes('--apply');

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
  const plain = Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
  return plain;
}

function readExistingCredentials() {
  const raw = psql(`SELECT config::text FROM data_sources WHERE id='${EXISTING_DS_ID}';`);
  if (!raw) throw new Error('existing eDoc data source not found');
  const cfg = JSON.parse(raw);
  const key = aesKey();
  const creds = {};
  for (const [k, v] of Object.entries(cfg.credentials || {})) {
    creds[k] = decryptStored(v, key);
  }
  if (!creds.integration_key) throw new Error('decrypted credentials missing integration_key');
  if (!creds.base_url) throw new Error('decrypted credentials missing base_url');
  return creds;
}

function createTempKey() {
  const token = `bid-docs-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const name = `bid-docs-temp-${Date.now()}`;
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

function kbPayload() {
  return {
    name: KB_NAME,
    type: 'document',
    description: '报价、标书及投标文件（eDoc 12技术解决方案/标书，204102）。受限库；数据源已创建但暂停，待报价组名单与容量确认后恢复同步。',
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

function dsPayload(kbID, creds) {
  return {
    knowledge_base_id: kbID,
    name: DS_NAME,
    type: 'edoc',
    sync_mode: 'incremental',
    sync_schedule: SYNC_SCHEDULE,
    conflict_strategy: 'overwrite',
    sync_deletions: true,
    config: {
      type: 'edoc',
      resource_ids: RESOURCE_IDS,
      settings: { current_version_only: true },
      credentials: creds,
    },
  };
}

async function main() {
  console.log(`mode=${apply ? 'APPLY' : 'PLAN'} api=${API}`);
  console.log(`kb=${KB_NAME} ds=${DS_NAME} resources=${RESOURCE_IDS.join(',')} paused_after_create=true`);

  if (!apply) {
    console.log(JSON.stringify({
      would_create_kb: { name: KB_NAME, type: 'document', visibility: 'restricted', storage_backend_id: STORAGE_BACKEND_ID },
      would_create_ds: { name: DS_NAME, type: 'edoc', resource_ids: RESOURCE_IDS, sync_schedule: SYNC_SCHEDULE },
      would_pause: true,
      credentials_source: `decrypt ${EXISTING_DS_ID} in memory`,
      note: 'No writes performed. Re-run with --apply. No sync is triggered.',
    }, null, 2));
    return;
  }

  const report = { started_at: new Date().toISOString(), api: API, steps: {}, warnings: [] };
  let temp;
  try {
    const creds = readExistingCredentials();
    report.steps.credentials = { source: EXISTING_DS_ID, keys: Object.keys(creds) };

    temp = createTempKey();
    currentKey = temp.token;
    report.steps.temp_key = { name: temp.name, created: true };

    let kb = await findKB(KB_NAME);
    if (!kb) {
      const created = await api('/knowledge-bases', { method: 'POST', body: kbPayload() });
      kb = created.data;
      report.steps.kb = { id: kb.id, name: kb.name, created: true };
    } else {
      report.steps.kb = { id: kb.id, name: kb.name, created: false };
      if (kb.type && kb.type !== 'document') throw new Error(`existing ${KB_NAME} is type ${kb.type}, not document`);
    }

    // Only the creator/admin is implicit; leave the pricing-group list for a
    // later explicit grant. This call also forces restricted visibility.
    await api(`/knowledge-bases/${kb.id}/access`, {
      method: 'PUT',
      body: { visibility_mode: 'restricted', members: [] },
    });
    report.steps.kb_access = { visibility_mode: 'restricted', members: [] };

    let ds = await findDS(DS_NAME, kb.id);
    if (!ds) {
      const created = await api('/datasource', { method: 'POST', body: dsPayload(kb.id, creds) });
      ds = created.data || created;
      report.steps.ds = { id: ds.id, name: ds.name, created: true };
    } else {
      report.steps.ds = { id: ds.id, name: ds.name, created: false };
      if (ds.knowledge_base_id && ds.knowledge_base_id !== kb.id) {
        throw new Error(`existing ${DS_NAME} points to another KB: ${ds.knowledge_base_id}`);
      }
    }

    // Pause immediately: creating an eDoc source validates it, but we do not
    // want the 796-file first sync to start before access/capacity are signed off.
    if (ds.status !== 'paused') {
      await api(`/datasource/${ds.id}/pause`, { method: 'POST' });
      report.steps.ds_paused = true;
    } else {
      report.steps.ds_paused = false;
    }

    const got = await api(`/datasource/${ds.id}`);
    const gotDS = got.data || got;
    report.steps.ds_verify = {
      id: gotDS.id,
      name: gotDS.name,
      status: gotDS.status,
      resource_ids: gotDS.config?.resource_ids,
      sync_schedule: gotDS.sync_schedule,
      sync_mode: gotDS.sync_mode,
    };
    report.finished_at = new Date().toISOString();
    report.status = 'completed';
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'bid-docs-kb-report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    report.finished_at = new Date().toISOString();
    report.status = 'failed';
    report.error = err.message;
    writeFileSync(join(out, 'bid-docs-kb-report.json'), JSON.stringify(report, null, 2) + '\n');
    console.error(JSON.stringify(report, null, 2));
    throw err;
  } finally {
    if (temp) {
      revokeTempKey(temp.hash);
      console.log('temp API key revoked');
    }
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});