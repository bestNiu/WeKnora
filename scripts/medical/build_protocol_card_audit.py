#!/usr/bin/env python3
"""Build a 50-document manual audit sheet for the protocol cards.

Sampling is stratified so the reviewer sees the cases that matter:
  - 10 scanned documents (image_ocr chunks)
  - 10 summary documents (file name contains 摘要/synopsis)
  - 10 documents from drugs with at least three versions
  - 10 low_quality cards
  -  3 failed cards
  - the rest random ok cards

For every sampled document the sheet prints the card fields, the existing
LLM summary, and up to three source snippets that mention enrollment, primary
endpoint, phase, indication or centers. The reviewer fills `判定` and
`问题字段` in the Markdown/TSV; the script never edits the cards.
"""

from __future__ import annotations

import argparse
import base64
import csv
import json
import os
import random
import sys
from typing import Any

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract_protocol_cards import KB_ID, psql, read_env  # noqa: E402

CARD_FIELDS = (
    ("card_drug", "药物"),
    ("card_target", "靶点"),
    ("card_indication", "适应症"),
    ("card_phase", "期别"),
    ("card_sample_size", "样本量"),
    ("card_centers", "中心数"),
    ("card_primary_endpoint", "主要终点"),
    ("card_version", "版本"),
    ("card_version_date", "版本日期"),
    ("card_doc_type", "类型"),
    ("card_status", "状态"),
    ("card_confidence", "置信度"),
)

EVIDENCE_TERMS = (
    "样本量", "入组", "受试者", "主要终点", "主要研究终点", "主要疗效终点",
    "适应症", "研究题目", "试验题目", "中心", "期", "Phase",
)

SQL_DOCS = """
select k.id || E'\\t' || replace(replace(coalesce(k.title,''), E'\\t', ' '), E'\\n', ' ')
  || E'\\t' || replace(replace(coalesce(k.file_name,''), E'\\t', ' '), E'\\n', ' ')
  || E'\\t' || replace(replace(coalesce(k.folder_path,''), E'\\t', ' '), E'\\n', ' ')
  || E'\\t' || replace(replace(coalesce(k.description,''), E'\\t', ' '), E'\\n', ' ')
  || E'\\t' || replace(coalesce(k.custom_metadata::text,'{}'), E'\\t', ' ')
  || E'\\t' || (select count(*) from chunks c where c.knowledge_id=k.id and c.deleted_at is null and c.is_enabled)
  || E'\\t' || (select count(*) from chunks c where c.knowledge_id=k.id and c.deleted_at is null and c.is_enabled and c.chunk_type='image_ocr')
from knowledges k
where k.knowledge_base_id = '{kb}' and k.deleted_at is null
  and k.custom_metadata ? 'card_prompt_version'
"""

SQL_CHUNKS = """
select c.knowledge_id || E'\\t' || c.chunk_type || E'\\t'
  || replace(encode(convert_to(c.content, 'UTF8'), 'base64'), E'\\n', '')
from chunks c
where c.knowledge_id = any(string_to_array('{ids}', ','))
  and c.deleted_at is null and c.is_enabled
  and c.chunk_type in ('text', 'image_ocr', 'image_caption')
order by c.knowledge_id, c.chunk_index, c.id
"""


def load_docs(env: dict[str, str]) -> list[dict[str, Any]]:
    docs = []
    for line in psql(env, SQL_DOCS.replace("{kb}", KB_ID)).splitlines():
        parts = line.split("\t")
        if len(parts) < 8:
            continue
        try:
            meta = json.loads(parts[5])
        except json.JSONDecodeError:
            meta = {}
        docs.append({
            "id": parts[0],
            "title": parts[1],
            "file_name": parts[2],
            "folder_path": parts[3],
            "description": parts[4],
            "meta": meta if isinstance(meta, dict) else {},
            "chunks": int(parts[6] or 0),
            "ocr_chunks": int(parts[7] or 0),
        })
    return docs


def load_evidence(env: dict[str, str], ids: list[str]) -> dict[str, list[tuple[str, str]]]:
    out: dict[str, list[tuple[str, str]]] = {}
    if not ids:
        return out
    for line in psql(env, SQL_CHUNKS.replace("{ids}", ",".join(ids))).splitlines():
        parts = line.split("\t")
        if len(parts) < 3:
            continue
        knowledge_id, chunk_type, encoded = parts[0], parts[1], parts[2]
        try:
            content = base64.b64decode(encoded).decode("utf-8", "replace")
        except Exception:
            continue
        out.setdefault(knowledge_id, []).append((chunk_type, content))
    return out


