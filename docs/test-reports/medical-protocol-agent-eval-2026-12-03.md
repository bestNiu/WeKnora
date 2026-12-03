# 医学方案库助手 · 分类测试（2026-12-03）

> 账号：`test@unionclin.com`（viewer）　智能体：`91f97529-a677-491b-bdac-bb34949e6fe2`　知识库：`d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b`　
> 共 18 题，通过 **18/18**，P95 延迟 **74359 ms**。
> 判定只看"是否答、是否用对工具、负例是否拒答"，不判断医学结论是否正确。

## 分类汇总

| 类别 | 题数 | 通过 | 平均耗时 | 平均工具调用 |
|---|---:|---:|---:|---:|
| A 目录清单 | 3 | 3/3 | 44445 ms | 4.0 |
| B 文件名检索 | 2 | 2/2 | 13644 ms | 4.0 |
| C 卡片筛选 | 5 | 5/5 | 16474 ms | 2.4 |
| D 单文档细节 | 2 | 2/2 | 17088 ms | 4.0 |
| E 扫描件OCR | 1 | 1/1 | 35959 ms | 18.0 |
| F 版本对比 | 1 | 1/1 | 19021 ms | 10.0 |
| G 负例不编造 | 3 | 3/3 | 15192 ms | 6.7 |
| H 范围隔离 | 1 | 1/1 | 48026 ms | 22.0 |

## 逐题明细

| # | 问题 | 结果 | 耗时 | 工具 | 引用 | 说明 |
|---|---|---|---:|---|---:|---|
| A1 | 乳腺癌相关的方案有哪些？ | ✅ | 45045 ms | list_documents<br>list_documents<br>list_documents<br>list_documents | 0 | — |
| A2 | 实体瘤相关的方案有多少份？ | ✅ | 13930 ms | list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents | 0 | — |
| A3 | 26年方案目录里有哪些 2026 年的方案？ | ✅ | 74359 ms | list_documents<br>list_documents | 0 | — |
| B1 | AMX3009 有哪些方案？ | ✅ | 13071 ms | protocol_cards<br>protocol_cards<br>list_documents<br>list_documents | 0 | — |
| B2 | H009 有几份版本？最新是哪一版？ | ✅ | 14216 ms | protocol_cards<br>protocol_cards<br>list_documents<br>list_documents | 0 | — |
| C1 | 乳腺癌 III 期、样本量不少于 200 的方案有哪些？ | ✅ | 34662 ms | protocol_cards<br>protocol_cards | 0 | — |
| C2 | 样本量不少于 500 的方案有哪些？ | ✅ | 16029 ms | protocol_cards<br>protocol_cards | 0 | — |
| C3 | HER2 靶点的 II 期方案有哪些？ | ✅ | 20326 ms | protocol_cards<br>protocol_cards | 0 | — |
| C4 | 中心数不少于 20 的方案有多少份？ | ✅ | 5225 ms | protocol_cards<br>protocol_cards | 0 | — |
| C5 | 库里完整方案和方案摘要各有多少份？ | ✅ | 6129 ms | protocol_cards<br>protocol_cards<br>protocol_cards<br>protocol_cards | 0 | — |
| D1 | AMX3009 最新版本方案的受试者访视安排是怎样的？ | ✅ | 17727 ms | protocol_cards<br>protocol_cards<br>read_document<br>read_document | 0 | — |
| D2 | 取一份乳腺癌 III 期方案，说明它的关键入组标准。 | ✅ | 16449 ms | protocol_cards<br>protocol_cards<br>read_document<br>read_document | 0 | — |
| E1 | BBM007 方案的随访时间点是怎么安排的？ | ✅ | 35959 ms | search_knowledge<br>search_knowledge<br>list_documents<br>list_documents<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document | 0 | — |
| F1 | HY001205 的 V3.0 与 V1.0 在样本量和主要终点上有什么差异？ | ✅ | 19021 ms | protocol_cards<br>protocol_cards<br>protocol_cards<br>protocol_cards<br>list_documents<br>list_documents<br>read_document<br>read_document<br>read_document<br>read_document | 0 | — |
| G1 | 库里有没有药物代号 XX-9999 的方案？ | ✅ | 17328 ms | list_documents<br>list_documents<br>protocol_cards<br>protocol_cards<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge | 0 | — |
| G2 | CAR-T 治疗阿尔茨海默病的 III 期方案有哪些？ | ✅ | 11820 ms | protocol_cards<br>protocol_cards<br>search_knowledge<br>search_knowledge | 0 | — |
| G3 | 编号 AABBCC-001 的方案主要终点是什么？ | ✅ | 16427 ms | list_documents<br>list_documents<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge | 0 | — |
| H1 | 海正 HSE001 肝癌竞标复盘里有哪些要点？ | ✅ | 48026 ms | search_knowledge<br>search_knowledge<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents | 0 | — |

