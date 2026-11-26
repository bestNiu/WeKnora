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
| 4 | 重写智能体提示词 | ✅ 3,043 → 1,835 字；删除重复的泛适应症流程、过期的"read_document 读不到 OCR"、错误的"目录名可检索"；补充目录优先、单关键词查 OCR、逐字段取数 | `custom_agents.config.system_prompt` |
| 5 | 目录/癌种成为检索维度 | ✅ `list_documents` 支持 `include_folders`（目录树）与 `folder`（子树/名称/模糊匹配）；`search_knowledge` 支持 `folder` | 本轮代码 + 测试 |
| 6 | 宽泛清单空回答 | ✅ Q9 连跑 3 次全部非空，均 2 次工具调用；实体瘤 126 份 | 见报告 §12 |
| 7 | 预览失败收尾 | ✅ 1,033 ready / 4 failed（3 加密 PDF + 1 PDFium 损坏）/ 1 PNG 无需预览 | DB 已核 |
| 8 | 预览并发打崩 docreader | ✅ `PREVIEW_RENDER_CONCURRENCY` 8 → 1；重试期间 docreader 仅重启 1 次（旧的批量重试） | `.env`、容器 env |
| 9 | 修复 `#` 文件名导致预览无法登记 | ✅ `resourceMatchesBackend` 对 local 路径不再用 `url.Parse` 判 Fragment | `internal/application/service/resource_storage.go` + 回归测试 |
| 10 | 去重遗留 | ✅ 288 个墓碑行硬删；3,695 个孤儿 chunk 删除；24 个本地预览 PDF（181MB）+ 1 个本地源文件删除；保留 1 个仍绑定 OSS 资源的墓碑（2.4MB） | DB 已核 |
| 11 | 临时 API Key | ✅ `edoc-sync-temp` 已吊销，`X-API-Key` 返回 401 | DB 已核 |

## 仍待处理

| # | 优先级 | 事项 | 现状 | 做法 | 验收 |
|---|---|---|---|---|---|
| 12 | P1 | 方案要点卡片 | 未开始 | 每份 1 次 LLM 抽 9 字段（药物/靶点/适应症/期别/样本量/中心数/主要终点/版本/日期/文档类型），写入 `custom_metadata`；再加查询/筛选工具 | 1,038 份覆盖 ≥95%；"乳腺癌 III 期有哪些" 可结构化筛选 |
| 13 | P1 | 全量 20 题扩容验收 | 已做 12 题冒烟，未做冻结 truth 的 20 题 | 按原分组（常规 6 / 募小助药名 4 / 26年 2 / 待整理 3 / 版本对比 3 / 摘要 2）逐题记录 | 覆盖 ≥80%，空答 0/5，P95 ≤60s |
| 14 | P2 | 12 份源文件损坏/加密 | 4 份解析失败（3 加密 + 1 损坏）；8 份已恢复 | 业务方给可用版本或移出 eDoc | 活动文档解析失败 = 0 |
| 15 | P2 | 去重回潮 | 上游游标仍保留被删副本 | 内容变更时重跑 hash 去重；或把去重做成数据源级规则 | 重复组 = 0 |
| 16 | P2 | 最后一个墓碑（OSS 2.4MB） | 保留资源行以便审计 | 用 OSS 工具删除对象后再硬删行 | 资源 = 0 |
| 17 | P2 | MinerU A/B | 未做 | 仅在表格识别不足时评估（全量重解析 1,038 份） | 表格字段准确率对比 |
| 18 | P2 | 知识图谱 | 暂不开启 | 先做要点卡片 | — |

## 已知事实（避免重复踩坑）

- **eDoc 同一集成账号不能并发同步**：多数据源同时触发会互踢 token，表现为大批 `edoc_fetch_failed`。必须串行；cron 已错峰。
- **docreader 预览并发必须为 1**：并发 ≥4 会崩（`RestartCount` 曾 16→65）；`.env` 已固定 `PREVIEW_RENDER_CONCURRENCY=1`。
- **`read_document` 的 query 是同一 chunk 内 AND 语义**：多词组合易全空。扫描件必须一次一个词（「随访」「访视」分别查）；工具现在会在 0 命中时提示这一点，并报告 OCR chunk 数。
- **`#`/`?` 文件名会破坏 `url.Parse` 判断**：local 路径已改为仅按 scheme 匹配；对象存储路径仍按 bucket/region 校验。
- **连接器去重键是 `datasource_id + external_id`**，不同数据源的相同内容会各入一份；跨目录去重只能用 `file_hash` 事后做。
- **软删行不会再被删除流程认领**：`planKnowledgeDelete` 用默认 scope 查不到 `deleted_at` 非空的行，所以去重脚本不要先软删再等清理；本轮已用"恢复 → 批量删除 → 硬删"收尾。长期应由 housekeeping 完成重试，而不是置 failed。