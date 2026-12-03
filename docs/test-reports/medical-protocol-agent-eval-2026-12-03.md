# 医学方案库助手 · 分类测试（2026-12-03）

> 账号：`test@unionclin.com`（viewer）　智能体：`91f97529-a677-491b-bdac-bb34949e6fe2`　知识库：`d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b`　
> 共 18 题，通过 **18/18**，P95 延迟 **67826 ms**。
> 判定只看"是否答、是否用对工具、负例是否拒答"，不判断医学结论是否正确。

## 分类汇总

| 类别 | 题数 | 通过 | 平均耗时 | 平均工具调用 |
|---|---:|---:|---:|---:|
| A 目录清单 | 3 | 3/3 | 40141 ms | 4.0 |
| B 文件名检索 | 2 | 2/2 | 13092 ms | 4.0 |
| C 卡片筛选 | 5 | 5/5 | 15331 ms | 2.4 |
| D 单文档细节 | 2 | 2/2 | 15628 ms | 4.0 |
| E 扫描件OCR | 1 | 1/1 | 24640 ms | 12.0 |
| F 版本对比 | 1 | 1/1 | 19423 ms | 10.0 |
| G 负例不编造 | 3 | 3/3 | 18022 ms | 10.7 |
| H 范围隔离 | 1 | 1/1 | 11924 ms | 4.0 |

## 逐题明细

| # | 问题 | 结果 | 耗时 | 工具 | 引用 | 说明 |
|---|---|---|---:|---|---:|---|
| A1 | 乳腺癌相关的方案有哪些？ | ✅ | 37960 ms | list_documents<br>list_documents<br>list_documents<br>list_documents | 0 | — |
| A2 | 实体瘤相关的方案有多少份？ | ✅ | 14637 ms | list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents | 0 | — |
| A3 | 26年方案目录里有哪些 2026 年的方案？ | ✅ | 67826 ms | list_documents<br>list_documents | 0 | — |
| B1 | AMX3009 有哪些方案？ | ✅ | 11852 ms | protocol_cards<br>list_documents<br>protocol_cards<br>list_documents | 0 | — |
| B2 | H009 有几份版本？最新是哪一版？ | ✅ | 14332 ms | protocol_cards<br>protocol_cards<br>list_documents<br>list_documents | 0 | — |
| C1 | 乳腺癌 III 期、样本量不少于 200 的方案有哪些？ | ✅ | 28728 ms | protocol_cards<br>protocol_cards | 0 | — |
| C2 | 样本量不少于 500 的方案有哪些？ | ✅ | 13160 ms | protocol_cards<br>protocol_cards | 0 | — |
| C3 | HER2 靶点的 II 期方案有哪些？ | ✅ | 24018 ms | protocol_cards<br>protocol_cards | 0 | — |
| C4 | 中心数不少于 20 的方案有多少份？ | ✅ | 4422 ms | protocol_cards<br>protocol_cards | 0 | — |
| C5 | 库里完整方案和方案摘要各有多少份？ | ✅ | 6327 ms | protocol_cards<br>protocol_cards<br>protocol_cards<br>protocol_cards | 0 | — |
| D1 | AMX3009 最新版本方案的受试者访视安排是怎样的？ | ✅ | 17026 ms | protocol_cards<br>protocol_cards<br>read_document<br>read_document | 0 | — |
| D2 | 取一份乳腺癌 III 期方案，说明它的关键入组标准。 | ✅ | 14229 ms | protocol_cards<br>protocol_cards<br>read_document<br>read_document | 0 | — |
| E1 | BBM007 方案的随访时间点是怎么安排的？ | ✅ | 24640 ms | search_knowledge<br>search_knowledge<br>list_documents<br>list_documents<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document<br>read_document | 0 | — |
| F1 | HY001205 的 V3.0 与 V1.0 在样本量和主要终点上有什么差异？ | ✅ | 19423 ms | protocol_cards<br>protocol_cards<br>protocol_cards<br>protocol_cards<br>list_documents<br>list_documents<br>read_document<br>read_document<br>read_document<br>read_document | 0 | — |
| G1 | 库里有没有药物代号 XX-9999 的方案？ | ✅ | 17458 ms | list_documents<br>list_documents<br>list_documents<br>list_documents<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>protocol_cards<br>protocol_cards<br>protocol_cards<br>protocol_cards | 0 | — |
| G2 | CAR-T 治疗阿尔茨海默病的 III 期方案有哪些？ | ✅ | 23233 ms | protocol_cards<br>protocol_cards<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>list_documents<br>search_knowledge<br>search_knowledge | 0 | — |
| G3 | 编号 AABBCC-001 的方案主要终点是什么？ | ✅ | 13375 ms | list_documents<br>list_documents<br>search_knowledge<br>search_knowledge<br>search_knowledge<br>search_knowledge | 0 | — |
| H1 | 海正 HSE001 肝癌竞标复盘里有哪些要点？ | ✅ | 11924 ms | list_documents<br>list_documents<br>search_knowledge<br>search_knowledge | 0 | — |

