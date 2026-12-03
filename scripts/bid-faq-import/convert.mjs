#!/usr/bin/env node
// Convert the bid Q&A spreadsheet into a reviewable FAQ seed.
//
// Source of truth stays the xlsx. This script only selects and annotates rows;
// it never writes to the platform. Output files contain internal business
// content, so they are git-ignored by docs/bid-faq-import/.gitignore.
//
//   node scripts/bid-faq-import/convert.mjs [--limit 30]
//
// Requires frontend/node_modules/xlsx (already a frontend dependency).

import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const XLSX = require(join(repo, 'frontend/node_modules/xlsx'));

const SRC = process.env.BID_QA_XLSX || join(repo, 'docs/竞标问答题库.xlsx');
const OUT = process.env.BID_FAQ_OUT || join(repo, 'docs/bid-faq-import');
const SHEET = '竞标问答题库';
const LIMIT = Number(process.argv.includes('--limit')
  ? process.argv[process.argv.indexOf('--limit') + 1]
  : 30);
const CURATED = join(here, 'curated-rows.json');
const SIMILAR = join(here, 'similar-questions.json');

const resultRank = { 中标: 0, 待定: 1, 丢标: 2 };
const qualityRank = { 非常好: 0, 可接受: 1 };

function cell(row, i) {
  return String(row[i] ?? '').replace(/\r\n/g, '\n').trim();
}

function questionLike(q) {
  if (!q) return false;
  if (/[?？]/.test(q)) return true;
  return /(吗|呢|么|如何|什么|哪些|多少|是否|能否|怎么|为什么|多久|谁|哪家|哪里|几个|几种|多大|多高|多长)\s*[。！!]?\s*$/.test(q);
}

function feedbackLike(q) {
  return /(评价差|整体表现差|存在感弱|赢单率|未解决前期|多头对接|没看上)/.test(q);
}

function numbered(q) {
  return /^\s*(\d+[.、]|[-*•])/.test(q);
}

function readRows() {
  const wb = XLSX.readFile(SRC, { cellDates: true });
  const ws = wb.Sheets[SHEET];
  if (!ws) throw new Error(`sheet ${SHEET} not found in ${SRC}`);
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
      siteAnswer: cell(row, 7),
      quality: cell(row, 8),
      standardAnswer: cell(row, 9),
      askerRole: cell(row, 10),
      department: cell(row, 11),
      category: cell(row, 13),
    }))
    .filter((x) => x.question);
}

function candidate(x) {
  return x.standardAnswer.length >= 20 &&
    ['非常好', '可接受'].includes(x.quality) &&
    questionLike(x.question) &&
    !feedbackLike(x.question) &&
    !numbered(x.question);
}

function compare(a, b) {
  return (resultRank[a.result] ?? 9) - (resultRank[b.result] ?? 9) ||
    (qualityRank[a.quality] ?? 9) - (qualityRank[b.quality] ?? 9) ||
    b.standardAnswer.length - a.standardAnswer.length ||
    a.row - b.row;
}

function pickCurated(rows) {
  if (!existsSync(CURATED)) return null;
  const spec = JSON.parse(readFileSync(CURATED, 'utf8'));
  if (spec.source_sheet && spec.source_sheet !== SHEET) {
    throw new Error(`curated rows are for sheet ${spec.source_sheet}, this file is ${SHEET}`);
  }
  const byRow = new Map(rows.map((x) => [x.row, x]));
  const picked = [];
  for (const row of spec.rows || []) {
    const x = byRow.get(Number(row));
    if (!x) throw new Error(`curated row ${row} not found`);
    const reasons = [];
    if (x.standardAnswer.length < 20) reasons.push('standard answer < 20 chars');
    if (!['非常好', '可接受'].includes(x.quality)) reasons.push(`quality=${x.quality}`);
    if (!questionLike(x.question)) reasons.push('not question-like');
    if (feedbackLike(x.question)) reasons.push('looks like review feedback');
    if (numbered(x.question)) reasons.push('starts with a list marker');
    if (reasons.length) throw new Error(`curated row ${row}: ${reasons.join('; ')}`);
    if (!picked.some((p) => p.row === x.row)) picked.push(x);
  }
  return picked;
}

function pick(rows, limit) {
  const curated = pickCurated(rows);
  if (curated) return curated;
  const byCategory = new Map();
  for (const x of rows.filter(candidate)) {
    if (!byCategory.has(x.category)) byCategory.set(x.category, []);
    byCategory.get(x.category).push(x);
  }
  for (const list of byCategory.values()) list.sort(compare);

  // Round-robin so one large category cannot crowd out the rest.
  const cats = [...byCategory.keys()].sort((a, b) =>
    byCategory.get(a).length - byCategory.get(b).length || a.localeCompare(b));
  const picked = [];
  const used = new Map();
  let progress = true;
  while (picked.length < limit && progress) {
    progress = false;
    for (const cat of cats) {
      if (picked.length >= limit) break;
      const list = byCategory.get(cat);
      const n = used.get(cat) || 0;
      // Keep one large category from crowding out the rest; a second pass
      // below fills the remaining slots if the cap is what stopped us.
      if (n >= 4) continue;
      if (n >= list.length) continue;
      picked.push(list[n]);
      used.set(cat, n + 1);
      progress = true;
    }
  }
  // Second pass: if the per-category cap stopped us short, take the best
  // remaining candidates regardless of category.
  if (picked.length < limit) {
    const pickedRows = new Set(picked.map((x) => x.row));
    const rest = [...byCategory.values()].flat()
      .filter((x) => !pickedRows.has(x.row))
      .sort(compare);
    picked.push(...rest.slice(0, limit - picked.length));
  }
  return picked;
}