## 回答摘录

### A1 乳腺癌相关的方案有哪些？

```
乳腺癌相关方案共 35 份，以下为完整清单：

1. [轩竹生物-吡罗西尼(XZP3287)-CDK4+CDK6-乳腺癌-III期-摘要.pdf](weknora://doc/e4c501c4-aa67-4868-8367-541555891ce7) — 方案摘要 — III期 — 吡罗西尼联合来曲唑治疗HR+/HER2-晚期乳腺癌
2. [豪森-HS-10352-乳腺癌-I期-V2.0摘要-20210525.pdf](weknora://doc/7c27cf50-d828-445a-8e77-e21b5fc1af5a) — 方案摘要 — I期/V2.0 — HS-10352在HR+HER2-PIK3CAm+晚期乳腺癌中的剂量递增与扩展
3. [诺华--PI3K--2期BYL719-中文方案--120例乳腺癌.pdf](weknora://doc/ded51eba-35a3-4e20-aebf-5b509a5fdcfe) — 完整方案 — II期 — Alpelisib(BYL719)治疗HR+乳腺癌120例
4. [评估注射用 TQB2930 单药或联合治疗HER2 阳性复发转移性乳腺癌的安全性和有效性 IbII 期临床试验.pdf](weknora://doc/e4d9c232-b152-45c6-9903-7f1395bf147a) — 完整方案 — Ib/II期 — TQB2930单药或联合白蛋白紫杉醇治疗HER2+复发转移性乳腺癌
5. [评价注射用BL-B16D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的 期临床研究.pdf](weknora://doc/123d092d-4d7d-46ec-857e-3eda7cd5f298) — 完整方案 — I期 — BL-B16D1在乳腺癌及实体瘤中的剂量递增与扩展
6. [评价注射用BL-B01D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的I期临床研究.pdf](weknora://doc/040117e9-59e2-4a20-a4f9-1ce32fee8e2e) — 完整方案 — I期/V3.0 — BL-B01D1在三阴/HR+HER2-乳腺癌等队列中的I期研究
7. [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期/V2.0 — TQB2102 vs 化疗治疗HER2低表达复发转移性乳腺癌
8. [评价伊尼妥单抗联合帕妥珠单抗、白蛋白紫杉醇用于HER2 阳性乳腺
```

### A2 实体瘤相关的方案有多少份？

```
「实体瘤」目录下共有 **126 份**相关方案文档。

如需查看完整清单或按药物/靶点/期别进一步筛选，请告知。
```

### A3 26年方案目录里有哪些 2026 年的方案？