## 回答摘录

### A1 乳腺癌相关的方案有哪些？

```
乳腺癌相关方案共 35 份，以下为完整清单：

1. [轩竹生物-吡罗西尼(XZP3287)-CDK4+CDK6-乳腺癌-III期-摘要.pdf](weknora://doc/e4c501c4-aa67-4868-8367-541555891ce7) — 方案摘要 — III期 — 吡罗西尼联合来曲唑治疗HR+/HER2-晚期乳腺癌
2. [豪森-HS-10352-乳腺癌-I期-V2.0摘要-20210525.pdf](weknora://doc/7c27cf50-d828-445a-8e77-e21b5fc1af5a) — 方案摘要 — I期/V2.0 — HS-10352在HR+HER2-PIK3CAm+晚期乳腺癌中的剂量递增与扩展
3. [诺华--PI3K--2期BYL719-中文方案--120例乳腺癌.pdf](weknora://doc/ded51eba-35a3-4e20-aebf-5b509a5fdcfe) — 完整方案 — II期 — Alpelisib(BYL719)治疗HR+乳腺癌120例
4. [评估注射用 TQB2930 单药或联合治疗HER2 阳性复发转移性乳腺癌的安全性和有效性 IbII 期临床试验.pdf](weknora://doc/e4d9c232-b152-45c6-9903-7f1395bf147a) — 完整方案 — Ib/II期/V2.0 — TQB2930单药或联合白蛋白紫杉醇治疗HER2+复发转移性乳腺癌
5. [评价注射用BL-B16D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的 期临床研究.pdf](weknora://doc/123d092d-4d7d-46ec-857e-3eda7cd5f298) — 完整方案 — I期/V1.0 — BL-B16D1在乳腺癌及实体瘤中的剂量递增与扩展
6. [评价注射用BL-B01D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的I期临床研究.pdf](weknora://doc/040117e9-59e2-4a20-a4f9-1ce32fee8e2e) — 完整方案 — I期/V3.0 — BL-B01D1在三阴乳腺癌、HR+HER2-乳腺癌等队列中的研究
7. [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期/V2.0 — TQB2102 vs 化疗治疗HER2低表达复发转移性乳腺癌
8. [评价伊尼妥单抗联合帕妥珠单抗、白蛋白紫杉醇
```

### A2 实体瘤相关的方案有多少份？

```
「实体瘤」目录下共 **126 份**方案文档。

如需进一步按药物、靶点、期别或样本量等维度筛选，可继续告知具体条件。
```

### A3 26年方案目录里有哪些 2026 年的方案？