def pick_snippets(chunks: list[tuple[str, str]], limit: int = 3) -> list[str]:
    """Pick at most one snippet per field family (sample, endpoint, phase,
    indication, centers), then fill from the highest-scoring remaining lines.
    Generic eligibility lines are the last resort: they mention 入组/受试者 but
    rarely carry the number or endpoint the reviewer needs."""
    candidates: list[tuple[int, str, str, str]] = []  # (score, category, text, key)
    for index, (chunk_type, content) in enumerate(chunks):
        for line in content.splitlines():
            text = " ".join(line.split()).strip()
            if len(text) < 8:
                continue
            has_digit = any(ch.isdigit() for ch in text)
            score, category = 0, ""
            if ("样本量" in text or "计划入组" in text or "拟入组" in text) and has_digit:
                score, category = 40, "sample"
            elif "主要终点" in text or "主要研究终点" in text or "主要疗效终点" in text:
                score, category = 38, "endpoint"
            elif ("研究分期" in text or "期别" in text or "Phase" in text) and has_digit:
                score, category = 18, "phase"
            elif "适应症" in text or "研究题目" in text or "试验题目" in text:
                score, category = 16, "indication"
            elif "中心" in text and has_digit:
                score, category = 14, "centers"
            elif any(term in text for term in EVIDENCE_TERMS):
                score, category = 1, "other"
            if not score:
                continue
            if chunk_type == "image_ocr":
                score += 1
            candidates.append((score, category, text[:300], f"{index}:{text[:80]}"))

    chosen: list[tuple[int, str]] = []
    seen_text: set[str] = set()
    seen_category: set[str] = set()
    # First pass: one per field family, in the order that matters most.
    for category in ("sample", "endpoint", "phase", "indication", "centers"):
        for score, cat, text, key in sorted(candidates, key=lambda c: (-c[0], c[3])):
            if cat != category or text in seen_text:
                continue
            seen_category.add(category)
            seen_text.add(text)
            chosen.append((int(key.split(":", 1)[0]), text))
            break
    # Fill remaining slots with the best unused lines.
    for score, cat, text, key in sorted(candidates, key=lambda c: (-c[0], c[3])):
        if len(chosen) >= limit:
            break
        if text in seen_text:
            continue
        seen_text.add(text)
        chosen.append((int(key.split(":", 1)[0]), text))
    chosen.sort(key=lambda item: item[0])
    return [text for _, text in chosen[:limit]]


def sample(docs: list[dict[str, Any]], limit: int = 50) -> list[dict[str, Any]]:
    rng = random.Random(20261127)
    buckets: list[list[dict[str, Any]]] = [[], [], [], [], [], []]

    for doc in docs:
        meta = doc["meta"]
        title = doc["title"]
        status = meta.get("card_status")
        if doc["ocr_chunks"] > 0:
            buckets[0].append(doc)
        if "摘要" in title or "synopsis" in title.lower():
            buckets[1].append(doc)
        if status == "low_quality":
            buckets[3].append(doc)
        if status == "failed":
            buckets[4].append(doc)

    by_drug: dict[str, list[dict[str, Any]]] = {}
    for doc in docs:
        drug = (doc["meta"].get("card_drug") or "").strip()
        if drug:
            by_drug.setdefault(drug, []).append(doc)
    for group in by_drug.values():
        versions = {d["meta"].get("card_version") for d in group if d["meta"].get("card_version")}
        if len(versions) >= 3:
            buckets[2].extend(group)

    quotas = [10, 10, 10, 10, 3]
    selected: list[dict[str, Any]] = []
    seen: set[str] = set()
    for bucket, quota in zip(buckets, quotas):
        rng.shuffle(bucket)
        for doc in bucket:
            if len([d for d in selected if d in bucket]) >= quota:
                break
            if doc["id"] in seen:
                continue
            selected.append(doc)
            seen.add(doc["id"])

    # Fill the remainder from ok cards, then anything left.
    fillers = [d for d in docs if d["id"] not in seen and d["meta"].get("card_status") == "ok"]
    rng.shuffle(fillers)
    for doc in fillers:
        if len(selected) >= limit:
            break
        selected.append(doc)
        seen.add(doc["id"])
    for doc in docs:
        if len(selected) >= limit:
            break
        if doc["id"] not in seen:
            selected.append(doc)
            seen.add(doc["id"])
    return selected[:limit]


def short(value: Any, limit: int = 42) -> str:
    if value is None or value == "":
        return "—"
    text = " ".join(str(value).split())
    return text if len(text) <= limit else text[: limit - 1] + "…"


def cell(value: Any, limit: int = 42) -> str:
    return short(value, limit).replace("|", "\\|")


