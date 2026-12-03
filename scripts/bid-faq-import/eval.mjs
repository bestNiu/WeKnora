#!/usr/bin/env node
// Technical acceptance when no business golden set is available.
//
//   node scripts/bid-faq-import/eval.mjs
//
// Read-only: creates a temporary full-access API key, runs retrieval checks,
// writes docs/bid-faq-import/eval-report.json, and revokes the key.
//
// Layers:
//   1. FAQ exact: the 25 seed questions must be top-1 in the FAQ KB.
//   2. FAQ paraphrase: 10 hand-written variants must be top-3.
//   3. Review/case known-item: 10 project queries must return the expected file in top-5.
//   4. BD竞标 PPT known-item: 10 project queries must return the expected PPT in top-5.
//
// This measures retrieval/citation plumbing, not whether an answer is approved
// for external use. That still needs business review.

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
const FAQ_KB = '296e309e-c9f1-4498-b53e-1d878464aeda';
const BD_KB = '128316d5-f301-44f2-95f1-ea29c6b69aa7';
const REVIEW_KB = '08b7022d-bef1-4d77-a072-41acd5fb0f36';

const paraphrase = [
  ['LNP 递送技术做过哪些项目？安全性怎么样？', 'LNP安全性'],
  ['血液学毒性主要关注哪些指标？', '特别关注的安全性信息'],
  ['不同中心数据单位不一致怎么办？', '数据单位不一致'],
  ['EDC 和 eDISC 有什么区别？', 'EDC 与 eDISC'],
  ['每组 20 例样本量够不够？', '每组 20 例'],
  ['医学监查多久一次？SMC 数据怎么提前清？', '医学监查的频率'],
  ['医学监查遇到工作日之外的入组审核怎么处理？', '入组审核'],
  ['做过哪些 I 期肿瘤项目？BOIN 和 ADC 的 DLT 怎么看？', '做过哪些I期临床试验'],
  ['医学团队怎么分工？', '医学人员分工'],
  ['患者血红蛋白降到 3 级怎么处理？', '血红蛋白在给药期间降为3级'],
];

const holdout = [
  ['LNP 项目里主要监测哪些不良反应？', 'LNP安全性'],
  ['血小板和中性粒细胞降低要关注吗？', '特别关注的安全性信息'],
  ['多中心检验单位不统一怎么处理？', '数据单位不一致'],
  ['eDISC 和 EDC 的定位有什么不同？', 'EDC 与 eDISC'],
  ['20 例一组的样本量依据是什么？', '每组 20 例'],
  ['SMC 会议前怎么加快数据清理？', '医学监查的频率'],
  ['非工作日入组审核医学能支持吗？', '入组审核'],
  ['ADC 药物的 DLT 观察期怎么定？', '做过哪些I期临床试验'],
  ['医学经理和医学总监怎么配合？', '医学人员分工'],
  ['给药期间血红蛋白 3 级怎么判断原因？', '血红蛋白在给药期间降为3级'],
];

const reviewDocs = [
  ['海正 HSE001 肝癌 复盘', '海正_HSE001肝癌'],
  ['晶核 JH04 实体瘤 I期 复盘', '晶核-JH04'],
  ['华奥泰 HB0025 子宫内膜癌 复盘', '华奥泰-HB0025'],
  ['中科拓苒 TR115 ARID1A 实体瘤 复盘', '中科拓苒-TR115'],
  ['中美华东 HDM2012 复盘', '中美华东_HDM2012'],
  ['领泰 LT-002 玫瑰痤疮 复盘', '领泰生物_LT-002'],
  ['禾新赛尔 DC疫苗 复盘', '禾新赛尔-DC疫苗'],
  ['康百达 竞标复盘 20260409', '康百达竞标复盘PPT'],
  ['高维 GW01 实体瘤 复盘', '高维-GW01'],
  ['悦康 YKYY RSV 雾化吸入剂 复盘', '悦康-YKYY'],
];

const pptDocs = [
  ['mRNA-DC疫苗 胃癌 II期 立康生命', 'mRNA-DC疫苗'],
  ['融合蛋白 实体瘤 康抗生物 KGX101', '康抗生物-KGX101'],
  ['干细胞 SR-aGVHD III期 中盛溯源 NCR102', '中盛溯源-NCR102'],
  ['骨关节炎疼痛 II期 上海璃道 LD2020', '上海璃道-LD2020'],
  ['肝癌 III期 西安新通 普瑞拉滨', '西安新通-普瑞拉滨'],
  ['耐药肺结核 I期 浙江我武 S01D', '浙江我武-S01D'],
  ['结直肠癌 IbII期 厦门藤济 NM6603', '厦门藤济-NM6603'],
  ['抑郁症 IIa期 国家临港实验室 LG-0317', '国家临港实验室-LG-0317'],
  ['急性痛风性关节炎 IIa期 领泰 LT-002-158', '领泰生物-LT-002-158'],
  ['多囊肾 ADPKD III期 IRC 杭煜 JMKX003142', '杭煜制药-JMKX003142'],
];

