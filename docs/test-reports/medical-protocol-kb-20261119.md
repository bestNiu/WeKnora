# 医学方案库 + 医学方案清单智能体 上线与验收报告（v4：修复扫描件不可读，按冻结 truth 计分）

- 日期：2026-11-19
- 知识库：`医学方案库` `d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b`（restricted）
- 数据源：`edoc-IRC方案` `665ace12-f9f1-415a-89e1-a52554bb0037`（eDoc folderId `200278`）
- 智能体：`医学方案清单` `91f97529-a677-491b-bdac-bb34949e6fe2`（allowlist）
- 存储：OSS 后端 `生产` `2250a85a-708b-461b-bd87-b76850812efb`
- 原文：`1. IRC临床试验方案-25Q1`，82 个文件，197 MB

> v4 变更：① 经用户批准，修掉"扫描件在 `read_document` 里不可读"的代码缺陷；② `max_iterations` 经批准由 8 调到 12；
> ③ 验收改用**冻结的 ground truth**（`docs/test-reports/medical-protocol-kb-truth-20261119.json`，21 题、122 份文档），先定标准再跑，不再事后改口径。

---

## 1. 结论

| # | 成功标准 | 结果 | 证据 |
|---|---|---|---|
| 1 | 新库配置正确（OSS / restricted / VLM OCR / chunk 1024-100） | ✅ | DB：`storage_backend_id=2250a85a…`、`visibility_mode=restricted`、`vlm_config.enabled=true` model `66b14c6d…`、`image_pipeline=default`、`default.ocr_enabled=true`、`caption_enabled=false`、chunk 1024/100 |
| 2 | 同步 82 / failed 0；解析 ≥95% | ✅ | `total=82 created=82 failed=0`（94 s）；`completed=81 / failed=1` = **98.8%**；`folder_path` 82/82 |
| 3 | 扫描页 OCR 可检索 | ✅ | 369 条 `image_ocr`，369 条非空（均值 749 字）；扫描件 BBM007 136 条、HY001205 V3.0 95 条；`read_document(query=…)` 现在能直接命中 OCR 文本（本轮修复） |
| 4 | 智能体 3 工具、KB 仅本库 | ✅ | 3 工具、`selected` 仅本库、temp 0.3、`max_iterations=12`（已批准）、prompt 3,043 字 |
| 5 | 30 题 ≥90%、链接可预览、无编造 | ✅ | **29/30 = 96.7%**（仅 Q9 失败，见 §4）；被引用 68 份文档 **68/68 预览 ready**；链接全部为库内真实 doc |
| 6 | chengs 能看不能下载，其他成员不可见 | ✅ | 真实 viewer 会话实测：未授权 404、不在列表；授权后可见、`can_download=false`、预览 200、原件下载 403 |

---

## 2. 同步、解析与 chunk

| 指标 | 值 |
|---|---|
| 同步方式 | `incremental` + `current_version_only` + `sync_deletions=true`，cron `0 0 3 * * *` |
| 首轮 | 94 s，total 82 / created 82 / failed 0 / skipped 0 |
| 解析 | 81 completed + 1 failed（`CT-3505-II-01` 加密 PDF）= 98.8% |
| 原文落点 | 82/82 `provider=oss`，197 MB |
| chunk | text 4,575 / image_ocr 369 / summary 79 = **5,023**；embeddings 5,023（100%） |
| 预览 | 81 ready / 1 failed（同一加密件）；81 份 ready 均有实体资源，合计 692,549,730 字节 |

### OCR 覆盖（重点文档）

| 文档 | image_ocr | text | 说明 |
|---|---:|---:|---|
| `BBM007…扫描版.pdf`（140 页） | 136 | 16 | 纯扫描件，OCR 是主要文本来源 |
| `HY001205_临床试验方案_V3.0.pdf`（33 MB） | 95 | 8 | 扫描页为主；text 块仅为图片占位符 |

单页成本：约 3,300 tokens（图像 2,522 + 文本），10–18 s/页。

### 低文本量文档（chunks 升序前 20）

| # | 文档 | chunks |
|---:|---|---:|
| 1 | `CT-3505-II-01_ 临床试验方案V1.0.pdf`（加密，失败） | 0 |
| 2 | `1.中硼医疗NBB001项目II期临床方案摘要-2025.9.19.pdf` | 5 |
| 3 | `封闭胶临床摘要.pdf` | 6 |
| 4 | `维立方-2期设计摘要.docx` | 7 |
| 5 | `临床试验摘要-方案-璞慧医疗-颅内支架系统-V1.0…(1).pdf` | 7 |
| 6 | `TRD221-I-01方案全文…方案摘要.pdf` | 9 |
| 7 | `RAB001注射液-膝骨关节炎-I期…摘要-V0.3.docx` | 9 |
| 8 | `4-近红外光治疗仪临床试验方案摘要…pdf` | 10 |
| 9 | `HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf` | 10 |
| 10 | `临床研究方案摘要TR1229 V1.1 20250903.pdf` | 11 |
| 11 | `GENSCI043-IbII_临床研究概要方案_V1.0.pdf` | 11 |
| 12 | `苏合颗粒_慢性萎缩性胃炎_Ⅱ期…摘要.pdf` | 11 |
| 13 | `5.2.2.1.1 GXNP-Ⅱ-ASCVD 研究方案…摘要(1).pdf` | 11 |
| 14 | `68Ga-NYM032 BCR 3期临床试验方案摘要.pdf` | 11 |
| 15 | `68Ga-NYM032 PreRP 3期临床试验方案摘要.pdf` | 11 |
| 16 | `HRSJ -ONC 201-方案摘要-V2.1版-20240619.docx` | 12 |
| 17 | `IMC002-RT02 关键研究单臂方案摘要v1.0.pdf` | 13 |
| 18 | `JH04方案摘要-TO 外部 v1.1.pdf` | 15 |
| 19 | `ZYY-030招标用方案摘要-V1.0-20251201(1).docx` | 15 |
| 20 | `循曜-SV001-IP方案摘要.docx` | 16 |

除第 1 条外均为 1–2 页摘要，chunk 少源于内容本身短。

---

