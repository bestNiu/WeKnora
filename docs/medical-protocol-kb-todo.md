# 医学方案库 · 待办与遗留（2026-11-26 更新）

> 状态随进展更新；每项都写明"为什么"和"怎么验收"。
> 关联报告：`docs/test-reports/medical-protocol-kb-20261119.md`
> 本轮推进记录见报告 §12；去重墓碑快照见 `medical-protocol-kb-dedup-tombstones-20261126.tsv`

## 本轮已完成（P0 + P1）

| # | 事项 | 结果 | 证据 |
|---|---|---|---|
| 1 | 重建 app 镜像固化 `read_document` OCR 修复 | ✅ 镜像 2026-11-26 重建；二进制含 `listScanChunks` / `listChunksOfTypes` | 扫描件 BBM007 单关键词查询可命中 OCR |
| 2 | 临时账号清理 | ✅ `qa-%` = 0 | DB 已核 |
| 3 | 更新知识库描述 | ✅ 113 字，写清 7 个来源目录；被注入智能体上下文（截断 240 字） | `knowledge_bases.description` |
| 4 | 重写智能体提示词 | ✅ 3,043 → 2,241 字；删除重复的泛适应症流程、过期的"read_document 读不到 OCR"、错误的"目录名可检索"；补充目录优先、单关键词查 OCR、逐字段取数 | `custom_agents.config.system_prompt` |
| 5 | 目录/癌种成为检索维度 | ✅ `list_documents` 支持 `include_folders`（目录树）与 `folder`（子树/名称/模糊匹配）；`search_knowledge` 支持 `folder` | 本轮代码 + 测试 |
| 6 | 宽泛清单空回答 | ✅ Q9 连跑 3 次全部非空，均 2 次工具调用；实体瘤 126 份 | 见报告 §12 |
| 7 | 预览失败收尾 | ✅ 1,033 ready / 4 failed（3 加密 PDF + 1 PDFium 损坏）/ 1 PNG 无需预览 | DB 已核 |
| 8 | 预览并发打崩 docreader | ✅ `PREVIEW_RENDER_CONCURRENCY` 8 → 1；重试期间 docreader 仅重启 1 次（旧的批量重试） | `.env`、容器 env |
| 9 | 修复 `#` 文件名导致预览无法登记 | ✅ `resourceMatchesBackend` 对 local 路径不再用 `url.Parse` 判 Fragment | `internal/application/service/resource_storage.go` + 回归测试 |
| 10 | 去重遗留 | ✅ 288 个墓碑行硬删；3,695 个孤儿 chunk 删除；24 个本地预览 PDF（181MB）+ 1 个本地源文件删除；保留 1 个仍绑定 OSS 资源的墓碑（2.4MB） | DB 已核 |
| 11 | 临时 API Key | ✅ `edoc-sync-temp` 已吊销，`X-API-Key` 返回 401 | DB 已核 |
| 12 | 方案要点卡片 | ✅ `protocol_cards` 工具 + 18 字段卡片；1,034/1,038 份有卡（992 ok / 39 low_quality / 3 failed）；7 份无可用卡（4 解析失败 + 3 非方案/无 OCR） | 报告 §13；`scripts/medical/extract_protocol_cards.py` |
| 13 | 新文档增量抽卡 | ✅ `watch_protocol_cards.sh` + 用户 cron 每 10 分钟；flock、日志轮转、failed 结算；清空 AMX 卡片后 15s 重抽，cron 跳过 1,034 份 | 报告 §13.7；`logs/protocol-cards.log` |

## 仍待处理

| # | 优先级 | 事项 | 现状 | 做法 | 验收 |
|---|---|---|---|---|---|
| 13 | P1 | 卡片准确率抽检 | **已交医学人工 review**：全量 TSV `medical-protocol-cards-all-20261203.tsv`（1,038 行 × 26 列）；同时完成机器接地体检（见下） | 医学按 TSV 逐份核对 `样本量/期别` 等字段 | 正确+部分正确 ≥43/50，`sample_size`/`phase` 严重错误 ≤3 |
| 14 | P1 | 全量 20 题冻结 truth 验收 | 已用 `scripts/medical/eval_agent.mjs` 跑 18 题分类测试（2026-12-03，18/18 通过，P95 48s）；原 20 题 truth 仍未逐题记录 | 按原分组逐题记录 | 覆盖 ≥80%，空答 0/5，P95 ≤60s |
| 15 | P2 | 4 份源文件损坏/加密 | 3 加密 + 1 PDFium 损坏；无卡 | 业务方给可用版本或移出 eDoc | 活动文档解析失败 = 0 |
| 16 | P2 | 去重回潮 | 上游游标仍保留被删副本 | 内容变更时重跑 hash 去重；或做成数据源级规则 | 重复组 = 0 |
| 17 | P2 | 最后一个墓碑（OSS 2.4MB） | 保留资源行以便审计 | 用 OSS 工具删除对象后再硬删行 | 资源 = 0 |
| 18 | P2 | MinerU A/B | 未做 | 仅在表格识别不足时评估（全量重解析 1,038 份） | 表格字段准确率对比 |
| 19 | P2 | 知识图谱 | 暂不开启 | 卡片已为图谱提供结构化输入 | — |
| 20 | P2 | 医学方案库混入竞标/纪要文档 | 库内存在 `中科拓苒淋巴瘤III期竞标纪要初稿.docx` 等非方案文件 | 移出到竞标复盘库，或在 eDoc 侧排除 | 方案库内非方案文档 = 0 |

## 2026-12-03 新增（卡片质量修复 + 权限 + 分类测试）