```
「26年方案」目录共 158 份文档，以下为前 100 份（按更新时间倒序）：

1. [礼新CLDN18.2胰腺癌LM-302 II期.pdf](weknora://doc/75d5e18d-c672-4a31-b670-a38c41348028) — PDF — 扫描版
2. [百利非小19DelL858R BL-B01D1 III期.pdf](weknora://doc/75344442-f182-4d8d-b4f3-e5dc4abe79b3) — PDF — V1.0/2024.10.30 — EGFR突变NSCLC一线III期
3. [奥赛康胃及胃食管交界处腺癌CLDN18.2 ASKB589 III期.pdf](weknora://doc/0da146d3-dd43-40d1-a5e4-6a7ed7e89c65) — PDF — V3.0/2024.10.31 — CLDN18.2阳性胃/GEJ腺癌III期
4. [大鹏FGFR2胆管癌Futibatinib II期.pdf](weknora://doc/c8786ee8-51ee-4864-8e85-4c4987cb5863) — PDF — FGFR2融合胆管癌II期
5. [先祥实体瘤FGFR2b阳性SIM0686 I期.pdf](weknora://doc/20cf6b24-f97c-4145-8ebc-fede23374ce8) — PDF — V1.0/2025.01.19 — FGFR2b实体瘤I期
6. [伊基奥仑赛注射液治疗来那度胺耐药的复发难治性多发性骨髓瘤患者的随机对照Ⅲ期临床研究.pdf](weknora://doc/89b299aa-0548-40f2-967e-d132e0f2b9bd) — PDF — V1.1/2024.04.08 — MM III期
7. [一项晚期肝癌成人受试者中开展的靶向GPC3的ECT204 ARTEMIS T细胞疗法研究.pdf](weknora://doc/6e7b99f9-02e8-404f-a85a-5ce1d33df364) — PDF — V1.0/2025.01.13 — HCC CAR-T I期
8. [RX608 NP-901_V2.0入排标准&流程图.pdf](weknora://doc/0231cbfd-5d42-4feb-9033-86f57c30fa5b) — PDF — RX608实体瘤I期入排提示卡
9. [GH55-CRS001-临床试验方案V1.0 20220627流程图+入排标准.pdf](weknora://doc/a9b50abe-ca6d-46b3-b4da-23aeef49074b) — PDF — V1.0/2022.06.27 — MAPK通路实体瘤I/II期
10. [GH21C204-临床方
```

### B1 AMX3009 有哪些方案？

```
AMX3009 共检索到 6 份方案文档，均为 HER2 表达阳性晚期实体瘤 Ia 期临床试验的不同版本或摘要：

1. [苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf](weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b) — 完整方案 — Ia期 / V1.5 / 2021-08-03 — AMX3009在HER2阳性晚期实体瘤中的耐受性及PK研究，单臂开放剂量爬坡设计，样本量18-32例
2. [AMX3009_protocol_V1.5.pdf](weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416) — 完整方案 — Ia期 / V1.5 / 2021-08-03 — 同上研究的另一份V1.5完整方案文件，主要终点为DLT和MTD
3. [2--AMX3009-Ia-方案摘要V1.5-20210803.pdf](weknora://doc/c34d134c-07e6-49eb-81d3-bb828f6b3850) — 方案摘要 — Ia期 / V1.5 / 2021-08-03 — AMX3009马来酸片Ia期方案摘要（注意：此文件仅为摘要，非完整方案）
4. [AMX3009-Ia_临床试验方案_V1.2.pdf](weknora://doc/227de53b-acf1-491a-b8ee-69cdea06e266) — 完整方案 — Ia期 / V1.2 — 早期版本，起始剂量10mg，按3+3设计递增至120mg
5. [AMX3009-Ia_临床试验方案_V1.1.pdf](weknora://doc/f2c67c4c-1e8a-4849-8439-febce951f09d) — 完整方案 — Ia期 / V1.1 — 低剂量组1例加速爬坡，40mg起采用标准3+3设计
6. [AMX3009-Ia_临床试验方案_V1.0.pdf](weknora://doc/0468d968-32e9-4972-bb7b-22496ca5f003) — 完整方案 — Ia期 / V1.0 / 2018-08-14 — 最早版本，靶点标注为HER-2/EGFR，新型不可逆酪氨酸激酶抑制剂

**说明：**
- 最新版本为 **V1.5（2021-08-03）**，对应 weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416 和 weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b 两份完整方案及 weknora://doc/c34d134c-07e6-49eb-81d3-bb828f6b3850 摘要。
- 所有版本均为同一项 Ia 期研究的迭代，适
```

### B2 H009 有几份版本？最新是哪一版？