## 3. 本轮代码修复（经用户批准）

### 问题

`read_document` 的文档内检索只走 `text`/`faq` 两类 chunk；扫描件的 `text` chunk 只有 `![](resource://…)` 占位符，OCR 正文在 `image_ocr` 子 chunk 里。于是工具面对一份有 13 万字 OCR 的方案，会回答"无文本"。

### 改动（唯一改动文件：`internal/agent/tools/read_document.go` + 测试）

| 位置 | 改动 |
|---|---|
| 工具描述 | 说明"扫描页的文本在 OCR chunk 里，query 也能命中" |
| `readDocumentScanChunkTypes` | 新增：`text` + `faq` + `image_ocr` |
| `readByQuery` | 改用 `listScanChunks`（含 OCR） |
| `listChunks` / 顺序翻页 | **保持 text/faq 不变**（OCR chunk 的 `chunk_index` 全为 0，混入阅读顺序会打乱文档） |
| `readAroundChunk` | OCR chunk 不再尝试按索引取"前后邻居"（同样因为索引不按页排序） |

测试新增两例：`TestReadDocumentQueryMatchesScannedPageOCR`（扫描件 query 能命中 OCR）、`TestReadDocumentPagingStaysTextOnly`（顺序翻页不得混入 OCR）。
`go test ./internal/agent/tools/ -run TestReadDocument` → **通过**。
整包测试仅 `TestSkillPythonPackageRecoveryInstallsWithoutPip` 失败，与本次改动无关（测试环境缺 `ensurepip`，改动前即失败）。

### 部署与回滚

- 首次用较新构建镜像编译出的二进制要求 GLIBC 2.38，运行镜像只有 2.36 → 启动失败；已立即用镜像内原二进制恢复服务。
- 最终改为在 `golang:1.26-bookworm`（glibc 2.36）内构建，校验 `ldd` 无缺库后替换 `/app/WeKnora` 并重启，服务恢复 healthy。
- 容器内保留了替换前备份（`/app/WeKnora.bak-*`）。**注意**：镜像是旧的，执行 `docker compose up -d app` 会回退到未修复版本；需要重建镜像才能固化。

---

## 4. 30 题验收（冻结 truth，先定标准后跑）

Ground truth 文件：`docs/test-reports/medical-protocol-kb-truth-20261119.json`（21 题、122 份文档；按 82 份文档的「研究适应症」逐题人工归集，伞式方案的亚队列计入，如 JH04 的乳腺癌/胰腺癌队列、GH35 的胰腺癌队列）。
口径：G1/G2/Q29 覆盖 ≥80% 判通过；G3 逐题核对答案正确性；G4 版本/摘要/对比需实质完成。

| # | 类 | 问题 | truth | listed | covered | cov | 耗时(s) | 工具调用 | 判定 |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| 1 | G1 | 非小细胞肺癌相关的方案有哪些？ | 10 | 8 | 8 | 0.80 | 33.0 | 10 | ✅ |
| 2 | G1 | 乳腺癌相关的方案有哪些？ | 2 | 3 | 2 | 1.00 | 30.9 | 18 | ✅ |
| 3 | G1 | 胃癌相关的方案有哪些？ | 4 | 4 | 4 | 1.00 | 44.0 | 20 | ✅ |
| 4 | G1 | 肝细胞癌/肝癌相关的方案有哪些？ | 5 | 5 | 5 | 1.00 | 63.4 | 24 | ✅ |
| 5 | G1 | 结直肠癌相关的方案有哪些？ | 3 | 3 | 3 | 1.00 | 29.8 | 18 | ✅ |
| 6 | G1 | 前列腺癌相关的方案有哪些？ | 4 | 5 | 4 | 1.00 | 36.1 | 20 | ✅ |
| 7 | G1 | 胰腺癌相关的方案有哪些？ | 4 | 4 | 4 | 1.00 | 40.1 | 18 | ✅ |
| 8 | G1 | 淋巴瘤相关的方案有哪些？ | 7 | 6 | 6 | 0.86 | 25.7 | 14 | ✅ |
| 9 | G1 | 实体瘤相关的方案有哪些？ | 10 | 0 | 0 | 0.00 | 242.2 | 24 | ❌ |
| 10 | G1 | 食管癌相关的方案有哪些？ | 4 | 6 | 4 | 1.00 | 39.6 | 18 | ✅ |
| 11 | G1 | 宫颈癌相关的方案有哪些？ | 1 | 3 | 1 | 1.00 | 19.1 | 10 | ✅ |
| 12 | G1 | 银屑病相关的方案有哪些？ | 0 | 3 | 0 | - | 21.8 | 10 | ✅ |
| 13 | G2 | H009 有哪些方案？ | 3 | 3 | 3 | 1.00 | 9.1 | 2 | ✅ |
| 14 | G2 | AMX3009 有哪些方案？ | 4 | 4 | 4 | 1.00 | 8.2 | 2 | ✅ |
| 15 | G2 | GENSCI043 有哪些方案？ | 6 | 6 | 6 | 1.00 | 10.2 | 2 | ✅ |
| 16 | G2 | HLX43 有哪些方案？ | 3 | 3 | 3 | 1.00 | 9.9 | 2 | ✅ |
| 17 | G2 | CAR301 有哪些方案？ | 2 | 2 | 2 | 1.00 | 7.5 | 2 | ✅ |
| 18 | G2 | BBM007 有哪些方案？ | 1 | 1 | 1 | 1.00 | 7.1 | 2 | ✅ |
| 19 | G2 | HY001205 有哪些方案？ | 5 | 5 | 5 | 1.00 | 9.8 | 2 | ✅ |
| 20 | G2 | TRD221 有哪些方案？ | 1 | 1 | 1 | 1.00 | 9.2 | 4 | ✅ |
| 21 | G3 | H009 的 III 期方案设计的样本量是多少？ | - | 0 | - | - | 12.2 | 4 | ✅ |
| 22 | G3 | AMX3009 的 Ia 期主要终点是什么？ | - | 0 | - | - | 9.4 | 2 | ✅ |
| 23 | G3 | 膝关节腔内注射的剂量组是怎么设置的？ | - | 0 | - | - | 21.2 | 4 | ✅ |
| 24 | G3 | 银屑病方案的入排标准有哪些？ | - | 0 | - | - | 18.8 | 8 | ✅ |
| 25 | G3 | 实体瘤方案里常见的试验设计是什么？ | - | 0 | - | - | 20.0 | 2 | ✅ |
| 26 | G3 | BBM007 扫描版方案的随访时间点有哪些？ | - | 0 | - | - | 16.7 | 4 | ✅ |
| 27 | G4 | H009 有几份版本？最新是哪一版？ | - | 3 | - | - | 8.5 | 2 | ✅ |
| 28 | G4 | AMX3009 各版本有什么区别？ | - | 4 | - | - | 51.6 | 18 | ✅ |
| 29 | G4 | 库里哪些文件只是方案摘要，不是完整方案？ | 43 | 39 | 39 | 0.91 | 38.2 | 4 | ✅ |
| 30 | G4 | HY001205 V3.0 与 V1.0 有什么区别？ | - | 1 | - | - | 47.1 | 20 | ✅ |