function psql(sql) {
  return execFileSync('docker', [
    'exec', '-i', 'WeKnora-postgres', 'psql', '-U', 'postgres', '-d', 'WeKnora',
    '-v', 'ON_ERROR_STOP=1', '-q', '-tA',
  ], { input: sql, encoding: 'utf8' }).trim();
}

function createTempKey() {
  const token = `bid-eval-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const name = `bid-eval-temp-${Date.now()}`;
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
    throw new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 500)}`);
  }
  return json;
}

async function faqSearch(query, count = 5) {
  const res = await api(`/knowledge-bases/${FAQ_KB}/faq/search`, {
    method: 'POST',
    body: { query_text: query, match_count: count },
  });
  return Array.isArray(res.data) ? res.data : [];
}

async function hybridSearch(query, kbID, count = 10) {
  const res = await api(`/knowledge-bases/${kbID}/hybrid-search`, {
    method: 'POST',
    body: { query_text: query, match_count: count },
  });
  return Array.isArray(res.data) ? res.data : [];
}

function titleOf(r) {
  return String(r.knowledge_title || r.title || r.file_name || '');
}

function percent(n, d) {
  return d ? `${((n / d) * 100).toFixed(1)}%` : '0%';
}

async function main() {
  const seed = JSON.parse(readFileSync(join(out, 'seed-faq.json'), 'utf8'));
  const temp = createTempKey();
  currentKey = temp.token;
  const report = {
    started_at: new Date().toISOString(),
    api: API,
    faq_exact: { total: 0, top1: 0, top3: 0, misses: [] },
    faq_paraphrase: { total: 0, top1: 0, top3: 0, misses: [] },
    faq_holdout: { total: 0, top1: 0, top3: 0, misses: [] },
    review_docs: { total: 0, top5: 0, misses: [] },
    ppt_docs: { total: 0, top5: 0, misses: [] },
  };
  try {
    for (const entry of seed) {
      const q = entry.standard_question;
      const hits = await faqSearch(q, 5);
      const questions = hits.map((h) => String(h.standard_question || ''));
      report.faq_exact.total++;
      if (questions[0] === q) report.faq_exact.top1++;
      if (questions.slice(0, 3).includes(q)) report.faq_exact.top3++;
      else report.faq_exact.misses.push({ query: q, got: questions.slice(0, 3) });
    }

    for (const [q, expect] of paraphrase) {
      const hits = await faqSearch(q, 5);
      const questions = hits.map((h) => String(h.standard_question || ''));
      report.faq_paraphrase.total++;
      const at = questions.findIndex((x) => x.includes(expect));
      if (at === 0) report.faq_paraphrase.top1++;
      if (at >= 0 && at < 3) report.faq_paraphrase.top3++;
      else report.faq_paraphrase.misses.push({ query: q, expect, got: questions.slice(0, 3) });
    }

    for (const [q, expect] of holdout) {
      const hits = await faqSearch(q, 5);
      const questions = hits.map((h) => String(h.standard_question || ''));
      report.faq_holdout.total++;
      const at = questions.findIndex((x) => x.includes(expect));
      if (at === 0) report.faq_holdout.top1++;
      if (at >= 0 && at < 3) report.faq_holdout.top3++;
      else report.faq_holdout.misses.push({ query: q, expect, got: questions.slice(0, 3) });
    }

    for (const [q, expect] of reviewDocs) {
      const hits = await hybridSearch(q, REVIEW_KB, 10);
      const titles = hits.map(titleOf);
      report.review_docs.total++;
      const at = titles.findIndex((x) => x.includes(expect));
      if (at >= 0 && at < 5) report.review_docs.top5++;
      else report.review_docs.misses.push({ query: q, expect, got: titles.slice(0, 5) });
    }

    for (const [q, expect] of pptDocs) {
      const hits = await hybridSearch(q, BD_KB, 10);
      const titles = hits.map(titleOf);
      report.ppt_docs.total++;
      const at = titles.findIndex((x) => x.includes(expect));
      if (at >= 0 && at < 5) report.ppt_docs.top5++;
      else report.ppt_docs.misses.push({ query: q, expect, got: titles.slice(0, 5) });
    }

    report.summary = {
      faq_exact_top1: percent(report.faq_exact.top1, report.faq_exact.total),
      faq_exact_top3: percent(report.faq_exact.top3, report.faq_exact.total),
      faq_paraphrase_top1: percent(report.faq_paraphrase.top1, report.faq_paraphrase.total),
      faq_paraphrase_top3: percent(report.faq_paraphrase.top3, report.faq_paraphrase.total),
      faq_holdout_top1: percent(report.faq_holdout.top1, report.faq_holdout.total),
      faq_holdout_top3: percent(report.faq_holdout.top3, report.faq_holdout.total),
      review_docs_top5: percent(report.review_docs.top5, report.review_docs.total),
      ppt_docs_top5: percent(report.ppt_docs.top5, report.ppt_docs.total),
    };
    report.finished_at = new Date().toISOString();
    writeFileSync(join(out, 'eval-report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } finally {
    revokeTempKey(temp.hash);
    console.log('temp API key revoked');
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});