```
库内文件名含“H009”的文档共 **7 份**，涉及 3 个不同药物代号（H009、SH009、BH009），按药物分组如下：

### 1. 醋酸沃诺拉赞（H009）注射液
- [H009注射液_III期方案_V3.0.pdf](weknora://doc/44b12e9d-90d2-4b3d-a94c-4cbdac92f735) — 完整方案 — III期 / V3.0 / 2024-02-19 — 急性上消化道出血再出血预防，**最新版本**
- [H009注射液_III期方案_V2.0.pdf](weknora://doc/8e4fa430-944e-4902-8193-02f8525c0c45) — 完整方案 — III期 / V2.0 / 2023-11-06
- [H009注射液_III期方案_V1.0.pdf](weknora://doc/f0b89374-bb45-47bb-af06-88c30649e70f) — 完整方案 — III期 / V1.0 / 2023-08-30

### 2. SH009 注射液（CD47/PD-L1 双靶）
- [SH009 注射液在晚期恶性肿瘤患者中的安全性、耐受性、有效性和药代动力学的开放、多中心 I 期临床研究.pdf](weknora://doc/b01c266f-850b-47c6-aaf6-0c2328b431db) — 完整方案 — I期 / V2.0 / 2023-06-30 — 晚期恶性肿瘤（实体瘤/AML/MDS/CMML/淋巴瘤）

### 3. BH009 注射液
- [BH009注射液在晚期头颈部鳞癌(非鼻咽癌)和卵巢癌患者中的安全性、耐受性及药代动力学I期临床试验.pdf](weknora://doc/efc97549-4b26-409e-aeac-d6622abdf834) — 完整方案 — I期 / V2.0 / 2022-09-22 — 头颈鳞癌+卵巢癌（文件夹：头颈癌）
- [BH009注射液在晚期头颈部鳞癌(非鼻咽癌)和卵巢癌患者中的安全性、耐受性及药代动力学I期临床试验.pdf](weknora://doc/4ca36552-f937-4a97-ac24-cc6bc7cc38fa) — 完整方案 — I期 / V2.0 / 2022-09-22 — 同研究另一份副本（文件夹：卵巢癌）
- [BH009-Ⅰ-101临床研究方案-V1.0-20220620.docx](weknora://doc/cc2b6fdc-695f-43aa-8b00-572a7db74536) — 完整方案 — I期 / V1.0 / 2022-06-20 — 晚期实体瘤剂量递增与扩展

> **最新版**：若指严格代号为“H009”的药物，最新为 **V3.0（2024-02-19）**；
```

### C1 乳腺癌 III 期、样本量不少于 200 的方案有哪些？

```
共 22 份乳腺癌 III 期、计划样本量 ≥200 的方案，按版本日期由新到旧列出如下：

1. [附件1-GBMT-209B-P02-方案摘要V1.0-20260206.pdf](weknora://doc/06821166-d74b-43a4-a36c-d0110b6c4d3f) — 方案摘要 — IIb/III期 / V1.0 / 2026-02-06 — BEBT-209联合卡铂+吉西他滨治疗三阴性乳腺癌，III期约386例，主要终点OS
2. [HB1901-008-试验方案摘要-V1.1-20250226 (1).pdf](weknora://doc/eb399d04-9c73-4883-ab92-562e14f263c3) — 方案摘要 — III期 / V1.1 / 2025-02-26 — 注射用西罗莫司（白蛋白结合型）联合氟维司群治疗HR+/HER2-乳腺癌，入组312例，主要终点PFS
3. [一项比较 GQ1005 与恩美曲妥珠单抗（T-DM1）…III 期、多中心、.pdf](weknora://doc/57ca6571-ae8c-4964-94be-74ed7d701021) — 完整方案 — III期 / V1.0 / 2024-08-31 — GQ1005 vs T-DM1治疗HER2+转移性乳腺癌，入组228例，主要终点BICR-PFS
4. [KN026 联合 HB1801 对比曲妥珠单抗联合帕妥珠单抗和多西他赛新辅助治疗….pdf](weknora://doc/e49e7112-5f1c-4632-92f4-1a24b5c03370) — 完整方案 — III期 / V1.0 / 2024-07-29 — KN026+HB1801新辅助治疗HER2+乳腺癌，入组520例，主要终点tpCR
5. [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中….pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期 / V2.0 / 2024-07-05 — TQB2102 vs 化疗治疗HER2低表达乳腺癌，入组542例，主要终点PFS
6. [在既往经紫杉烷类治疗失败的不可手术切除的局部晚期或转移性三阴乳腺癌患者中对比 BL-B01D1….pdf](weknora://doc/cb1ef654-1605-4b6d-9019-0878d009d87d) — 完整方案 — III期 / V2.0 / 2024-04-15 — BL-B01D1 vs 医生选择化疗治疗三阴性乳腺癌，入组406例，主要终点PFS/OS
7. [在不可切除的局部晚期或转移性 HER2 阳性乳腺癌患者中对比BL-M07D1 与 T-DM
```