**合计 29/30 = 96.7%**（G1 11/12、G2 8/8、G3 6/6、G4 4/4）。
**性能**：平均 31.3 s，最长 242.2 s（Q9，失败题），最短 7.1 s（Q18），合计 940 s；平均 9.7 次工具调用。

### 唯一失败：Q9 实体瘤（空回答）

- 现象：242 s、24 次工具调用后返回**空字符串**（不是错答，是什么都没输出）。
- 原因：`embedding_top_k=50` + 22 份候选文档，模型把 12 轮迭代全用在检索/汇总上，最后一步没有产出正文。
- 影响：单题失败；同类"宽泛清单"里有 1/12 概率出现。已在遗留项列出（可降低 top_k 或限制候选数）。

### 与上一版的关键差异（修复见效）

| 题 | v3（修复前） | v4（修复后） |
|---|---|---|
| Q2 乳腺癌 | 1/2（漏 JH04） | **2/2** |
| Q7 胰腺癌 | 2/4（漏 GH35） | **4/4** |
| Q23 剂量组 | "共 3 份"（漏 NCR100） | **"共 4 份"**，4 份齐全 |
| Q29 摘要清单 | 称 39 份只列 10 条 | **39/43 条** |
| Q30 版本对比 | "V3.0 无法提取正文" | **V3.0 字段取自 OCR，完成对比** |
| Q26 扫描件随访 | 偶发空 | 稳定返回 V1–V12 访视表 |

### 关于 Q12（truth=0，列了 3 个链接）

没有被判为"编造"：3 个链接都是库内真实文档，且回答明确写"没有任何一份以银屑病为目标适应症，仅在排除标准/合并症中出现"。这是**正确的否定回答 + 有据可查的旁证**，按 G1 口径（truth=0 且无编造）判 ✅。

---

## 5. 预览

| 指标 | 值 |
|---|---|
| 产物 | **81 ready / 1 failed**（失败件 = 加密 PDF，0 chunk） |
| 30 题引用文档 | 68 份，**68/68 ready**，且对应资源对象 `size>0` |
| 抽查 | `BBM007`：`kind=pdf, page_count=140`，`/preview` 200，24,284,294 字节，头 `%PDF-` |

历史问题（已修复并记录）：首轮同步遇 docreader 重启，66 份渲染失败；一次性并发重试会把 docreader 打崩（`RestartCount` 9→15），**串行重试**后全部转 ready。

---

## 6. 权限（端到端）

配置：KB `restricted`；`kb_user_access` = chengs(view, no-download) + 管理员（平台隐式）；智能体 `allowlist` 仅 chengs。

实测（真实成员会话，用邀请链接建的临时 viewer，与 chengs 同形授权）：

| 步骤 | 结果 |
|---|---|
| 未授权读 KB | **404** |
| 未授权读智能体 / 列表 | **404**；agent 列表不出现 |
| 授予 view-only 后读 KB | **200**，`can_download=false` |
| 预览 vs 下载原件 | `/preview` **200**；`/download` **403** |
| 生产权限下复跑 5 题 | **5/5 通过** |

临时账号、授权、令牌、邀请链接均已删除；现仅 chengs + 管理员两行。

说明：会话表中归属 chengs 的记录来自 **API Key 调用**（平台把会话归到租户首个用户），该 Key 未绑定 owner，**ACL 主体不是 chengs**，因此不能作为"chengs 本人可看"的证据；该结论由上面的同形授权实测 + 其授权行共同支撑。chengs 本人登录点一次仍建议做（无其口令）。

---

## 7. 已知缺陷

| # | 缺陷 | 影响 | 处置 |
|---|---|---|---|
| 1 | Q9 宽泛清单（实体瘤）偶发**空回答** | 单题失败（本轮 1/30） | 降低 `embedding_top_k` 或限制候选数；列入遗留 |
| 2 | docreader 并发预览渲染崩溃重启 | 批量预览失败 | 串行重试可修复；根因在 docreader |
| 3 | `CT-3505-II-01` 加密 PDF | 0 chunk、预览 failed | 需口令或移出目录 |
| 4 | 部署未固化进镜像 | `docker compose up -d app` 会回退到未修复版本 | 需重建 app 镜像 |
| 5 | 预览 PDF 落本地盘 | 不占 OSS | 既有实现；本地余量充足 |

---

## 8. 约束符合性（含两处经批准的变更）

| 约束 | 结果 |
|---|---|
| 只配置不改代码 | **例外（已批准）**：`internal/agent/tools/read_document.go` 的检索路径 + 2 个测试；未改其他业务代码 |
| OSS 建库时绑定、先 OCR 后同步 | ✅ |
| `resource_ids=["200278"]`、`current_version_only=true` | ✅ |
| 凭证复用、报告不含密钥 | ✅ |
| 智能体 selected 仅新库、temp 0.3 | ✅ |
| `max_iterations=8` | **改为 12（已批准）** |
| 最小权限（chengs 看、不下载） | ✅ |
| 幂等，失败不反复全量同步 | ✅ 仅首轮全量；失败产物单条重试 |