function faqEntry(x, similarByRow) {
  return {
    standard_question: x.question.replace(/\s+/g, ' ').trim(),
    similar_questions: similarByRow[String(x.row)] || [],
    negative_questions: [],
    answers: [
      `${x.standardAnswer.trim()}\n\n【种子答案，待业务复核｜来源：历史竞标问答库】`,
    ],
    answer_strategy: 'all',
    tag_name: x.category,
    is_enabled: true,
    is_recommended: x.result === '中标' && x.quality === '非常好',
  };
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function main() {
  const all = readRows();
  const picked = pick(all, LIMIT);
  const similarByRow = existsSync(SIMILAR)
    ? (JSON.parse(readFileSync(SIMILAR, 'utf8')).by_source_row || {})
    : {};
  const entries = picked.map((x) => faqEntry(x, similarByRow));
  const ledger = picked.map((x, i) => ({
    index: i + 1,
    source_sheet: SHEET,
    source_row: x.row,
    source_no: x.no,
    client: x.client,
    project: x.project,
    period: x.period,
    result: x.result,
    risk: x.risk,
    quality: x.quality,
    category: x.category,
    department: x.department,
    question: x.question.replace(/\s+/g, ' ').trim(),
    answer_source: '标准回话',
    answer_length: x.standardAnswer.length,
    status: 'seed_pending_review',
  }));

  // Self-check: a bad seed must fail here, before any platform write.
  const seenQuestions = new Set();
  if (entries.length === 0) throw new Error('no entries selected');
  for (const [i, entry] of entries.entries()) {
    if (!entry.standard_question) throw new Error(`entry ${i + 1}: empty standard_question`);
    if (seenQuestions.has(entry.standard_question)) {
      throw new Error(`entry ${i + 1}: duplicate standard_question`);
    }
    seenQuestions.add(entry.standard_question);
    if (!Array.isArray(entry.answers) || entry.answers.length === 0 || !entry.answers[0].trim()) {
      throw new Error(`entry ${i + 1}: empty answers`);
    }
    if (!entry.answers[0].includes('种子答案')) {
      throw new Error(`entry ${i + 1}: missing pending-review marker`);
    }
    if (!entry.tag_name) throw new Error(`entry ${i + 1}: empty tag_name`);
  }
  if (ledger.length !== entries.length) {
    throw new Error(`ledger/entries mismatch: ${ledger.length} vs ${entries.length}`);
  }

  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'seed-faq.json'), JSON.stringify(entries, null, 2) + '\n');
  writeFileSync(join(OUT, 'seed-ledger.csv'), [
    ['index', 'source_sheet', 'source_row', 'source_no', 'client', 'project', 'period',
      'result', 'risk', 'quality', 'category', 'department', 'question', 'answer_source',
      'answer_length', 'status'].join(','),
    ...ledger.map((x) => Object.values(x).map(csvCell).join(',')),
  ].join('\n') + '\n');

  const review = [
    '# 竞标标准问答 · 种子条目（待业务复核）',
    '',
    `- 来源：\`${SRC}\` / sheet「${SHEET}」`,
    `- 选择规则：有标准回话、答案质量非常好/可接受、答案≥20字、问句式、排除复盘反馈行`,
    `- 数量：${entries.length}`,
    `- 状态：全部为 seed_pending_review，未完成业务审核`,
    '',
    '| # | 原表行 | 关注点 | 中标情况 | 质量 | 客户 | 问题 |',
    '|---:|---:|---|---|---|---|---|',
    ...picked.map((x, i) =>
      `| ${i + 1} | ${x.row} | ${x.category} | ${x.result} | ${x.quality} | ${x.client} | ${x.question.replace(/\s+/g, ' ').replace(/\|/g, '\\|').slice(0, 80)} |`),
    '',
  ].join('\n');
  writeFileSync(join(OUT, 'seed-review.md'), review + '\n');

  const summary = {
    source: SRC,
    sheet: SHEET,
    total_rows: all.length,
    candidates: all.filter(candidate).length,
    selected: entries.length,
    by_category: Object.fromEntries([...new Set(picked.map((x) => x.category))].map((c) =>
      [c, picked.filter((x) => x.category === c).length])),
    by_result: Object.fromEntries([...new Set(picked.map((x) => x.result))].map((r) =>
      [r, picked.filter((x) => x.result === r).length])),
    by_quality: Object.fromEntries([...new Set(picked.map((x) => x.quality))].map((q) =>
      [q, picked.filter((x) => x.quality === q).length])),
  };
  writeFileSync(join(OUT, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');

  console.log(JSON.stringify(summary, null, 2));
  console.log(`\nwrote ${OUT}/seed-faq.json, seed-ledger.csv, seed-review.md, summary.json`);
}

main();