| # | 事项 | 结果 | 证据 |
|---|---|---|---|
| 14 | 样本量接地体检 | ✅ 943 张有样本量的卡：84.6% 正文有「N 例/名/受试者」直接证据，**8.3%（78 张）数字在全文任何 chunk 都查不到**（模型把剂量组例数相加/外推） | 全文 chunk 反查 |
| 15 | 抽取硬约束 | ✅ prompt v2：样本量只取原文合计，禁止相加剂量组/按 3+3 推导；新增 `card_sample_size_audit` = ok/weak/absent，absent 直接置空并降 `low_quality` | `extract_protocol_cards.py` |
| 16 | 定向重抽 | ✅ 重抽 115 份（78 可疑 + 39 low_quality）；全库 919 份走 `--normalize-only`（无模型调用）。现状 834 份有样本量：ok 783 / weak 65 / absent 19（已置空） | DB 已核 |
| 17 | 适应症归一 | ✅ 英文/缩写 → 中文标准名，`实体瘤/实体肿瘤/恶性肿瘤` 拼写统一。段值 1,083 → 971；`实体瘤` 3→152、`非小细胞肺癌` 22→47、`乳腺癌` 7→20（Go 侧是子串匹配，合并即提升召回） | DB 已核 |
| 18 | 智能体权限 | ✅ `医学方案清单` `access_level` auto_write → `read_only`（4 个工具全只读） | `custom_agents` |
| 19 | 分类验收脚本 | ✅ `scripts/medical/eval_agent.mjs`：以真实 viewer 身份跑 8 类 18 题，记录工具调用/引用/耗时，输出 json+md | `docs/test-reports/medical-protocol-agent-eval-2026-12-03.md` |

## 已知事实（避免重复踩坑）

- **eDoc 同一集成账号不能并发同步**：多数据源同时触发会互踢 token，表现为大批 `edoc_fetch_failed`。必须串行；cron 已错峰。
- **docreader 预览并发必须为 1**：并发 ≥4 会崩（`RestartCount` 曾 16→65）；`.env` 已固定 `PREVIEW_RENDER_CONCURRENCY=1`。
- **`read_document` 的 query 是同一 chunk 内 AND 语义**：多词组合易全空。扫描件必须一次一个词（「随访」「访视」分别查）；工具现在会在 0 命中时提示这一点，并报告 OCR chunk 数。
- **`#`/`?` 文件名会破坏 `url.Parse` 判断**：local 路径已改为仅按 scheme 匹配；对象存储路径仍按 bucket/region 校验。
- **连接器去重键是 `datasource_id + external_id`**，不同数据源的相同内容会各入一份；跨目录去重只能用 `file_hash` 事后做。
- **软删行不会再被删除流程认领**：`planKnowledgeDelete` 用默认 scope 查不到 `deleted_at` 非空的行，所以去重脚本不要先软删再等清理；本轮已用"恢复 → 批量删除 → 硬删"收尾。长期应由 housekeeping 完成重试，而不是置 failed。
- **卡片写 `custom_metadata` 不要走 `PUT /knowledge/:id`**：服务层发现 metadata 变化会入队摘要刷新，1,034 份就是 1,034 次额外 LLM 调用；回填脚本直接写 DB。
- **卡片字段上限**：`custom_metadata` 最多 20 个字段、单值 ≤1000 字；卡片用 18 个 `card_*` 字段（含 `card_model`），留 2 个余量。
- **`protocol_cards` 的计数口径**：`matched` 是命中总数（用于统计），`shown` 是本次返回条数（受 limit 影响）；`without_card` 含未抽取和 `card_status=failed` 的非方案文档，不要当成"还有 N 份方案没抽"。
- **版本/日期以文件名为准**：抽取后统一做一次 `--normalize-only`，把模型偶发输出的 `b`、`review-20260430-FX` 等垃圾版本号清掉，日期取 `YYYYMMDD`/`YYYY-MM-DD`。
- **全量卡片 TSV**：`docs/test-reports/medical-protocol-cards-all-20261127.tsv`（1,038 行 × 26 列，含 4 份无卡的解析失败文档）。
- **卡片不是唯一事实来源**：字段缺失就是 null；回答具体入排/访视/剂量时必须回到 `read_document`。
- **Postgres `encode(...,'base64')` 每 76 字符换行**：脚本按行解析会只解码第一行，模型只看到 chunk 前 ~19 字；SQL 必须 `replace(encode(...), E'\n','')`。这一坑曾让首版卡片缺失大量样本量/终点。
- **`COPY` 默认把反斜杠当转义**：直接写 JSON 时，值里的 `"3+3"` 会丢掉 `\"` 导致 JSON 非法；写回已改为 base64。
- **增量 watcher 的 failed 结算是刻意的**：`card_status=failed` 通常是伦理费/会议纪要等非方案文档，默认不再每 10 分钟重试；需要重抽时用 `--retry-failed` 或 `--force`。
- **prompt 版本升级不会自动全量重抽**：1,034 份全量重抽约 11M token，所以 `card_is_current` 只按 `card_source_hash` 判新旧；要整库换 prompt 必须显式 `--refresh-prompts`（或 `--force`）。新增/变更文档仍自动用最新 prompt。
- **样本量必须能在正文落地**：卡片的 `card_sample_size` 现在附带 `card_sample_size_audit`。`absent` 表示该数字在全文 chunk 里找不到，已置空——不要用 `card_sample_size_text` 里的分组例数自行相加去补。
- **适应症字段已被归一化**：英文/缩写改写为中文标准名（`NSCLC` → `非小细胞肺癌`），`实体瘤/实体肿瘤/恶性肿瘤` 统一为 `实体瘤`；含中文病名的段（如 `晚期肝细胞癌（HCC）`）保持原样，因为它同时匹配中文名和缩写。重新全量抽卡会覆盖这层归一，归一逻辑在 `normalize_indication()`。