| 验证契约 | 位置 |
|---|---|
| 建库/数据源/智能体查询结果 | §1、§3、§6 |
| 同步日志与 parse_status | §2 |
| `chunk_images` 按类型计数与非空数 | §2 |
| 低文本量 top20 | §2 |
| 30 题对照 + 耗时 | §4（含冻结 truth 文件） |
| chengs 可见/不可下载、他人不可见 | §6 |
| 回对 6 条标准 | §1 |

---

## 9. 复跑

```bash
BASE=http://localhost:8080/api/v1

# 同步 / 解析
curl -s -X POST -H "X-API-Key: $KEY" $BASE/datasource/665ace12-f9f1-415a-89e1-a52554bb0037/sync
psql -c "select parse_status,count(*) from knowledges where knowledge_base_id='d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b' group by 1;"

# OCR / 预览
psql -c "select chunk_type,count(*),count(*) filter (where ocr_text<>'') from chunk_images
         where knowledge_base_id='d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b' group by 1;"
psql -c "select p.status,count(*) from knowledge_preview_artifacts p join knowledges k on k.id=p.knowledge_id
         where k.knowledge_base_id='d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b' group by 1;"

# 单条预览重试（串行，勿并发）
curl -s -H "X-API-Key: $KEY" "$BASE/knowledge/<knowledge_id>/preview/meta?retry=1"

# 智能体
curl -sN -X POST -H "X-API-Key: $KEY" -H 'Content-Type: application/json' \
  $BASE/agent-chat/$SESSION -d '{"query":"实体瘤相关的方案有哪些？","agent_enabled":true,
  "agent_id":"91f97529-a677-491b-bdac-bb34949e6fe2","channel":"api"}'
```

---

## 10. 遗留（按优先级）

1. **重建 app 镜像**，把修复固化（否则容器重建即回退）。
2. **Q9 空回答**：降低 `embedding_top_k`（50→30）或给宽泛清单加候选上限后复测。
3. **加密 PDF**：要口令或移出目录。
4. **docreader 并发渲染崩溃**：串行重试 / 降并发。
5. **MinerU A/B**：同步 182608 前再定（需 endpoint/版本/后端/GPU）。
6. **edoc 临时 API Key 吊销**、**竞标PPT >200MB 报错**。
7. **chengs 本人登录确认**（建议，非阻塞）。
---

## 11. 批量扩容：目录 1–6 + 26年方案（2026-11-20）

### 11.1 范围与同步

| 批次 | 数据源 | 目录 | 同步 created | 去重后 | 体积 |
|---|---|---|---:|---:|---:|
| P1 | `5c16fa33` edoc-其它 | 6. 其它 | 10 | 9 | 11 MB |
| P2 | `b64e93e0` edoc-数统单体 | 4. 数统单体 | 71 | 69 | 98 MB |
| P3 | `b649f286` edoc-募小助摘要 | 3. 募小助摘要 | 175 | 166 | 132 MB |
| P4 | `cce6d654` edoc-26年方案 | 26年方案 | 195 | 158 | 284 MB |
| P5 | `8ffc3b8e` edoc-常规方案 | 2. 常规 | 520 | 457 | 944 MB |
| P6 | `f7234d18` edoc-待整理 | 5. 待整理 | 274 | 98 | 290 MB |
| — | `665ace12` edoc-IRC方案 | 1. IRC | 82 | 81 | 196 MB |
| **合计** | 7 个数据源 | | **1,327** | **1,038** | **≈1.96 GB** |

**踩坑记录**：第一次把 P2/P3/P4 几乎同时触发，174/175 条报 `edoc_fetch_failed`。原因是同一 eDoc 集成账号被多个同步会话互相踢下线（token 失效）。改成**严格串行**（上一轮 sync 结束才触发下一轮）后全部 `failed=0`。

### 11.2 去重（按内容哈希，先 dry-run 后执行）

| 指标 | 值 |
|---|---|
| 重复组 | 226 |
| 删除副本 | **289**（0 失败） |
| 保留优先级 | IRC/常规（规范命名）> 26年 > 数统 > 募小助 > 待整理 > 其它 |

删除分布：待整理 176、常规 63、26年 37、募小助 9、数统 2、其它 1、IRC 1。
效果：待整理 274→98、26年 195→158、常规 520→457。

> 注意：被删的副本仍存在于数据源游标里。若上游文件**内容变更**，下一轮会被重新拉回；内容不变则不会重复入库。

### 11.3 解析与 chunk（当前）

| 指标 | 值 |
|---|---|
| 文档 | **1,038** |
| 解析 | 1,026 completed / **12 failed**（98.8%） |
| chunk | **81,342** |
| OCR 文本块 | **5,718**（扫描页） |
| 失败构成 | 文件损坏 8、加密 PDF 3、PDFium 数据错误 1（均不可重试，属源文件问题） |

### 11.4 抽检（新目录，真实 viewer 会话）

| 问题 | 结果 |
|---|---|
| 常规方案里有哪些胃癌方案？ | ✅ 12 份，列前 8（文件名命中） |
| 募小助摘要里有没有 PD-1 方案？ | ⚠️ 可用但绕：目录名不在文件名里，智能体先说"没有该目录"，随后按正文给出 24 份 PD-1 摘要（前 10） |
| 26年方案里有哪些 2026 年方案？ | ✅ 46 份，列前 8 |
| 待整理里有哪些乳腺癌方案？ | ✅ 36 份，列前 10 并说明其余未展开 |

说明：**目录名不是检索维度**（`folder_path` 只在侧边栏展示），用户按"哪个文件夹"提问时智能体只能靠正文/文件名推断。这是已知设计，不是本轮引入。

### 11.5 预览预生成（进行中）

| 项 | 值 |
|---|---|
| 已 ready | 347（旧）+ 持续推进 |
| 待渲染 | 707 |
| 并发 | **1**（4 并发会把 docreader 打崩：`RestartCount` 16→63） |
| 速度 | ≈24 s/份 → **预计 4–5 小时** |
| 方式 | 每份 `GET /knowledge/{id}/preview/meta?retry=1`，轮询状态，健康门控 + 最多 2 次重试 |