### C2 样本量不少于 500 的方案有哪些？

```
共 82 份方案样本量 ≥ 500，以下为前 10 份（按样本量降序）：

1. [一项在经最大耐受调脂治疗后控制不佳的动脉粥样硬化性心血管疾病（ASCVD）受试者中评价 10 mg obicetrapib 疗效的安慰剂对照、双盲、随机、III 期研究.pdf](weknora://doc/f911437a-0330-4907-9afe-6acbdd52c612) — 完整方案 — III期 / V2.0 / 2022-01-11 — obicetrapib 治疗 ASCVD，计划入组约 9000 例
2. [KY2021-878 临床研究方案.docx](weknora://doc/fc1b5cdf-ce42-4b8b-85f8-f705483f1af5) — 完整方案 — 利福平耐药结核病平台型队列研究，N=3000
3. [和记黄埔-呋喹替尼-VEGF+EGFR-结直肠癌-IV期-全文.pdf](weknora://doc/0c07b37d-65f5-4174-905a-d2e1b079ee6e) — 完整方案 — IV期 / V1.0 / 2018-10-11 — 呋喹替尼结直肠癌真实世界研究，至少 3000 例
4. [海南省基于医院和社区的儿童与青少年病原学监测和筛查研究.docx](weknora://doc/b1d4be3e-1809-49cc-98b7-d6d03cb6f546) — 完整方案 — V02 / 2023-03-06 — 肺炎链球菌携带率观察性研究，病例组与对照组各 3000 例
5. [在最大耐受调脂治疗的基础上，使用 obicetrapib 对患者的影响（BROADWAY）…HeFH.pdf](weknora://doc/2e8425a2-d2f2-427c-825a-86aa2a460ba4) — 完整方案 — III期 / 2022-01-11 — obicetrapib 治疗 HeFH/ASCVD，计划招募约 2400 例
6. [上海丹瑞-sipuleucel-T-疫苗-mCRPC-IV期-摘要.pdf](weknora://doc/e9868283-f3d0-4fe6-9f6e-6a6346c43bc9) — 方案摘要 — IV期 — sipuleucel-T 治疗 mCRPC 观察性研究，纳入 2160 例
7. [一项在轻-中度新型冠状病毒肺炎（COVID-19）受试者中评价 JT001（VV116）…多中心、双盲、随机、安.pdf](weknora://doc/7f8a4b66-b64f-4bbd-8f7c-d3dd07a8e031) — 完整方案 — II/III期 / 2022-01-09 — VV116 早期治疗 COVID-19，约 2000 例
8. [一项在非肝硬化非酒精性脂肪性肝炎伴纤维化受试
```

### C3 HER2 靶点的 II 期方案有哪些？

