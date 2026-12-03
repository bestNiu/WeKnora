#!/usr/bin/env node
// Apply the bid FAQ seed + pilot agent to a running WeKnora deployment.
//
//   node scripts/bid-faq-import/apply.mjs            # plan only (no writes)
//   node scripts/bid-faq-import/apply.mjs --apply    # create KB/agent/import
//
// Safety:
// - Never touches BD竞标 / 医学方案库 / existing agents.
// - Reuses a KB named 竞标标准问答 and an agent named 竞标助手 on rerun.
// - Creates a temporary full-access API key in tenant 10000, bound to the
//   system admin, and revokes it in a finally block. The key is never printed
//   or written to disk.
// - Writes docs/bid-faq-import/apply-report.json (git-ignored) without secrets.
//
// The seed is not approved content. Every entry is marked pending review.

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const out = join(repo, 'docs/bid-faq-import');
const API = process.env.APP_URL || 'http://localhost:8080/api/v1';
const TENANT_ID = 10000;
const ADMIN_USER_ID = '1b93934f-43b0-4fda-8e5e-6204e7b4a483';
const PILOT_USERS = [
  { user_id: '8580e01f-788d-4e4d-8201-bf70f0aaca9b', email: 'zhangzy@unionclin.com' },
  { user_id: '6f8aba25-6c56-4217-884e-cbdf5f71187a', email: 'test@unionclin.com' },
  { user_id: '8cd84673-f989-43fe-8e56-4f1f05ced955', email: 'chengs@unionclin.com' },
];
const BD_KB_ID = '128316d5-f301-44f2-95f1-ea29c6b69aa7';
const KB_NAME = '竞标标准问答';
const AGENT_NAME = '竞标助手';
const KB_DESCRIPTION = '竞标标准问答种子库（待业务复核）。仅收录历史竞标问答中筛出的标准回话，不是已审批的统一口径；请结合项目由业务/专业负责人确认后使用。';
const EMBEDDING_MODEL_ID = '15d8d4ab-b04b-43e5-9f14-decf8b837d40';
const SUMMARY_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const CHAT_MODEL_ID = '7a9b3b51-63ae-4899-a50c-8e2e59e4ff3e';
const RERANK_MODEL_ID = 'fcb1e2b0-cf8e-49a4-93b2-d1690e8569f9';
const AGENT_AVATAR = '🎯';
const TAG_NAMES = [
  '项目特定问题（预判与解决方案）', '中心资源与PI关系', '团队胜任力与资源调度能力',
  '项目经验', '管理与沟通机制（包含供应商）', '项目时间规划与管控 (Timeline)',
  '数据管理', '成本报价问题', '风险考量与应对能力', '核心参数设定合理性',
  '合规性问题', '样本量问题', '安全性问题', '全局把控和策略思维',
];

const apply = process.argv.includes('--apply');
const seedPath = join(out, 'seed-faq.json');
const promptPath = join(here, 'agent-prompt.md');
const startersPath = join(here, 'starters.json');

if (!existsSync(seedPath)) throw new Error(`missing ${seedPath}; run convert.mjs first`);
const entries = JSON.parse(readFileSync(seedPath, 'utf8'));
const systemPrompt = readFileSync(promptPath, 'utf8').trim();
const starters = JSON.parse(readFileSync(startersPath, 'utf8')).starters;

function psql(sql) {
  return execFileSync('docker', [
    'exec', '-i', 'WeKnora-postgres', 'psql', '-U', 'postgres', '-d', 'WeKnora',
    '-v', 'ON_ERROR_STOP=1', '-q', '-tA',
  ], { input: sql, encoding: 'utf8' }).trim();
}