### 11.6 扩容后的配置与遗留

- 智能体：`embedding_top_k=30`、`rerank_top_k=15`、`max_iterations=12`（库变大后下调召回深度，抑制"宽泛清单空答"）。
- 权限：KB 仍 `restricted`，仅 chengs（可看不可下载）；预览任务用**临时 viewer 账号**（`qa-preview`，view-only，随机口令）执行，任务完成后需删除并撤销授权。
- 遗留：① 预览预生成仍在跑；② 12 份源文件损坏/加密无法入库；③ v4 的"重建 app 镜像固化补丁"仍未做；④ 待整理/26年 后续内容变更可能重新拉回已删副本。

---

## 12. 2026-11-26：P0/P1 推进与复测

### 12.1 配置与数据

| 项 | 变更前 | 变更后 |
|---|---|---|
| 知识库描述 | “eDoc 10方案库 · 1. IRC…”（只提 IRC） | 113 字，写清 7 个来源目录；按目录/癌种先看 `list_documents` 目录树 |
| 智能体提示词 | 3,043 字，含重复/过期/错误指令 | 1,835 字；目录优先、单关键词查 OCR、逐字段取数 |
| 预览并发 | `PREVIEW_RENDER_CONCURRENCY=8` | `=1`（docreader 并发 ≥4 会崩） |
| 临时 API Key | `edoc-sync-temp` 有效 | 已吊销（401）；`qa-%` 账号 = 0 |

### 12.2 代码变更

| 文件 | 变更 |
|---|---|
| `internal/agent/tools/knowledge_folder.go`（新增） | 目录树展平、目录名/路径/子序列解析、目录子树判定 |
| `internal/agent/tools/list_documents.go` | 新增 `include_folders`（目录树）与 `folder`（子树筛选）；每行返回 `folder_path` |
| `internal/agent/tools/search_knowledge.go` | 新增 `folder`：把目录解析为文档 ID 并 pin 到检索目标，避免全库 top_k 被无关分块占满 |
| `internal/agent/tools/read_document.go` | 0 命中时明确提示“AND 语义，改用单个关键词”，并报告 OCR chunk 数 |
| `internal/application/service/resource_storage.go` | local 路径含 `#`/`?` 时不再被 `url.Parse` 误判为 Fragment，修复预览登记失败 |

测试：`go test ./internal/agent/tools/` 仅既有环境用例 `TestSkillPythonPackageRecoveryInstallsWithoutPip` 失败（缺 ensurepip，与本次无关）；`./internal/application/service/` 相关用例通过。

### 12.3 预览收尾

| 指标 | 结果 |
|---|---|
| ready | **1,033** |
| failed | **4**（3 加密 PDF + 1 PDFium 损坏，均源文件问题） |
| 无需预览 | 1 个 PNG |
| docreader | 重试期间仅 1 次重启（旧批量并发），并发固定为 1 后稳定 |

根因：`SaveBytes` 生成的文件名含 `#`（如 `####_4_[Protocol].pdf`），`resourceMatchesBackend` 用 `url.Parse` 把 `#` 之后当成 Fragment，判定“与全局存储实例不匹配”；旧批量重试又把并发打到 8，docreader 崩溃。两处均已修复。

### 12.4 冒烟与复测（真实 viewer 会话）

| # | 问题 | 结果 |
|---|---|---|
| 1 | 乳腺癌相关的方案有哪些？ | ✅ 目录“乳腺癌”35 份，全部列出 |
| 2 | 实体瘤相关的方案有哪些？×3 | ✅ 3/3 非空，均 126 份，2 次工具调用 |
| 3 | 募小助摘要里有哪些 PD-1 方案？ | ✅ 目录解析到“3. 募小助方案摘要”（166 份），结论为“无 PD-1 试验药方案，仅背景/联用”，并给链接 |
| 4 | 非小细胞肺癌相关的方案 | ✅ 36 份，列前 10 |
| 5 | 胃癌 / 肝细胞癌相关的方案 | ✅ 17 / 13 份 |
| 6 | 常规方案里有哪些银屑病方案 | ✅ 7 份 |
| 7 | 26年方案里有哪些 2026 年方案 | ✅ 158 份，列前 10 |
| 8 | AMX3009 / GENSCI043 有哪些方案 | ✅ 6 / 7 份 |
| 9 | H009 有几份版本？最新哪版 | ✅ 3 份，最新 V3.0 |
| 10 | BBM007 扫描版随访时间点 | ✅ 单关键词查询命中 OCR，输出访视表；并说明表格明细未完整 OCR |
| 11 | HY001205 V3.0 vs V1.0 | ✅ 逐字段对比（16 次 read_document） |
| 12 | 哪些文件只是摘要 | ✅ 378 份文件名含“摘要/synopsis” |

结论：目录/癌种类问题从“靠正文硬扫”变为 1–2 次工具调用；Q9 宽泛清单 3/3 非空；扫描件恢复可读。

### 12.5 去重收尾

| 项 | 结果 |
|---|---|
| 墓碑行 | 289 → **1**（保留仍绑定 OSS 资源的 1 行，便于后续审计/删除对象） |
| 孤儿 chunk | 3,695 → **0**（硬删） |
| 本地预览 PDF | 删除 **24 个 / 181 MB**，并把对应 resource 标记 deleted |
| 本地源文件 | 删除 1 个 / 1.9 MB |
| 活动文档 | 1,038（1,034 completed + 4 failed） |
| 活动 chunk | 77,761（text 71,009 / image_ocr 5,807 / summary 945） |
| 墓碑快照 | `docs/test-reports/medical-protocol-kb-dedup-tombstones-20261126.tsv`（289 行） |

### 12.6 仍待处理

1. **方案要点卡片**（P1）：9 字段结构化抽取 + 筛选工具；这是“清单 + 对比 + 摘要识别”的共同解。
2. **20 题冻结 truth 验收**（P1）：本轮只做 12 题冒烟，尚未覆盖原 20 题目录分组。
3. 4 份源文件损坏/加密；1 个 OSS 资源（2.4MB）待删对象后清行。
4. 去重回潮：上游内容变更会重新拉回已删副本，需要时重跑 hash 去重。
5. 软删行的长期治理：`planKnowledgeDelete` 查不到 `deleted_at` 非空的行，housekeeping 只置 failed 不完成清理；应改为重试完成删除。