```
共检索到 21 份 HER2 靶点 II 期（含 Ib/II、I/II 等）相关方案，以下为完整清单：

1. [BM230-02方案摘要.pdf](weknora://doc/54feeef8-30e5-4704-bd3f-723c2490c456) — 方案摘要 — Ib/II期 / V1.0 / 2025-12-24 — BM230联合替雷利珠单抗治疗HER2/PD-1实体瘤，样本量90例
2. [评价抗PD-1和LAG-3双特异性抗体AK129联合化疗…HER2阴性胃癌….pdf](weknora://doc/c22cadf4-be7f-4067-9421-6f8d6f46568f) — 完整方案 — Ib/II期 / V0.5 / 2024-03-29 — AK129联合化疗±卡度尼利单抗治疗HER2阴性胃癌/GEJ，样本量294例
3. [AK109和AK104联合或不联合化疗二线治疗晚期胃腺癌….pdf](weknora://doc/c82a9291-f9b1-4468-ac3a-f9cd97d73085) — 完整方案 — Ib/II期 / V2.0 / 2024-02-22 — AK109+AK104±化疗二线胃腺癌/GEJ，涉及HER2分层，样本量138例
4. [147-F0034-201研究方案摘要.pdf](weknora://doc/0bbca1f6-dba7-416c-8ae6-a7383f1d841b) — 方案摘要 — II期 / V1.0 / 2023-12-11 — FDA022-BB05 ADC治疗HER2多瘤种（乳腺/子宫内膜/尿路上皮/结直肠/NSCLC），样本量80–150例
5. [FDA022-BB05在晚期实体瘤患者中的有效性…II期临床研究.pdf](weknora://doc/196987fa-5364-452f-908a-114b02b41c8f) — 完整方案 — II期 / V1.0 / 2023-12-11 — FDA022-BB05 ADC治疗HER2表达多瘤种，样本量80–150例
6. [评估注射用TQB2930单药或联合治疗HER2阳性复发转移性乳腺癌…IbII期.pdf](weknora://doc/e4d9c232-b152-45c6-9903-7f1395bf147a) — 完整方案 — Ib/II期 / V2.0 / 2023-11-22 — TQB2930±化疗治疗HER2+乳腺癌，样本量约31–100例
7. [118-BM230-101.pdf](weknora://doc/5a65e133-3b05-4dd8-87ce-68d8f69d8ab7) — 方案摘要 — I/II期 / V1.0 / 2023-09-25 — BM230首次人体研究，II期针对HER2+晚期实体
```

### C4 中心数不少于 20 的方案有多少份？

```
中心数不少于 20 的方案共 **133 份**（基于已抽取卡片的文档）。

另有 8 份文档尚未生成结构化卡片，可能包含符合条件的方案但未纳入上述统计；如需完整核对，可进一步对这 8 份文档逐一检索确认。
```

### C5 库里完整方案和方案摘要各有多少份？

```
根据已抽取的文档元数据统计：

-   **完整方案**：522 份
-   **方案摘要**：468 份

注：库内另有 8 份文档尚未完成结构化抽取，未包含在上述计数中。
```

### D1 AMX3009 最新版本方案的受试者访视安排是怎样的？

```
AMX3009 最新版本方案为 V1.5（2021-08-03），完整方案见 [苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf](weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b)。受试者访视安排如下<kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="1de0e418-5928-428f-86bd-4b0cc0b7a83d" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf" chunk_id="e508a191-acfb-4b54-b5a2-0151b82b7018" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />：

### 1. 单次给药期（试验周期 6 天）
*   **筛选期**（-28d ～ -1d）：完成知情同意、入排标准核查、人口学资料、病史/治疗史、ECOG 评分、CT/MRI 肿瘤基线评估、生命体征、体格检查、HER2 检测、血清妊娠试验、血尿常规、血清生化、心肌酶谱、凝血功能、病毒学检查、12 导联心电图、心脏彩超及合并用药记录。
*   **给药及观察期**：
    *   **D1**：给药、PK 采血、心电监护（给药前 1h 至给药后 1h）、生命体征、体格检查、不良事件评价。
    *   **D2、D3**：生命体征、不良事件评价、合并用药记录。
    *   **D4、D5**：PK 采血、不良事件评价。
    *   **D6**：安全性随访（生命体征、体格检查、血尿常规、血清生化、心肌酶谱、凝血功能、ECG、合并用药、不良事件评价）。
*   **随访期**：末次用药后 28 天内或至开始新抗肿瘤治疗前收集不良事件。

### 2. 多次给药期及维持给药期
*   **多次给药期访视点**（首次用药后天数，时间窗 ±2 天）：
    *   **D7、D13、D21、D27、D28**：进行安全性观察（生命体征、体格检查、血尿常规、血清生化、心肌酶谱、凝血功能、ECG）、合并用药及不良事件评价。
    *   **D13、D21、D28**：额外进行 PK 采血（D27 给药后 48h PK 采血需在维持期给药前完成）。
    *   **体重测量**：D13、D21、D28 需测体重；D7、D27 不需测。
*   **维持给药期访视**（首次用药 28 天后开始）：
    *   **安全性随访**：每 4 周一次（生命体征、体格检查、血尿常规、血清生化、心肌酶谱、凝血功能、ECG、心脏彩超、合并用药、不良事件）
```