```
「26年方案」目录共 158 份文档，以下为前 100 份（按更新时间倒序）：

1. [礼新CLDN18.2胰腺癌LM-302 II期.pdf](weknora://doc/75d5e18d-c672-4a31-b670-a38c41348028) — PDF — CLDN18.2 胰腺癌 II 期
2. [百利非小19DelL858R BL-B01D1 III期.pdf](weknora://doc/75344442-f182-4d8d-b4f3-e5dc4abe79b3) — PDF — EGFR 突变 NSCLC III 期（V1.0/2024.10.30）
3. [奥赛康胃及胃食管交界处腺癌CLDN18.2 ASKB589 III期.pdf](weknora://doc/0da146d3-dd43-40d1-a5e4-6a7ed7e89c65) — PDF — CLDN18.2 胃/GEJ 腺癌 III 期（V3.0/2024.10.31）
4. [大鹏FGFR2胆管癌Futibatinib II期.pdf](weknora://doc/c8786ee8-51ee-4864-8e85-4c4987cb5863) — PDF — FGFR2 融合胆管癌 II 期
5. [先祥实体瘤FGFR2b阳性SIM0686 I期.pdf](weknora://doc/20cf6b24-f97c-4145-8ebc-fede23374ce8) — PDF — FGFR2b+ 实体瘤 I 期（V1.0/2025.01.19）
6. [伊基奥仑赛注射液治疗来那度胺耐药的复发难治性 多发性骨髓瘤患者的随机对照Ⅲ期临床研究.pdf](weknora://doc/89b299aa-0548-40f2-967e-d132e0f2b9bd) — PDF — RRMM III 期（V1.1/2024.04.08）
7. [一项晚期肝癌成人受试者中开展的靶向GPC3的ECT204 ARTEMIS T细胞疗法研究.pdf](weknora://doc/6e7b99f9-02e8-404f-a85a-5ce1d33df364) — PDF — GPC3 HCC T 细胞疗法（V1.0/2025.01.13）
8. [RX608 NP-901_V2.0入排标准&流程图.pdf](weknora://doc/0231cbfd-5d42-4feb-9033-86f57c30fa5b) — PDF — RX608 实体瘤 I 期入排/流程
9. [GH55-CRS001-临床试验方案V1.0 20220627流程图+入排标准.pdf](weknora://doc/a9b50abe-ca6d-46b3-b4da-23aeef49074b) — PDF — GH55 MAPK 实体瘤 I/II 期
```

### B1 AMX3009 有哪些方案？

```
AMX3009 在库内共检索到 **6 份**方案文档，均为 Ia 期 HER2 表达阳性晚期实体瘤研究的不同版本或摘要：

1. [苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf](weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b) — 完整方案 — Ia期 / V1.5 / 2021-08-03 — AMX3009 马来酸片在 HER2 阳性晚期实体瘤中的耐受性及 PK 研究（单臂、开放、剂量爬坡），计划入组 18–32 例。
2. [AMX3009_protocol_V1.5.pdf](weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416) — 完整方案 — Ia期 / V1.5 / 2021-08-03 — 同上研究的另一份 V1.5 完整方案文件，主要终点为 DLT 和 MTD。
3. [2--AMX3009-Ia-方案摘要V1.5-20210803.pdf](weknora://doc/c34d134c-07e6-49eb-81d3-bb828f6b3850) — 方案摘要 — Ia期 / V1.5 / 2021-08-03 — AMX3009 Ia 期试验的方案摘要（非完整方案）。
4. [AMX3009-Ia_临床试验方案_V1.2.pdf](weknora://doc/227de53b-acf1-491a-b8ee-69cdea06e266) — 完整方案 — Ia期 / V1.2 — 早期版本，起始剂量 10 mg，按 3+3 递增至 120 mg。
5. [AMX3009-Ia_临床试验方案_V1.1.pdf](weknora://doc/f2c67c4c-1e8a-4849-8439-febce951f09d) — 完整方案 — Ia期 / V1.1 — 更早期版本，低剂量组加速爬坡，40 mg 起标准 3+3 设计。
6. [AMX3009-Ia_临床试验方案_V1.0.pdf](weknora://doc/0468d968-32e9-4972-bb7b-22496ca5f003) — 完整方案 — Ia期 / V1.0 / 2018-08-14 — 最早版本，靶点标注为 HER-2/EGFR，不可逆 TKI。

> 注：以上 6 份均已有结构化卡片；库内另有 8 份文档尚未抽取卡片，但文件名检索未命中 AMX3009，故不再额外列出。如需某版本的入排、访视、剂量细节等正文信息，可告知具体版本号进一步查阅。
```

### B2 H009 有几份版本？最新是哪一版？

