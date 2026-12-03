# Bid FAQ import workspace

Working directory for the bid Q&A → FAQ seed. **Contains internal business
content; the generated files are git-ignored and must not be committed.**

The manual review list lives in `scripts/bid-faq-import/curated-rows.json`.
Edit that file, then generate/refresh the seed:

```bash
node scripts/bid-faq-import/convert.mjs --limit 30
```

Outputs:

| File | Purpose |
|---|---|
| `seed-faq.json` | FAQ entries ready for `POST /knowledge-bases/{id}/faq/entries` |
| `seed-ledger.csv` | Row-level source ledger (sheet, row, client, project, category, status) |
| `seed-review.md` | Human-readable selection list for business review |
| `summary.json` | Counts by category / result / quality |

The seed is **not approved content**. Every entry is marked
`seed_pending_review` in the ledger and carries a
`【种子答案，待业务复核】` footer in its answer. Review before widening the
pilot beyond the named owners.

Import is performed by `scripts/bid-faq-import/apply.mjs` (plan by default;
`--apply` does dry-run, append, then verify). The script creates and revokes its own temporary API
key; the key is never printed or written to disk.

## Related scripts

| Script | Purpose |
|---|---|
| `apply.mjs` | FAQ KB + 竞标助手 pilot |
| `eval.mjs` | FAQ/文档/权限 technical acceptance |
| `split-review-case-kb.mjs` | split 211958 (复盘/纪要) + 172429 (服务案例) into a restricted KB; `--apply` then `--cutover` |
| `create-history-kb.mjs` | build the independent restricted 历史竞标问答参考 KB (1,752 records, 143 Markdown) |
| `create-bid-docs-kb.mjs` | create 报价标书库 + 204102 source, paused |