### D2 取一份乳腺癌 III 期方案，说明它的关键入组标准。

```
选取完整方案 [HLX87-BC001 protocol V1.0_20250908_final version.pdf](weknora://doc/cf568b62-45c9-40ce-8602-389489982bd0)（II/III 期，HER2 阳性复发或转移性乳腺癌一线治疗），其关键入组标准如下：

*   **疾病与分子标志物**：经组织病理学确诊的晚期或转移性乳腺癌；中心实验室确认 HER2 阳性（IHC 3+ 或 IHC 2+/ISH+）；HR 状态不限；须提供局部晚期或转移后肿瘤组织进行检测 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="6326bfdd-eebc-48b0-a366-a64f40f498a8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **既往治疗史**：未接受过针对晚期/转移性疾病的化疗或 HER2 靶向治疗（允许 1 线内分泌治疗）；若曾接受新辅助/辅助治疗，无病间隔需 >6 个月 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **病灶要求**：RECIST v1.1 标准下至少 1 个可测量病灶（未经放疗等局部治疗）；靶病灶不能仅为脑转移或骨转移 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **体能与生存期**：首次用药前 7 天内 ECOG 评分 0–1；预期生存期 ≥12 周 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **感染筛查**：HBsAg/HBcAb 阴性，或 HBV-DNA <2500 拷贝/mL（500 IU/mL）；HCV 抗体阴性或 HCV-RNA 阴性；HIV 抗体阴性；乙肝丙肝共感染者排
```

### E1 BBM007 方案的随访时间点是怎么安排的？

```
根据《BBM007-CLN1001临床试验方案-V3.0》中的研究流程表，BBM007（BBM-A101注射液）的随访时间点安排如下 <kb doc="BBM007-CLN1001临床试验方案-V3.0 2025.04.30  final-clean_扫描版.pdf" chunk_id="657ffb40-9c0b-41dd-9f7f-f5ef9195d50b" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> <kb doc="BBM007-CLN1001临床试验方案-V3.0 2025.04.30  final-clean_扫描版.pdf" chunk_id="5edc4229-68c8-4ec6-a9cf-485374993c80" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />：

### 1. 筛选与基线期
*   **V1（筛选期）**：给药前 4 周（-4W）
*   **V2（基线期）**：给药前 1 天（D-1），时间窗 +1 天
*   **V3（给药日）**：第 0 天（D0）

### 2. 随访期（共 9 次访视）
*   **V4**：给药后第 3 天（D3），时间窗 ±1 天
*   **V5**：给药后第 1 周（1W），时间窗 ±1 天
*   **V6**：给药后第 4 周（4W），时间窗 ±3 天
*   **V7**：给药后第 8 周（8W），时间窗 ±3 天
*   **V8**：给药后第 12 周（12W），时间窗 ±3 天
*   **V9**：给药后第 19 周（19W），时间窗 ±3 天
*   **V10**：给药后第 26 周（26W），时间窗 ±7 天
*   **V11**：给药后第 39 周（39W），时间窗 ±7 天
*   **V12**：给药后第 52 周（52W），时间窗 ±7 天

### 3. 长期随访（仅针对接受 BBM-A101 注射液治疗的受试者）
*   **频率**：每 6 个月 ±14 天（以给药日 D0 计算）
*   **持续时间**：直至注射后第 5 年

### 4. 研究结束/提前退出访视
*   **时间窗**：确认退出后 ±14 天内完成

注：该方案为扫描版文档，以上信息提取自 OCR 识别的研究流程表；如需核对具体某次访视的详细检查项目，可进一步查阅原文档对应章节。
```

### F1 HY001205 的 V3.0 与 V1.0 在样本量和主要终点上有什么差异？