function createTempKey() {
  const token = `bid-pilot-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const name = `bid-pilot-temp-${Date.now()}`;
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

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'X-API-Key': currentKey,
      'Content-Type': 'application/json',
    },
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

let currentKey = '';

async function findKB(name) {
  const res = await api('/knowledge-bases');
  const list = Array.isArray(res.data) ? res.data : [];
  const hits = list.filter((kb) => kb.name === name);
  if (hits.length > 1) throw new Error(`multiple KBs named ${name}: ${hits.map((k) => k.id).join(',')}`);
  return hits[0] || null;
}

async function findAgent(name) {
  const res = await api('/agents');
  const list = Array.isArray(res.data) ? res.data : [];
  const hits = list.filter((a) => a.name === name);
  if (hits.length > 1) throw new Error(`multiple agents named ${name}: ${hits.map((a) => a.id).join(',')}`);
  return hits[0] || null;
}

function kbPayload() {
  return {
    name: KB_NAME,
    type: 'faq',
    description: KB_DESCRIPTION,
    embedding_model_id: EMBEDDING_MODEL_ID,
    summary_model_id: SUMMARY_MODEL_ID,
    visibility_mode: 'restricted',
    faq_config: { index_mode: 'question_answer', question_index_mode: 'separate' },
    indexing_strategy: {
      vector_enabled: true,
      keyword_enabled: true,
      wiki_enabled: false,
      graph_enabled: false,
    },
  };
}

function agentPayload(faqKBID) {
  return {
    name: AGENT_NAME,
    description: '竞标资料检索与问答助手：历史竞标 PPT + 待复核的标准问答种子。证据优先，不编造。',
    avatar: AGENT_AVATAR,
    config: {
      agent_mode: 'smart-reasoning',
      agent_type: 'custom',
      system_prompt: systemPrompt,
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
      knowledge_bases: [BD_KB_ID, faqKBID],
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
      faq_priority_enabled: true,
      faq_direct_answer_threshold: 0.85,
      faq_score_boost: 1.2,
      data_analysis_enabled: false,
      question_suggestions: {
        starters: {
          enabled: true,
          mode: 'curated',
          items: starters,
          count: starters.length,
        },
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

async function ensureTags(kbID) {
  const current = await api(`/knowledge-bases/${kbID}/tags`);
  const rows = Array.isArray(current.data) ? current.data : (current.data?.data || []);
  const existing = new Set(rows.map((t) => t.name));
  const created = [];
  for (const name of TAG_NAMES) {
    if (existing.has(name)) continue;
    await api(`/knowledge-bases/${kbID}/tags`, { method: 'POST', body: { name } });
    created.push(name);
  }
  return created;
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

async function pollImport(taskID) {
  for (let i = 0; i < 180; i++) {
    const res = await api(`/faq/import/progress/${encodeURIComponent(taskID)}`);
    const p = res.data || {};
    if (p.status === 'completed' || p.status === 'failed') return p;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`FAQ import ${taskID} did not finish within 180s`);
}

async function importFAQ(kbID, dryRun) {
  const res = await api(`/knowledge-bases/${kbID}/faq/entries`, {
    method: 'POST',
    body: { entries, mode: 'append', dry_run: dryRun },
  });
  const taskID = res.data?.task_id;
  if (!taskID) throw new Error(`no task_id in import response: ${JSON.stringify(res).slice(0, 500)}`);
  const p = await pollImport(taskID);
  if (p.status === 'failed') {
    throw new Error(`FAQ import failed: ${p.error || p.message || JSON.stringify(p).slice(0, 800)}`);
  }
  return { task_id: taskID, ...p };
}

async function searchFAQ(kbID, query) {
  const res = await api(`/knowledge-bases/${kbID}/faq/search`, {
    method: 'POST',
    body: { query_text: query, match_count: 3 },
  });
  return Array.isArray(res.data) ? res.data : [];
}

function reportPath() {
  return join(out, 'apply-report.json');
}

async function main() {
  console.log(`mode=${apply ? 'APPLY' : 'PLAN'} api=${API}`);
  console.log(`seed entries=${entries.length} agent=${AGENT_NAME} kb=${KB_NAME}`);

  if (!apply) {
    console.log(JSON.stringify({
      would_create_kb: { name: KB_NAME, type: 'faq', index_mode: 'question_answer', question_index_mode: 'separate' },
      would_bind: [BD_KB_ID, '<faq-kb>'],
      would_create_agent: { name: AGENT_NAME, tools: ['list_documents', 'search_knowledge', 'read_document'], starters: starters.length },
      would_grant: PILOT_USERS.map((u) => u.email),
      import: { mode: 'append', dry_run_first: true, entries: entries.length },
      note: 'No writes performed. Re-run with --apply.',
    }, null, 2));
    return;
  }

  const startedAt = new Date().toISOString();
  const report = { started_at: startedAt, api: API, seed_entries: entries.length, warnings: [], steps: {} };
  let temp;
  try {
    temp = createTempKey();
    currentKey = temp.token;
    report.steps.temp_key = { name: temp.name, created: true };

    const bd = await findKB('BD竞标');
    if (!bd) throw new Error('BD竞标 not found; refusing to bind an unknown KB');
    report.steps.bd_kb = { id: bd.id, name: bd.name };

    let faq = await findKB(KB_NAME);
    if (!faq) {
      const created = await api('/knowledge-bases', { method: 'POST', body: kbPayload() });
      faq = created.data;
      report.steps.faq_kb = { id: faq.id, name: faq.name, created: true };
    } else {
      report.steps.faq_kb = { id: faq.id, name: faq.name, created: false };
      if (faq.type && faq.type !== 'faq') throw new Error(`existing ${KB_NAME} is type ${faq.type}, not faq`);
    }

    await setKBAccess(faq.id);
    report.steps.faq_access = { visibility_mode: 'restricted', members: PILOT_USERS.map((u) => u.email), can_download: false };
    report.steps.faq_tags = { created: await ensureTags(faq.id), total: TAG_NAMES.length };

    let agent = await findAgent(AGENT_NAME);
    if (!agent) {
      const created = await api('/agents', { method: 'POST', body: agentPayload(faq.id) });
      agent = created.data;
      report.steps.agent = { id: agent.id, name: agent.name, created: true };
    } else {
      // PUT replaces the whole config, so this also applies prompt/tool/FAQ
      // priority changes on rerun without touching grants.
      const updated = await api(`/agents/${agent.id}`, { method: 'PUT', body: agentPayload(faq.id) });
      agent = updated.data;
      report.steps.agent = { id: agent.id, name: agent.name, created: false, updated: true };
    }

    await setAgentAccess(agent.id);
    report.steps.agent_access = { visibility_mode: 'allowlist', members: PILOT_USERS.map((u) => u.email) };

    const dry = await importFAQ(faq.id, true);
    report.steps.import_dry_run = {
      task_id: dry.task_id, status: dry.status, total: dry.total,
      success: dry.success_count, failed: dry.failed_count, skipped: dry.skipped_count,
      partial_failed: dry.partial_failed_count,
    };
    if ((dry.failed_count || 0) > 0) {
      throw new Error(`dry-run reported ${dry.failed_count} failed entries; not importing. See report/progress.`);
    }

    const imported = await importFAQ(faq.id, false);
    report.steps.import_append = {
      task_id: imported.task_id, status: imported.status, total: imported.total,
      success: imported.success_count, failed: imported.failed_count, skipped: imported.skipped_count,
      partial_failed: imported.partial_failed_count, added: imported.added_count, merged: imported.merged_count,
    };
    if ((imported.failed_count || 0) > 0) {
      report.warnings.push(`${imported.failed_count} entries failed during append; inspect progress`);
    }

    const hits = await searchFAQ(faq.id, '数据单位不一致会影响统计分析吗？如何统一？');
    report.steps.verification = {
      faq_search_query: '数据单位不一致会影响统计分析吗？如何统一？',
      faq_search_hits: hits.length,
      faq_top: hits.slice(0, 3).map((h) => ({
        score: h.score,
        question: h.standard_question,
        tag: h.tag_name,
      })),
    };

    const gotAgent = await api(`/agents/${agent.id}`);
    const cfg = gotAgent.data?.config || {};
    report.steps.agent_verify = {
      id: gotAgent.data?.id,
      name: gotAgent.data?.name,
      knowledge_bases: cfg.knowledge_bases,
      allowed_tools: cfg.allowed_tools,
      starters: cfg.question_suggestions?.starters?.items?.length || 0,
      faq_priority_enabled: cfg.faq_priority_enabled,
      faq_direct_answer_threshold: cfg.faq_direct_answer_threshold,
      faq_score_boost: cfg.faq_score_boost,
      prompt_has_tool_rule: (cfg.system_prompt || '').includes('必须先调用'),
    };
    report.finished_at = new Date().toISOString();
    report.status = report.warnings.length ? 'completed_with_warnings' : 'completed';
    writeFileSync(reportPath(), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
    console.log(`\nreport: ${reportPath()}`);
  } catch (err) {
    report.finished_at = new Date().toISOString();
    report.status = 'failed';
    report.error = err.message;
    writeFileSync(reportPath(), JSON.stringify(report, null, 2) + '\n');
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