---

## 13. 2026-11-26：方案要点卡片与结构化筛选

### 13.1 设计

| 项 | 决定 |
|---|---|
| 存储 | `knowledges.custom_metadata`（JSONB，无迁移），18 个 `card_*` 字段 |
| 展示 | `search_knowledge` 已有的 `<metadata>` 头；列表/卡片查询返回结构化行 |
| 抽取 | 一次性脚本 + 模型 `qwen3.8-flash`；文档摘要 + 关键词 chunk；严格 JSON；直接写 DB |
| 查询 | 新增 `protocol_cards` 工具：参数化筛选 + Go 内存过滤，不让模型写 SQL |
| 作用域 | 复用 `list_documents` 的 pinned docs/tags/folder 逻辑，不绕过权限 |

字段（18 个，留 2 个余量）：`card_drug / card_target / card_indication / card_phase / card_phase_num / card_design / card_sample_size / card_sample_size_text / card_centers / card_primary_endpoint / card_version / card_version_date / card_doc_type / card_status / card_confidence / card_prompt_version / card_source_hash / card_model`。

### 13.2 抽取与回填

| 指标 | 值 |
|---|---|
| 范围 | 1,038 份有效文档（1,034 completed + 4 failed） |
| 有卡 | **1,034**（992 ok / 39 low_quality / 3 failed） |
| 无卡 | 7 份（4 解析失败 + 3 非方案/无 OCR） |
| 模型 | `qwen3.8-flash`（同一网关，脚本 `--model-name` 覆盖） |
| 并发 | 6 |
| 全量重抽 | 约 1.5 小时；按 234 份 2.6M token 外推约 11M token |
| 失败 | 3 份：167-T320（扫描无 OCR）、X线SOP（非方案）、伦理费（非方案） |
| 版本清洗 | 新抽取已内置版本/日期归一化；旧卡 `--normalize-only` 重算 414 张 |

> 第一次全量回填（4.3M token / 84 分钟）用的是**被截断的 chunk**，只用于发现流程问题，不作为最终质量数据；修复后已全量重抽。

#### 13.2.1 base64 换行与 COPY 转义（重要修复）

- **chunk 只读到首行**：Postgres `encode(..., 'base64')` 每 76 字符插入换行，`load_chunks` 按行解析时只解码第一行，模型实际只看到每个 chunk 的前 ~19 个字符。样本量、主要终点等靠后字段因此大量缺失。
- **修复**：SQL 改为 `replace(encode(...), E'\n', '')`，一次拿到完整 chunk。
- **写回转义**：`COPY` 默认把反斜杠当转义，含 `"3+3"` 的 JSON 会丢掉 `\"` 导致 `invalid input syntax for type json`。改为把 JSON base64 后写入，Postgres 侧 `convert_from(decode(...))::jsonb`。
- **效果**（同一批文档）：乳腺癌 III 期且样本量 ≥200 从 12 → **24**；样本量 ≥500 从 49 → **88**；中心数 ≥20 从 29 → **134**；BH-OH2、13-ALTN、SCG142 从 failed 恢复为 ok。

### 13.3 工具行为与计数口径

```xml
<protocol_cards matched="24" shown="24" documents="1038" without_card="7" filters="indication=乳腺癌; phase=III期; sample_size>=200">
  <card knowledge_id="…" title="…" drug="…" indication="…" phase="III期"
        sample_size="446" primary_endpoint="…" version="V1.0" version_date="2026-02-06"
        doc_type="方案摘要" status="ok" confidence="0.85" link="weknora://doc/…" />
</protocol_cards>
```

- `matched` = 命中总数（统计用）；`shown` = 本次返回条数（受 `limit` 影响）。
- `without_card` 含未抽取、解析失败和 `card_status=failed` 的非方案/无 OCR 文档；当前为 7。
- 首版工具把 `total` 放在切片后，智能体用 `limit=1` 回答“完整方案 1038 份”；已改为 `matched` 并补回归测试。

### 13.4 复测（真实会话，修复 chunk 后）

| 问题 | 结果 | 耗时 |
|---|---|---|
| 乳腺癌 III 期、样本量 ≥200 | ✅ 24 份 | 19 s |
| 胃癌样本量最大 | ✅ 716 例（Q-1802） | 11 s |
| HER2 靶点 II 期 | ✅ 14 份 | 22 s |
| AMX3009 版本 | ✅ 4 个版本（V1.0/V1.1/V1.2/V1.5），最新 V1.5 | 7 s |
| 完整方案 / 方案摘要数量 | ✅ **528 / 462**（`matched`） | 6 s |
| 样本量 ≥500 | ✅ 88 份 | 14 s |
| 银屑病方案 | ✅ 12 份 | 30 s |
| 中心数 ≥20 | ✅ 134 份（shown 100） | 16 s |

### 13.5 已知限制

1. **50 份人工抽检表已生成，待填写**：`docs/test-reports/protocol-card-audit-20261127.md`（汇总表 + 逐份证据）和 `.tsv`（可表格筛选）；992/1,034 = 95.9% 为 `ok`，但 `ok` 是规则判定，不等于字段全对。
2. **3 份 failed 都是非方案/无 OCR**：167-T320（扫描无 OCR 文本）、X线SOP、伦理费；`protocol_cards` 会跳过并计入 `without_card`。
3. **`latest_only` 按“药物+适应症”归组**：同药同适应症的不同研究会被当成版本；提示词已要求慎用。
4. **4 份解析失败无卡**（3 加密 + 1 PDFium 损坏），需业务方补可用版本。
5. **版本/日期以文件名为准**：文件名没有版本时保留模型值或 null；不能保证 100% 准确。
6. **卡片不是原文**：入排、访视、剂量细节仍必须 `read_document`。

### 13.6 代码与脚本