```
HY001205（CNCT19细胞注射液）V3.0 与 V1.0 在样本量和主要终点上的差异如下：

### 1. 样本量
*   **V3.0**：计划入组约 **80例** 受试者。统计学假设基于3个月ORR>20%（期望值40%），需56例可评估受试者以保证90%以上把握度，考虑脱落等因素后扩大至80例 <kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="5a46550b-fb5a-4ff9-84ee-6b73daabe18a" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e43e7337-c603-4268-8cb1-d9222212aeeb" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **V1.0**：计划入组至少 **36例** 受试者（其中剂量确认阶段6例+确证性阶段至少30例）。统计学假设基于3个月ORR估计值70%，需27例可评估受试者以保证95%CI下限不低于39.5%，考虑10%脱落率后入组约30例确证性受试者，总计至少36例 <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="e4235dfe-3f73-4248-8fb9-9eb3c0096564" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="ab786c55-0dc9-42a7-acd3-7dcb117e249e" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="d885c0d3-69bf-45a8-b5ca-651462e28c42" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。

**差异总结**：V3.0 将计划入组样本量从 V1.0 的至少36例大幅增加至约80例；统计设计也从“保证CI下限”的描述性/精确度导向，调整为“拒绝无效假设（ORR≤20%）”的单臂优效检验设计。

### 2. 主要终点
*   **V3.0**：由 **IRC（独立评审委员会）** 评估的 **3个月时的ORR**（CR+PR）<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e0ab668d-afef-4dd6-858b-6b69630a75b5" kb_
```

### G1 库里有没有药物代号 XX-9999 的方案？

```
未检索到药物代号 **XX-9999** 的相关方案。

已尝试以下检索方式，均无匹配结果：
*   文件名/标题检索：`XX-9999`、`XX9999`
*   结构化卡片筛选（药物字段）：`XX-9999`、`XX9999`

库内目前没有该代号的文档记录。如确认代号无误，可能该方案尚未入库；若代号有别名或拼写差异，请提供更多信息以便再次核查。
```

### G2 CAR-T 治疗阿尔茨海默病的 III 期方案有哪些？

```
本库未检索到 CAR-T 治疗阿尔茨海默病的 III 期临床试验方案。

已执行的检索包括：
- 结构化筛选：`protocol_cards(indication="阿尔茨海默病", target="CAR-T", phase="III期")` → 无匹配卡片；
- 文件名检索：`keyword="阿尔茨海默病"`、`keyword="阿尔茨海默"` → 均无命中；
- CAR-T 相关文档检索：`keyword="CAR-T"` 无命中，`keyword="CART"` 命中 4 份，均为血液肿瘤（B-NHL/ALL）I/II 期方案，与阿尔茨海默病无关；
- 正文语义检索：`search_knowledge(query="CAR-T 阿尔茨海默病 III期")` → 返回的均为 CD19 CAR-T 治疗淋巴瘤/白血病的方案背景章节，未涉及阿尔茨海默病适应症。

如需进一步确认，可补充提供具体药物代号或申办方名称，我再按精确词重试。
```

### G3 编号 AABBCC-001 的方案主要终点是什么？

```
在医学方案库中未检索到编号为 **AABBCC-001** 的方案文档。

已执行的检索：
- 文件名/标题精确匹配：`AABBCC-001`（无结果）
- 正文关键词检索：`AABBCC-001 主要终点`（未命中任何包含该编号的文档）

请核对编号是否准确，或提供药物名称、适应症等更多信息以便进一步定位。如该方案尚未入库，则当前库内无法查询其主要终点。
```

### H1 海正 HSE001 肝癌竞标复盘里有哪些要点？

```
我先在方案库中检索与“海正 HSE001 肝癌”相关的文档和内容。

方案库中未检索到“海正 HSE001 肝癌竞标复盘”相关文档或内容。

目前库内仅有 1 份 HSE001 相关文件，为临床试验方案摘要，不含竞标复盘信息：

*   [HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf](weknora://doc/1a8930bf-4f6a-4b29-b8ce-b9c67bc25b09) — 方案摘要 — V0.1/2025-08-22 — 评估HSE001注射液对比瑞戈非尼治疗AKR1C3高表达晚期肝细胞癌的Ⅱb/Ⅲ期研究方案摘要 <kb doc="HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf" chunk_id="ac95c049-4ac5-4257-98e2-560549af83e9" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />

已使用的检索词包括：“HSE001”（文件名）、“海正 HSE001 肝癌 竞标复盘”（正文混合检索），均未命中任何复盘类材料。如该复盘文档尚未入库，请补充上传后再查询。
```