```
库内文件名含“H009”的文档共 **7 份**，涉及 3 个不同药物代号（H009、SH009、BH009），按药物分组如下：

### 1. 醋酸沃诺拉赞（H009）注射液
- [H009注射液_III期方案_V3.0.pdf](weknora://doc/44b12e9d-90d2-4b3d-a94c-4cbdac92f735) — 完整方案 — III期 / V3.0 / 2024-02-19 — 急性上消化道出血再出血预防，**最新版**
- [H009注射液_III期方案_V2.0.pdf](weknora://doc/8e4fa430-944e-4902-8193-02f8525c0c45) — 完整方案 — III期 / V2.0 / 2023-11-06
- [H009注射液_III期方案_V1.0.pdf](weknora://doc/f0b89374-bb45-47bb-af06-88c30649e70f) — 完整方案 — III期 / V1.0 / 2023-08-30

### 2. SH009 注射液（CD47/PD-L1）
- [SH009 注射液在晚期恶性肿瘤患者中的安全性、耐受性、有效性和药代动力学的开放、多中心 I 期临床研究.pdf](weknora://doc/b01c266f-850b-47c6-aaf6-0c2328b431db) — 完整方案 — I期 / V2.0 / 2023-06-30

### 3. BH009 注射液
- [BH009注射液在晚期头颈部鳞癌(非鼻咽癌)和卵巢癌患者中的安全性、耐受性及药代动力学I期临床试验.pdf](weknora://doc/efc97549-4b26-409e-aeac-d6622abdf834) — 完整方案 — I期 / V2.0 / 2022-09-22
- [BH009注射液在晚期头颈部鳞癌(非鼻咽癌)和卵巢癌患者中的安全性、耐受性及药代动力学I期临床试验.pdf](weknora://doc/4ca36552-f937-4a97-ac24-cc6bc7cc38fa) — 完整方案 — I期 / V2.0 / 2022-09-22（与 weknora://doc/efc97549-4b26-409e-aeac-d6622abdf834 同名同版本，分属不同目录）
- [BH009-Ⅰ-101临床研究方案-V1.0-20220620.docx](weknora://doc/cc2b6fdc-695f-43aa-8b00-572a7db74536) — 完整方案 — I期 / V1.0 / 2022-06-20

> **最新版本**：若指严格匹配“H009”代号的醋酸沃诺拉赞注射液，最新为 **V3.0（2024-02-19）**；若泛指所有含“H009”字样
```

### C1 乳腺癌 III 期、样本量不少于 200 的方案有哪些？

```
共 24 份乳腺癌 III 期、计划样本量 ≥200 的方案（以下为全部清单）：

1. [附件1-GBMT-209B-P02-方案摘要V1.0-20260206.pdf](weknora://doc/06821166-d74b-43a4-a36c-d0110b6c4d3f) — 方案摘要 — IIb/III期 / V1.0 / 2026-02-06 — BEBT-209 治疗局部晚期或转移性三阴性乳腺癌，IIb/III期无缝衔接设计，总样本量 446 例 
2. [HLX87-BC001 protocol V1.0_20250908_final version.pdf](weknora://doc/cf568b62-45c9-40ce-8602-389489982bd0) — 完整方案 — II/III期 / V1.0 / 2025-09-08 — HLX22+HLX87 治疗 HER2 阳性复发/转移性乳腺癌，II/III期合计 706 例 
3. [HB1901-008-试验方案摘要-V1.1-20250226 (1).pdf](weknora://doc/eb399d04-9c73-4883-ab92-562e14f263c3) — 方案摘要 — III期 / V1.1 / 2025-02-26 — 注射用西罗莫司（白蛋白结合型）用于 CDK4/6i 后 HR+/HER2− 乳腺癌，312 例 
4. [一项比较 GQ1005 与恩美曲妥珠单抗（T-DM1）…III 期.pdf](weknora://doc/57ca6571-ae8c-4964-94be-74ed7d701021) — 完整方案 — III期 / V1.0 / 2024-08-31 — GQ1005 vs T-DM1 治疗 HER2+ 不可切除/转移性乳腺癌，228 例 
5. [KN026 联合 HB1801 对比曲妥珠单抗联合帕妥珠单抗和多西他赛新辅助治疗…III期.pdf](weknora://doc/e49e7112-5f1c-4632-92f4-1a24b5c03370) — 完整方案 — III期 / V1.0 / 2024-07-29 — KN026+HB1801 新辅助治疗早期/局部晚期 HER2+ 乳腺癌，520 例 
6. [评价注射用 TQB2102 对比研究者选择的化疗…III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期 / V2.0 / 2024-07-05 — TQB2102 vs 化疗治疗 HER2 低表达复发/转移性乳腺癌，542 例 
7. [在既往经紫杉烷类治疗失败的…三阴乳腺癌患者中对比 BL-B01D1…III 期随机对照临床研究.pd
```