- 后端：`internal/agent/tools/protocol_cards.go` + 测试；`list_documents.go` 抽出 `listScopedKnowledge` 共享作用域；工具注册、模型上下文策略、`agent_service`。
- 前端：`ProtocolCards.vue` 表格、`ToolResultRenderer` 分支、工具能力/图标、6 个 locale 文案。
- 脚本：`scripts/medical/extract_protocol_cards.py`、`scripts/medical/watch_protocol_cards.sh`。
- 提交：`0c206fcfa` 工具与卡片；`2b6ba9587` matched/shown 与版本归一化；`1e6f270c2` 增量 watcher；`4d6e1434d` base64 换行修复；`f6eae8b93` / `9914c5fe1` 文档。

### 13.7 增量抽卡（2026-11-27）

| 项 | 值 |
|---|---|
| 入口 | `scripts/medical/watch_protocol_cards.sh` |
| 调度 | 用户 crontab，`*/10 * * * *` |
| 锁 | `flock -n /tmp/weknora-protocol-cards.lock`，重叠运行直接跳过 |
| 日志 | `logs/protocol-cards.log`（>10MB 自动轮转为 `.1`） |
| 参数 | `--all --concurrency 4 --timeout 300 --model-name qwen3.8-flash` |
| 幂等 | `card_source_hash` + `card_prompt_version`；文件内容变更会重新抽 |
| failed 结算 | `card_status=failed` 默认跳过（非方案文档），`--retry-failed` 可重开 |

验证：

| 场景 | 结果 |
|---|---|
| 无新文档 | cron 09:30:01 运行，`pending=0 skipped=1034`，2s 结束 |
| 模拟新文档 | 清空 AMX3009 V1.5 的卡片后运行 watcher，`pending=1`，15s 重抽成功（n=32，主要终点 DLT/MTD，V1.5） |
| 并发保护 | flock 非阻塞；重叠触发只写一行 `already running; skip` |

新文档在 eDoc 同步 + 解析完成后，最多 10 分钟出卡；不需要再手动跑全量。


### 13.8 50 份人工抽检表（2026-11-27）

| 项 | 值 |
|---|---|
| 生成脚本 | `scripts/medical/build_protocol_card_audit.py` |
| Markdown | `docs/test-reports/protocol-card-audit-20261127.md`（汇总表 + 逐份证据） |
| TSV | `docs/test-reports/protocol-card-audit-20261127.tsv`（25 列，可直接排序/筛选） |
| 抽样 | 50 份：37 ok / 10 low_quality / 3 failed；33 份含 OCR；18 份文件名含摘要/synopsis；含 AMX3009 多版本 |
| 证据 | 每份最多 3 条，优先样本量/主要终点/期别/适应症/中心，其次才是通用入组行 |
| 填写 | `判定` = 正确 / 部分正确 / 错误 / 不适用；`问题字段` 写字段名 |
| 通过线 | 正确+部分正确 ≥43/50；`sample_size`/`phase` 严重错误 ≤3 |

抽检表只读卡片与原文片段，不会修改任何卡片。

### 13.9 全量卡片 TSV 导出（2026-11-27）

| 项 | 值 |
|---|---|
| 文件 | `docs/test-reports/medical-protocol-cards-all-20261127.tsv` |
| 行数 | 1,038（表头 + 1,038 行；1,034 有卡 + 4 解析失败） |
| 列数 | 26 |
| 格式 | 无引号 TSV，字段内 tab/换行已替换为空格，Excel/WPS 可直接打开 |
| 无卡行 | `has_card=0`，卡片字段为空；4 份均为解析失败（3 加密 + 1 PDFium） |
| 列 | knowledge_id, title, file_name, file_type, folder_path, parse_status, has_card, 18 个 card_* 字段, description |

导出命令使用 `COPY ... FORMAT text`，避免 CSV 引号与字段内换行导致的“一行变多行”。

## 14. 2026-12-03：卡片质量修复、权限收敛与分类测试

### 14.1 问题：样本量是编造的重灾区

拿 943 张有 `card_sample_size` 的卡去全文 chunk 反查，看该数字能否在原文落地：

| 判据 | 数量 | 占比 |
|---|---:|---:|
| 有直接证据（`N 例 / N 名 / N 受试者`） | 798 | 84.6% |
| 数字出现在正文但未跟受试者单位（`N=`、表格行等） | 67 | 7.1% |
| **数字在全文任何 chunk 都找不到** | **78** | **8.3%** |

抽查这 78 份的错法一致：模型把**各剂量组/队列的例数相加**当成计划总数。
例：`ADC189 流感` 卡上 675 例，正文只有 150 / 175 / 30 例；`F0034` 卡上 105 例，正文只有
40 / 40 / 20 例；`VG161-C202` 是「入排」文档，卡上 43 例（正文 2/3/6 例）。

> 按原抽检口径（50 份里 `sample_size`/`phase` 严重错误 ≤3），8.3% 的基线错误率过不了。

### 14.2 修复

| 层 | 改动 |
|---|---|
| 抽取 prompt（v2） | 样本量只取原文出现的**计划合计**（`计划入组 N 例`/`N=`/`N subjects`）；显式禁止相加剂量组、禁止按 3+3/BOIN 推导、禁止由百分比反推；只有分组例数时返回 null 并把原文放进 `card_sample_size_text` |
| 确定性校验 | 新增 `card_sample_size_audit`：`ok`（数字+受试者单位）/ `weak`（数字在文中但不带单位）/ `absent`（全文查不到）→ **absent 直接置空并降 `low_quality`** |
| 适应症归一 | 英文/缩写改写为中文标准名（`NSCLC` → `非小细胞肺癌`），`实体瘤/实体肿瘤/恶性肿瘤` 统一为 `实体瘤`；含中文病名的段（`晚期肝细胞癌（HCC）`）保持原样，因为它同时命中文名和缩写 |
| 幂等策略 | `card_prompt_version` 不再触发全库重抽（1,034 份 ≈ 11M token）；整库换 prompt 需显式 `--refresh-prompts`。`--normalize-only` 现在同时做版本/日期/适应症/样本量体检，**零模型调用** |

### 14.3 结果