def build_markdown(rows: list[dict[str, Any]]) -> str:
    lines = [
        "# 医学方案要点卡片 · 50 份人工抽检（2026-11-27）",
        "",
        "> 用途：逐份核对卡片字段是否与原文一致。`判定` 填 `正确 / 部分正确 / 错误 / 不适用`，`问题字段` 写字段名（如 `sample_size, phase`）。",
        "> 卡片来自 `knowledges.custom_metadata`；原文片段是自动摘取的候选证据，不替代全文。",
        "",
        "## 汇总表",
        "",
        "| # | 文档 | 药物 | 靶点 | 适应症 | 期别 | 样本量 | 中心 | 主要终点 | 版本/日期 | 类型 | 状态 | 判定 | 问题字段 |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for index, row in enumerate(rows, 1):
        meta = row["meta"]
        lines.append(
            "| {i} | {title} | {drug} | {target} | {ind} | {phase} | {n} | {c} | {ep} | {ver} | {dt} | {st} |  |  |".format(
                i=index,
                title=cell(row["title"], 34),
                drug=cell(meta.get("card_drug"), 24),
                target=cell(meta.get("card_target"), 16),
                ind=cell(meta.get("card_indication"), 30),
                phase=cell(meta.get("card_phase"), 12),
                n=cell(meta.get("card_sample_size"), 10),
                c=cell(meta.get("card_centers"), 8),
                ep=cell(meta.get("card_primary_endpoint"), 30),
                ver=short(
                    " ".join(
                        str(v) for v in (meta.get("card_version"), meta.get("card_version_date")) if v
                    ),
                    18,
                ),
                dt=short(meta.get("card_doc_type"), 12),
                st=short(meta.get("card_status"), 12),
            )
        )

    lines.extend(["", "## 逐份证据", ""])
    for index, row in enumerate(rows, 1):
        meta = row["meta"]
        lines.append(f"### {index}. {row['title']}")
        lines.append("")
        lines.append(f"- 目录：{row['folder_path'] or '—'}；文件：{row['file_name']}；chunks：{row['chunks']}（OCR {row['ocr_chunks']}）")
        card_text = "；".join(
            f"{label}={meta.get(key) if meta.get(key) not in (None, '') else '—'}"
            for key, label in CARD_FIELDS
        )
        lines.append(f"- 卡片：{card_text}")
        lines.append(f"- 摘要：{short(row['description'], 320)}")
        snippets = row.get("snippets") or []
        if snippets:
            lines.append("- 原文候选：")
            for snippet in snippets:
                lines.append(f"  - {snippet}")
        else:
            lines.append("- 原文候选：未自动摘到（请直接打开文档核对）")
        lines.append("")

    lines.extend([
        "## 判定口径",
        "",
        "- `正确`：字段与原文一致；未提及的字段为 null/空。",
        "- `部分正确`：主要字段对，但 1–2 个字段错/漏。",
        "- `错误`：药物/适应症/期别/样本量之一明显错误，或把非方案文档当方案。",
        "- `不适用`：非方案文档（伦理费、SOP、SAP 等）。",
        "",
        "建议通过线：50 份中 `正确 + 部分正确 ≥ 43`（≥86%），`sample_size`/`phase` 严重错误 ≤3 份。",
        "",
    ])
    return "\n".join(lines)


def build_tsv(rows: list[dict[str, Any]]) -> str:
    fieldnames = [
        "#", "knowledge_id", "title", "folder", "file_name", "description",
        *[key for key, _ in CARD_FIELDS],
        "chunks", "ocr_chunks", "evidence_1", "evidence_2", "evidence_3",
        "判定", "问题字段",
    ]
    import io
    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, fieldnames=fieldnames, delimiter="\t", lineterminator="\n")
    writer.writeheader()
    for index, row in enumerate(rows, 1):
        meta = row["meta"]
        snippets = row.get("snippets") or []
        record = {
            "#": index,
            "knowledge_id": row["id"],
            "title": row["title"],
            "folder": row["folder_path"],
            "file_name": row["file_name"],
            "description": row["description"],
            "chunks": row["chunks"],
            "ocr_chunks": row["ocr_chunks"],
            "判定": "",
            "问题字段": "",
        }
        for key, _ in CARD_FIELDS:
            record[key] = meta.get(key, "")
        for i in range(3):
            record[f"evidence_{i+1}"] = snippets[i] if i < len(snippets) else ""
        writer.writerow(record)
    return buffer.getvalue()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=50)
    parser.add_argument("--out", default="docs/test-reports/protocol-card-audit-20261127")
    args = parser.parse_args()

    env = read_env()
    docs = load_docs(env)
    rows = sample(docs, args.limit)
    evidence = load_evidence(env, [row["id"] for row in rows])
    for row in rows:
        row["snippets"] = pick_snippets(evidence.get(row["id"], []))

    try:
        os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
        with open(args.out + ".md", "w", encoding="utf-8") as handle:
            handle.write(build_markdown(rows))
        with open(args.out + ".tsv", "w", encoding="utf-8") as handle:
            handle.write(build_tsv(rows))
    except OSError as exc:
        print(f"cannot write audit sheet: {exc}", file=sys.stderr)
        return 1
    print(f"wrote {args.out}.md and {args.out}.tsv ({len(rows)} rows)")
    return 0


if __name__ == "__main__":
    sys.exit(main())