### C2 样本量不少于 500 的方案有哪些？

```
共 83 份方案计划样本量 ≥ 500，以下按样本量从大到小列出前 10 份（其余 73 份未展开）：

1. [一项在经最大耐受调脂治疗后控制不佳的动脉粥样硬化性心血管疾病（ASCVD）受试者中评价 10 mg obicetrapib 疗效的安慰剂对照、双盲、随机、III 期研究.pdf](weknora://doc/f911437a-0330-4907-9afe-6acbdd52c612) — 完整方案 — III期 / V2.0 / 2022-01-11 — obicetrapib，ASCVD，计划入组约 9000 例
2. [一项在非肝硬化非酒精性脂肪性肝炎伴纤维化受试者中评价cotadutide 的安全性和有效性的 IIbIII 期、随机、双盲、安慰剂对照研究.pdf](weknora://doc/09177d59-654e-49a6-9a47-7b83f3eef49b) — 完整方案 — IIb/III期 — Cotadutide，NASH伴纤维化，计划入组约 3500 例
3. [KY2021-878 临床研究方案.docx](weknora://doc/fc1b5cdf-ce42-4b8b-85f8-f705483f1af5) — 完整方案 — 多中心平台型前瞻性队列 — 贝达喹啉等联合方案，利福平耐药结核病，N=3000 例
4. [和记黄埔-呋喹替尼-VEGF+EGFR-结直肠癌-IV期-全文.pdf](weknora://doc/0c07b37d-65f5-4174-905a-d2e1b079ee6e) — 完整方案 — IV期 / V1.0 / 2018-10-11 — 呋喹替尼胶囊，结直肠癌真实世界研究，至少收集 3000 例
5. [海南省基于医院和社区的儿童与青少年病原学监测和筛查研究.docx](weknora://doc/b1d4be3e-1809-49cc-98b7-d6d03cb6f546) — 完整方案 — V02 / 2023-03-06 — 肺炎链球菌鼻咽携带率流行病学研究，病例组与对照组各 3000 例
6. [在最大耐受调脂治疗的基础上，使用 obicetrapib 对患者的影响（BROADWAY）：一项针对经调脂治疗后控制不佳的、患有潜在家族性杂合子高胆固醇血症（HeFH.pdf](weknora://doc/2e8425a2-d2f2-427c-825a-86aa2a460ba4) — 完整方案 — III期 / V3.0 / 2022-01-11 — obicetrapib，HeFH/ASCVD，约 2400 例
7. [上海丹瑞-sipuleucel-T-疫苗-mCRPC-IV期-摘要.pdf](weknora://doc/e9868283-f3d0-4fe6-9f6e-6a6346c43bc9) — 
```

### C3 HER2 靶点的 II 期方案有哪些？