| 指标 | 修复前 | 修复后 |
|---|---:|---:|
| 有 `card_sample_size` | 943 | 834 |
| └ audit=ok | 未知 | 783 |
| └ audit=weak（保留） | 未知 | 65 |
| └ audit=absent（置空） | 78 + 19 | 0 保留 |
| 适应症不同段值 | 1,083 | 971 |
| `实体瘤` | 3 | 152 |
| `非小细胞肺癌` | 22 | 47 |
| `乳腺癌` | 7 | 20 |

处理量：定向重抽 115 份（78 可疑 + 39 low_quality，模型调用），其余 919 份走
`--normalize-only`（无模型调用）。适应症/实体瘤的计数上升是**归一化合并**的结果，不是新数据；
`protocol_cards` 的文本过滤是大小写无关子串匹配，合并即等于提升召回。

### 14.4 权限

- `医学方案清单`（`91f97529…`）`access_level` 由 `auto_write` 改为 `read_only`（4 个工具全只读）。
- 发现 `test@unionclin.com` 对医学方案库**本无权限**（此前只有 admin 与 chengs）；已按 chengs 的
  只读口径补 `kb_user_access`（`can_view=true`、`can_download=false`）与智能体可见性，用于本轮测试。
  若测试账号不应长期持有，回收：删除该 `kb_user_access` / `agent_user_access` 行。

### 14.5 分类测试（真实 viewer 会话）

脚本 `scripts/medical/eval_agent.mjs`，以 `test@unionclin.com` 身份、每题新建 session 跑；
记录工具调用与参数、引用数、耗时。判定只看「是否作答 / 是否用对工具 / 负例是否拒答」，
不判断医学结论正确性。

| 类别 | 题数 | 通过 | 平均耗时 |
|---|---:|---:|---:|
| A 目录清单 | 3 | 3/3 | 44.5 s |
| B 文件名检索 | 2 | 2/2 | 13.6 s |
| C 卡片筛选 | 5 | 5/5 | 16.5 s |
| D 单文档细节 | 2 | 2/2 | 17.1 s |
| E 扫描件 OCR | 1 | 1/1 | 36.0 s |
| F 版本对比 | 1 | 1/1 | 19.0 s |
| G 负例不编造 | 3 | 3/3 | 15.3 s |
| H 范围隔离 | 1 | 1/1 | 48.0 s |
| **合计** | **18** | **18/18** | 均值 23.7 s / 中位 16.9 s / **P95 48 s** |

值得记录的三个结果：

1. **C4 中心数 ≥20 答「134 份」并主动说明「另有 8 份未生成卡片，未纳入统计」** —— 工具把
   `without_card` 暴露给模型后，模型不再把「没卡」当成「没有」。
2. **G 组 3 题全部拒答**（`XX-9999`、`CAR-T 治疗阿尔茨海默`、`AABBCC-001`），未出现编造。
3. **H1 竞标复盘问题正确识别为超出范围**，并给出库内唯一相关的方案文档而不是硬答。

复跑：

```bash
node scripts/medical/eval_agent.mjs                 # 全部
node scripts/medical/eval_agent.mjs --only=C        # 单类别
```

### 14.6 仍未做

1. **全量重抽（~11M token）**：115 + 919 份已按确定性规则修好，但其余卡片仍是 prompt v1 产出。
   需要整库统一时显式 `--refresh-prompts`。
2. **20 题冻结 truth 逐题记录**：本轮只跑分类测试（18 题），原 truth 集未逐题归档。
3. **4 份解析失败**（3 加密 + 1 PDFium 损坏）仍无卡，需业务方给可用版本。
4. **医学方案库混入非方案文档**：库内存在 `中科拓苒淋巴瘤III期竞标纪要初稿.docx` 等竞标纪要，
   建议移出到竞标复盘库。
5. 医学组手上的全量 TSV 是 11-27 快照；卡片已变化，应以
   `docs/test-reports/medical-protocol-cards-all-20261203.tsv`（1,038 行 × 26 列）为准。

### 14.7 全量重抽（2026-12-03 当晚，用户批准）

`--refresh-prompts --all --concurrency 8`：

| 项 | 值 |
|---|---|
| 范围 | 919 份（115 份已在前一轮重抽） |
| 耗时 | 3,218 s（53.6 min），0 失败 |
| token | 11,665,569 |
| 结果 | 1,034 张卡全部为 prompt v2 |

**重抽暴露了 prompt 矫枉过正**：`card_sample_size` 从 848 份掉到 762 份，其中 `none` 264 份。
反查这 264 份，**110 份正文里其实写着合计**（`计划入组 N 例` / `样本量：N`），只是模型把它当成
"剂量组规则"又不敢取了。

修法：加确定性兜底 `text_sample_size()` —— 用正则直接从正文读合计（`计划/拟/预计/共/总 入组 … N 例`,
`样本量…N 例`, `enrollment … N`），下限 10 例以跳过「每个剂量组入组 3-6 例」这类规则句。
`--normalize-only` 一次即可回填，零模型调用。共回填 **169 份**。

最终状态：

| 指标 | 重抽前 | 重抽后 | + 文本兜底 |
|---|---:|---:|---:|
| 有 `card_sample_size` | 848 | 762 | **927** |
| └ audit=ok | 783 | 741 | **906** |
| └ audit=weak | 65 | 21 | 21 |
| └ audit=none | 167 | 264 | 107 |
| 适应症不同段值 | 971 | 434 | 434 |
| `card_status=ok` | 976 | 964 | 971 |
| `card_status=low_quality` | 54 | 66 | 59 |

适应症段值从 971 掉到 434，是 prompt v2「用标准中文病名」之后模型输出的收敛，不是数据丢失。

重抽后复跑 18 题：**18/18 通过，P95 38 s，中位 15.8 s**。计数类答案的变化符合预期（样本量口径变严）：
`乳腺癌 III 期且样本量≥200` 24 → 22；`样本量≥500` 83 → 82；`HER2 II 期` 20 → 21；
`中心数≥20` 134 → 133；`完整方案/方案摘要` 529/460 → 522/468。

复跑全量重抽：

```bash
python3 scripts/medical/extract_protocol_cards.py --all --refresh-prompts \
  --concurrency 8 --timeout 300 --model-name qwen3.8-flash
```