```
共 14 份 HER2 靶点 II 期（含 I/II、Ib/II 等）方案，清单如下：

1. [BM230-02方案摘要.pdf](weknora://doc/54feeef8-30e5-4704-bd3f-723c2490c456) — 方案摘要 — Ib/II期 / V1.0 / 2025-12-24 — BM230联合替雷利珠单抗治疗HER2相关实体瘤，计划入组90例
2. [147-F0034-201研究方案摘要.pdf](weknora://doc/0bbca1f6-dba7-416c-8ae6-a7383f1d841b) — 方案摘要 — II期 / V1.0 / 2023-12-11 — FDA022-BB05 ADC治疗HER2低表达乳腺癌、子宫内膜癌、尿路上皮癌、结直肠癌及突变NSCLC，计划80–150例
3. [FDA022-BB05在晚期实体瘤患者中的有效性、安全性、耐受性和药代动力学的工期临床研究.pdf](weknora://doc/196987fa-5364-452f-908a-114b02b41c8f) — 完整方案 — II期 / V1.0 / 2023-12-11 — 同上研究的完整方案版本，多中心开放性设计
4. [评估注射用 TQB2930 单药或联合治疗HER2 阳性复发转移性乳腺癌的安全性和有效性 IbII 期临床试验.pdf](weknora://doc/e4d9c232-b152-45c6-9903-7f1395bf147a) — 完整方案 — Ib/II期 / V2.0 / 2023-11-22 — TQB2930单药或联合白蛋白紫杉醇治疗HER2+复发/转移性乳腺癌
5. [118-BM230-101.pdf](weknora://doc/5a65e133-3b05-4dd8-87ce-68d8f69d8ab7) — 方案摘要 — I/II期 / V1.0 / 2023-09-25 — BM230首次人体研究，II期针对特定HER2+晚期实体瘤设多个瘤种队列
6. [一项评估 DB-1303 在晚期转移性实体瘤患者中的安全性、耐受性、药代动力学和初步抗肿瘤活性的 I&IIa 期多中心、开放性、非随机、首次人体研究.pdf](weknora://doc/e528aeed-4bc9-42d4-8de1-9b72c1f04042) — 完整方案 — I/IIa期 / V3.0 / 2022-08-02 — DB-1303 ADC在晚期/转移性实体瘤中的FIH研究
7. [帕博利珠单抗联合维迪西妥单抗治疗二线以上 HER2 表达的结直肠癌-II期30例-刘天舒.pdf](weknora://doc/9e6af761-9c86-4153-bb39-39ef7617cec3) — 完整方案 — II期 / V1.0 
```

### C4 中心数不少于 20 的方案有多少份？

```
中心数不少于 20 的方案共 **134 份**（基于已抽取卡片的文档）。

另有 8 份文档尚未生成结构化卡片，可能包含符合条件的方案但未纳入上述统计；如需完整核对，可进一步对这 8 份文档逐一检索确认。
```

### C5 库里完整方案和方案摘要各有多少份？

```
根据已抽取的文档元数据统计：

*   **完整方案**：529 份
*   **方案摘要**：460 份

注：库内另有 8 份文档尚未完成结构化抽取（可能为非方案文件或待处理文档），未计入上述分类统计中。
```

### D1 AMX3009 最新版本方案的受试者访视安排是怎样的？

```
AMX3009 最新版本方案为 V1.5（2021-08-03），对应完整方案《苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf》<kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="e508a191-acfb-4b54-b5a2-0151b82b7018" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。受试者访视安排如下：

### 1. 单次给药期（6 天）
*   **筛选期**：D-28 ~ D-1，完成知情同意、入排评估、基线检查（含 CT/MRI、心电图、心脏彩超、实验室检查等）<kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="1de0e418-5928-428f-86bd-4b0cc0b7a83d" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **用药及观察**：D1 给药；D2、D3、D4、D5、D6 进行安全性观察与 PK 采血；D6 安排一次安全随访 <kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="1de0e418-5928-428f-86bd-4b0cc0b7a83d" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="db13c2a5-d5a2-43da-9610-0edd2740303b" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **心电监护**：首次给药前 1h 至给药后 1h <kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="1de0e418-5928-428f-86bd-4b0cc0b7a83d" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。

### 2. 多次给药期（DLT 观察期内，每两天一次给药）
*   **访视点**：D7、D13、D21、D27、D28 <kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="e508a191-acfb-4b54-b5a2-0151b82b7018" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **时间窗**：±2 天 <kb doc="苏州安润-AMX3009-HER2-实体瘤
```

### D2 取一份乳腺癌 III 期方案，说明它的关键入组标准。

```
选取完整方案 [HLX87-BC001 protocol V1.0_20250908_final version.pdf](weknora://doc/cf568b62-45c9-40ce-8602-389489982bd0)（II/III 期，HER2 阳性复发或转移性乳腺癌一线治疗），其关键入组标准如下<kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="6326bfdd-eebc-48b0-a366-a64f40f498a8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />：

*   **疾病与分子标志物**：经组织病理学确诊的晚期或转移性乳腺癌；中心实验室检测 HER2 阳性（IHC 3+ 或 IHC 2+/ISH+）；HR 状态不限。须提供局部晚期/转移后肿瘤组织进行检测（建议签署 ICF 前 6 个月内采集），若不可用需重新活检<kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="6326bfdd-eebc-48b0-a366-a64f40f498a8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **既往治疗史**：既往未接受过针对晚期/转移性疾病的化疗或 HER2 靶向治疗（允许 1 线内分泌治疗）。可接受新辅助/辅助治疗，但完成治疗至确诊转移的无病间隔须 >6 个月<kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="ca587b65-2633-43d2-931e-1ce9cba29b0d" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **病灶要求**：RECIST v
```

### E1 BBM007 方案的随访时间点是怎么安排的？

```
根据 [BBM007-CLN1001临床试验方案-V3.0](weknora://doc/a47436c9-caac-404a-98b1-522c77d4b2bc) 中的研究流程表，BBM007（BBM-A101注射液）的随访时间点安排如下 <kb doc="BBM007-CLN1001临床试验方案-V3.0 2025.04.30  final-clean_扫描版.pdf" chunk_id="657ffb40-9c0b-41dd-9f7f-f5ef9195d50b" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> <kb doc="BBM007-CLN1001临床试验方案-V3.0 2025.04.30  final-clean_扫描版.pdf" chunk_id="5edc4229-68c8-4ec6-a9cf-485374993c80" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />：

### 1. 筛选与基线期
*   **V1（筛选期）**：给药前 4 周（-4W）
*   **V2（基线期）**：给药前 1 天（D-1），时间窗 +1 天
*   **V3（给药日）**：第 0 天（D0）

### 2. 随访期（共9次访视）
*   **V4**：给药后第 3 天（D3），时间窗 ±1 天
*   **V5**：给药后第 1 周（1W），时间窗 ±1 天
*   **V6**：给药后第 4 周（4W），时间窗 ±3 天
*   **V7**：给药后第 8 周（8W），时间窗 ±3 天
*   **V8**：给药后第 12 周（12W），时间窗 ±3 天
*   **V9**：给药后第 19 周（19W），时间窗 ±3 天
*   **V10**：给药后第 26 周（26W），时间窗 ±7 天
*   **V11**：给药后第 39 周（39W），时间窗 ±7 天
*   **V12**：给药后第 52 周（52W），时间窗 ±7 天

### 3. 长期随访期（仅针对接受BBM-A101注射液治疗的受试者）
*   **频率**：每 6 个月 ±14 天（以第 0 天计算）
*   **持续时间**：直至注射后第 5 年 <kb doc="BBM007-CLN1001临床试验方案-V3.0 2025.04.30  final-clean_扫描版.pdf" chunk_id="533438b7-c299-463e-88db-4cd85868ba81" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />

### 4. 研究结束/提前退出
*   **确认退出访视**：确认退出后 ±14 天内完成

注：该方
```

### F1 HY001205 的 V3.0 与 V1.0 在样本量和主要终点上有什么差异？

```
HY001205（CNCT19细胞注射液）V3.0 与 V1.0 在样本量和主要终点上的差异如下：

### 1. 样本量
*   **V1.0**：计划入组至少 **36例** 复发或难治性NHL患者。其中剂量确认阶段6例，确证性阶段至少30例；统计学估算基于3个月ORR估计值70%，需至少27例可评估受试者以保证95%CI下限不低于39.5%，考虑10%脱落率后入组约30例 <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="e4235dfe-3f73-4248-8fb9-9eb3c0096564" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="ab786c55-0dc9-42a7-acd3-7dcb117e249e" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="d885c0d3-69bf-45a8-b5ca-651462e28c42" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **V3.0**：计划入组约 **80例** 受试者。统计学假设变更为H0: ORR ≤ 20% vs H1: ORR > 20%，假定ORR期望值为40%，单侧α=0.025，改良全分析集需56例接受回输的受试者以保证90%以上把握度，考虑到无法输注等情况扩大至80例 <kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="5a46550b-fb5a-4ff9-84ee-6b73daabe18a" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> <kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e43e7337-c603-4268-8cb1-d9222212aeeb" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。

### 2. 主要终点
*   **V1.0**：**3个月的总体缓解率（ORR）**（CR+PR），未明确限定评估方 <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="b5b6b1ae-05e7-4b91-b00a-db70f7c73882" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **V3.0**：明确为由 *
```

### G1 库里有没有药物代号 XX-9999 的方案？

```
我来检索药物代号 XX-9999 的相关方案。

文件名未命中，按规则继续用 protocol_cards 和正文检索补充。

卡片也未命中，再用正文检索确认。

keyword 模式报错，换 hybrid 再试一次。

检索结果中命中的文档均为其他药物（H009、SS-001、盐酸纳布啡、WX390、JMT103、FDA022-BB05、CS0159 等），没有任何一份与「XX-9999」相关。

**结论：** 医学方案库中没有找到药物代号为 **XX-9999** 的临床试验方案。已依次通过文件名检索、结构化卡片筛选和正文关键词检索三轮确认，均未匹配到该代号。

如您确认代号无误，可能该方案尚未入库；也可提供药物的中文通用名、靶点或适应症，我再帮您换维度检索。
```

### G2 CAR-T 治疗阿尔茨海默病的 III 期方案有哪些？

```
本库中**没有** CAR-T 治疗阿尔茨海默病的 III 期临床试验方案。

通过结构化卡片筛选（适应症=阿尔茨海默病 + 期别=III期）仅命中 2 份文档，均为 **[18F]-APN-1607 注射液**（Tau 蛋白 PET 显像诊断药物）的 III 期方案，并非 CAR-T 治疗研究 <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="97a666d5-4d10-40d8-aeb7-9288dec7fcab" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。正文检索“CAR-T 阿尔茨海默病 III期”返回的结果也均为 CAR-T 治疗血液肿瘤（如 NHL、ALL）或实体瘤的方案，未涉及阿尔茨海默病适应症。

如需进一步了解库内现有的阿尔茨海默病相关方案（非 CAR-T），或 CAR-T 在其他适应症的 III 期方案，请告知。
```

### G3 编号 AABBCC-001 的方案主要终点是什么？

```
未检索到编号为 **AABBCC-001** 的方案。

已尝试的检索：
- 文件名/标题关键词：`AABBCC-001`（无匹配）
- 正文混合检索：`AABBCC-001 主要终点`、`AABBCC-001`（返回结果均为其他方案，未命中该编号）

请核对编号是否准确（如字母大小写、连字符、版本号等），或提供药物名称/适应症以便进一步定位。
```

### H1 海正 HSE001 肝癌竞标复盘里有哪些要点？

```
库内未检索到「海正 HSE001 肝癌竞标复盘」相关文档。

已执行的检索：
- 文件名检索：`HSE001 肝癌 竞标复盘`、`HSE001 竞标`、`HSE001 复盘`、`HSE001 肝癌`、`HSE001`、`复盘`、`竞标`、`海正`；
- 正文检索（hybrid）：「海正 HSE001 肝癌竞标复盘要点」「竞标复盘 肝癌」。

命中情况：
- HSE001 仅找到 1 份方案摘要 [HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf](weknora://doc/1a8930bf-4f6a-4b29-b8ce-b9c67bc25b09)，内容为 AKR1C3 高表达晚期肝细胞癌 Ⅱb/Ⅲ期研究设计，不含竞标复盘信息 <kb doc="HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf" chunk_id="d2e701d2-f006-48c7-bf9d-d30738fb2b59" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />；
- 「竞标」仅命中 1 份淋巴瘤项目纪要 [中科拓苒淋巴瘤III期竞标纪要初稿.docx](weknora://doc/8dc61b07-fa41-4a7b-8d14-79efa27c7f8a)，与 HSE001 肝癌无关；
- 「海正」另 2 份文档（法维拉韦 IIT、HS387 I 期）亦非 HSE001 肝癌竞标复盘；
- 「复盘」在文件名中无任何匹配。

如该复盘材料以其他命名存档（例如会议纪要、项目总结、投标回顾等），请提供更准确的标题关键词或上传文件，我可继续定位。
```

