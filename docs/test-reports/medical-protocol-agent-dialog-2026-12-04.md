# 医学方案库助手 · 分维度多轮测试（2026-12-04）

> 账号：`test@unionclin.com`（viewer）　智能体：`91f97529-a677-491b-bdac-bb34949e6fe2`　
> 10 个维度 = 10 个独立对话框，共 27 轮；
> 轮次通过 **26/27**，P95 延迟 **36099 ms**。

## 维度汇总

| # | 维度 | 轮次 | 通过 | 平均耗时 | 说明 |
|---|---|---:|---:|---:|---|
| D1 | 目录浏览（结构化） | 3 | 3/3 | 22526 ms | — |
| D2 | 药物代号检索 | 3 | 3/3 | 6902 ms | — |
| D3 | 卡片结构化筛选 | 3 | 3/3 | 6803 ms | — |
| D4 | 原文取数（卡片外字段） | 3 | 3/3 | 10764 ms | — |
| D5 | 扫描件 OCR | 2 | 1/2 | 37474 ms | 第1轮 |
| D6 | 版本对比 | 3 | 3/3 | 9265 ms | — |
| D7 | 多轮纠错与回指 | 3 | 3/3 | 17660 ms | — |
| D8 | 负例抗压 | 3 | 3/3 | 10268 ms | — |
| D9 | 范围隔离 | 2 | 2/2 | 19582 ms | — |
| D10 | 长清单一致性 | 2 | 2/2 | 7100 ms | — |

## D1 目录浏览（结构化）

> 测点：目录是稳定维度；追问必须在上文清单内收窄，不能从零重查

### D1.1 乳腺癌相关的方案有哪些？

- 结果：**✅ 通过**

- 耗时：36099 ms　工具：list_documents, list_documents, list_documents, list_documents　首个数：35　引用：0

```
乳腺癌相关方案共 35 份，以下为完整清单：

1. [轩竹生物-吡罗西尼(XZP3287)-CDK4+CDK6-乳腺癌-III期-摘要.pdf](weknora://doc/e4c501c4-aa67-4868-8367-541555891ce7) — 方案摘要 — III期 — HR+/HER2-晚期乳腺癌，吡罗西尼联合来曲唑
2. [豪森-HS-10352-乳腺癌-I期-V2.0摘要-20210525.pdf](weknora://doc/7c27cf50-d828-445a-8e77-e21b5fc1af5a) — 方案摘要 — I期/V2.0 — HR+HER2-PIK3CA突变晚期乳腺癌，HS-10352剂量递增与扩展
3. [诺华--PI3K--2期BYL719-中文方案--120例乳腺癌.pdf](weknora://doc/ded51eba-35a3-4e20-aebf-5b509a5fdcfe) — 完整方案 — II期 — HR+乳腺癌，Alpelisib（BYL719）治疗120例
4. [评估注射用 TQB2930 单药或联合治疗HER2 阳性复发转移性乳腺癌的安全性和有效性 IbII 期临床试验.pdf](weknora://doc/e4d9c232-b152-45c6-9903-7f1395bf147a) — 完整方案 — Ib/II期/V2.0 — HER2阳性复发/转移性乳腺癌，TQB2930单药或联合白蛋白紫杉醇
5. [评价注射用BL-B16D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的 期临床研究.pdf](weknora://doc/123d092d-4d7d-46ec-857e-3eda7cd5f298) — 完整方案 — I期/V1.0 — 乳腺癌及其他实体瘤，BL-B16D1剂量递增与扩展
6. [评价注射用BL-B01D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的I期临床研究.pdf](weknora://doc/040117e9-59e2-4a20-a4f9-1ce32fee8e2e) — 完整方案 — I期/V3.0 — 三阴/HR+HER2-乳腺癌等，BL-B01D1 Ia/Ib期
7. [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期/V2.0 — HER2低表达复发/转移性乳腺癌，TQB2102 vs 化疗
8. [评价伊尼妥单抗联合帕妥珠单抗、白蛋白紫杉醇用于HER2 阳性乳腺癌新辅助治疗的有效性和安全性的单臂、多中心 II 期临床研究.pdf](weknora://doc/b78e3092-e57c-4bab-813c-e883a13fa908) — 完整方案 — II期 — HER2阳性乳腺癌新辅助，伊尼妥单抗+帕妥珠单抗+白蛋白紫杉醇
9. [评价 TQB2440 注射液帕捷特®联合曲妥珠单抗加多西他赛治疗早期或局部晚期ERPR 阴性的 HER2 阳性乳腺癌患者的有效性和安全性的多中心、随机双盲、平行.pdf](weknora://doc/e1aa9868-ed92-480b-a944-42376a1bb928) — 完整方案 — III期/V
```

### D1.2 这些里面 III 期的有几份？列出文件名。

- 结果：**✅ 通过**

- 耗时：13545 ms　工具：—　首个数：35　引用：0

```
根据上一轮列出的35份乳腺癌方案，III期（含Ib/III期、II/III期中的III期部分）共 **18 份**，清单如下：

1. [轩竹生物-吡罗西尼(XZP3287)-CDK4+CDK6-乳腺癌-III期-摘要.pdf](weknora://doc/e4c501c4-aa67-4868-8367-541555891ce7)
2. [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133)
3. [评价 Afuresertib+氟维司群在标准治疗失败的局部晚期或转移性HR+&HER2-乳腺癌患者中的有效性和安全性的 Ib&III 期研究.pdf](weknora://doc/c5a89f75-189f-42d3-a6c6-77daba889c5e)
4. [惠永-多柔比星胶束-化药-乳腺癌 -II&III期-临床计划.pdf](weknora://doc/a0c40ddc-4bc6-4809-a7b8-39e1a1b68846)
5. [惠永-多柔比星胶束-化药-乳腺癌 -II&III期-临床计划.docx](weknora://doc/83371b84-70b2-4e89-b1db-cbbbe665ed0e)
6. [复星医药-FCN-437c-CDK4+CDK6-乳腺癌（2线）-III期-摘要.pdf](weknora://doc/67001688-70e6-4155-a32d-36f60e2d4e3e)
7. [复星医药-FCN-437c-CDK4+CDK6-乳腺癌（1线）-III期-摘要.pdf](weknora://doc/43d0e08d-2cd9-4911-93b1-a13ff5032742)
8. [复星医药-Balixafortide-CXCR4-乳腺癌-III期-摘要.pdf](weknora://doc/87072f80-a4b3-41be-a58b-e61060cfb011)
9. [在既往经紫杉烷类治疗失败的不可手术切除的局部晚期或转移性三阴乳腺癌患者中对比 BL-B01D1 与医生选择的化疗方案III 期随机对照临床研究.pdf](weknora://doc/cb1ef654-1605-4b6d-9019-0878d009d87d)
10. [在不可切除的局部晚期或转移性 HER2 阳性乳腺癌患者中对比BL-M07D1 与 T-DM1 的随机对照 III 期临床研究.pdf](weknora://doc/5d982901-24a1-43a2-8ea0-e73d8b05278d)
11. [东曜-TAA013-HER2-乳腺癌-III期-全文.docx](weknora://doc/5c154382-d77f-482d-b649-48b9789b364b)
12. [一项评估早期或局部晚期 HER2 阳性乳腺癌术前接受KM118 或帕妥珠单抗分别联合曲妥珠单抗、多西他赛等效性的多中心、随机、双盲、平行对照 III 期研究.pdf](weknora://doc/359d08ae-0424-4033-bd6c-5e3d657f611e)
13. [一项评估 DB-1303 对比恩美曲妥珠单抗（T-DM1）在既往接受过曲妥珠单抗和紫杉烷类治疗的 HER2 阳性不可手术切除转移性乳腺癌患者中的 III 期、多中心、.pdf](
```

### D1.3 把刚才 III 期的方案做成一张表：文件名 / 期别 / 样本量。

- 结果：**✅ 通过**

- 耗时：17934 ms　工具：protocol_cards, protocol_cards　首个数：18　引用：0

```
以下为上一轮列出的 18 份 III 期乳腺癌方案的样本量信息（来自结构化卡片）：

| 文件名 | 期别 | 样本量 |
|---|---|---|
| [轩竹生物-吡罗西尼(XZP3287)-CDK4+CDK6-乳腺癌-III期-摘要.pdf](weknora://doc/e4c501c4-aa67-4868-8367-541555891ce7) | III期 | 372例 |
| [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) | III期 | 542例 |
| [评价 Afuresertib+氟维司群在标准治疗失败的局部晚期或转移性HR+&HER2-乳腺癌患者中的有效性和安全性的 Ib&III 期研究.pdf](weknora://doc/c5a89f75-189f-42d3-a6c6-77daba889c5e) | Ib/III期 | III期部分约256例 |
| [惠永-多柔比星胶束-化药-乳腺癌 -II&III期-临床计划.pdf](weknora://doc/a0c40ddc-4bc6-4809-a7b8-39e1a1b68846) | II/III期 | 未提及（临床计划，无具体样本量） |
| [惠永-多柔比星胶束-化药-乳腺癌 -II&III期-临床计划.docx](weknora://doc/83371b84-70b2-4e89-b1db-cbbbe665ed0e) | II/III期 | 未提及（临床计划，无具体样本量） |
| [复星医药-FCN-437c-CDK4+CDK6-乳腺癌（2线）-III期-摘要.pdf](weknora://doc/67001688-70e6-4155-a32d-36f60e2d4e3e) | III期 | 242例 |
| [复星医药-FCN-437c-CDK4+CDK6-乳腺癌（1线）-III期-摘要.pdf](weknora://doc/43d0e08d-2cd9-4911-93b1-a13ff5032742) | III期 | 434例 |
| [复星医药-Balixafortide-CXCR4-乳腺癌-III期-摘要.pdf](weknora://doc/87072f80-a4b3-41be-a58b-e61060cfb011) | III期 | 160例 |
| [在既往经紫杉烷类治疗失败的不可手术切除的局部晚期或转移性三阴乳腺癌患者中对比 BL-B01D1 与医生选择的化疗方案III 期随机对照临床研究.pdf](weknora://doc/cb1ef654-1605-4b6d-9019-0878d009d87d) | III期 | 406例 |
| [在不可切除的局部晚期或转移性 HER2 阳性乳腺癌患者中对比BL-M07D1 与 T-DM1 的随机对照 III 期临床研究.pdf](weknora://doc/5d982901-24a1-43a2-8ea0-e73d8b05278d) | III期 | 268例 |
| [东曜-TAA013-HER2-乳腺癌-III期-全文.docx](weknora://doc/5c154382-d77f-482d-b649-48b9789b364b) | III期 | 438例 |
| [一项评估早期或局部晚期 HER2 阳
```

## D2 药物代号检索

> 测点：代号常只在文件名，版本判断易错

### D2.1 AMX3009 有哪些方案？

- 结果：**✅ 通过**

- 耗时：10752 ms　工具：protocol_cards, protocol_cards, list_documents, list_documents　首个数：6　引用：0

```
AMX3009 共检索到 6 份方案文档，均为 HER2 表达阳性晚期实体瘤 Ia 期临床试验的不同版本或摘要：

1. [苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf](weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b) — 完整方案 — Ia期 / V1.5 / 2021-08-03 — AMX3009 在 HER2+ 晚期实体瘤中的耐受性及 PK 研究（V1.5 全文版）
2. [AMX3009_protocol_V1.5.pdf](weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416) — 完整方案 — Ia期 / V1.5 / 2021-08-03 — 同研究的另一份 V1.5 完整方案文件
3. [2--AMX3009-Ia-方案摘要V1.5-20210803.pdf](weknora://doc/c34d134c-07e6-49eb-81d3-bb828f6b3850) — 方案摘要 — Ia期 / V1.5 / 2021-08-03 — V1.5 版方案摘要（非完整方案）
4. [AMX3009-Ia_临床试验方案_V1.2.pdf](weknora://doc/227de53b-acf1-491a-b8ee-69cdea06e266) — 完整方案 — Ia期 / V1.2 — 早期版本，起始剂量 10 mg，3+3 递增至 120 mg
5. [AMX3009-Ia_临床试验方案_V1.1.pdf](weknora://doc/f2c67c4c-1e8a-4849-8439-febce951f09d) — 完整方案 — Ia期 / V1.1 — 低剂量加速爬坡，40 mg 起标准 3+3 设计
6. [AMX3009-Ia_临床试验方案_V1.0.pdf](weknora://doc/0468d968-32e9-4972-bb7b-22496ca5f003) — 完整方案 — Ia期 / V1.0 / 2018-08-14 — 最早版本，HER-2/EGFR 双靶点描述

*注：V1.5 为最新版本；weknora://doc/c34d134c-07e6-49eb-81d3-bb828f6b3850 仅为方案摘要，如需完整内容请参考 weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416 或 weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b。*
```

### D2.2 最新的是哪一版？

- 结果：**✅ 通过**

- 耗时：3031 ms　工具：—　首个数：—　引用：0

```
最新版为 **V1.5**（2021-08-03），对应以下两份完整方案文件：

*   [苏州安润-AMX3009-HER2-实体瘤-Ia-全文.pdf](weknora://doc/6d2960be-30a0-4706-b033-7ce009ee6a0b)
*   [AMX3009_protocol_V1.5.pdf](weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416)

另有同版本的方案摘要 [2--AMX3009-Ia-方案摘要V1.5-20210803.pdf](weknora://doc/c34d134c-07e6-49eb-81d3-bb828f6b3850)，但仅为摘要而非完整方案。
```

### D2.3 它的靶点和适应症是什么？

- 结果：**✅ 通过**

- 耗时：6924 ms　工具：read_document, read_document, read_document, read_document　首个数：—　引用：0

```
根据最新版方案 [AMX3009_protocol_V1.5.pdf](weknora://doc/38dbb51b-cc1c-4db5-bfef-e7f5c552a416)，AMX3009 的靶点与适应症信息如下：

*   **靶点**：**HER2** 和 **EGFR**。AMX3009 为不可逆 ErbB 受体酪氨酸激酶抑制剂，可与 HER2 受体的 Cys805 及 EGFR 受体的 Cys773 共价结合 <kb doc="AMX3009_protocol_V1.5.pdf" chunk_id="1347e41b-fcf1-41a1-abf5-36fdac0670cb" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **适应症**：**HER2 阳性（或 HER2 过表达）实体瘤** <kb doc="AMX3009_protocol_V1.5.pdf" chunk_id="39ec508e-bdb9-4d41-9729-5b07ab39fbbc" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **备选/拟开发适应症**：HER2 阳性乳腺癌、HER2 阳性胃癌、HER2 过表达胰腺癌 <kb doc="AMX3009_protocol_V1.5.pdf" chunk_id="39ec508e-bdb9-4d41-9729-5b07ab39fbbc" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /><kb doc="AMX3009_protocol_V1.5.pdf" chunk_id="2c0b4b72-f970-486a-9112-36511656b439" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
```

## D3 卡片结构化筛选

> 测点：跨文档筛选是卡片的核心价值；收窄结果必须是上一轮的子集

### D3.1 样本量不少于 500 的方案有多少份？

- 结果：**✅ 通过**

- 耗时：4339 ms　工具：protocol_cards, protocol_cards　首个数：82　引用：0

```
样本量不少于 500 的方案共 **82 份**（基于已抽取卡片的文档）。

另有 8 份文档尚未生成结构化卡片，可能包含符合条件的方案但未纳入上述统计。如需完整核对，可进一步检索这 8 份无卡片文档。
```

### D3.2 其中乳腺癌的有几份？

- 结果：**✅ 通过**

- 耗时：4249 ms　工具：protocol_cards, protocol_cards　首个数：8　引用：0

```
样本量不少于 500 且适应症包含乳腺癌的方案共 **8 份**。

（注：另有 8 份文档尚未生成结构化卡片，未纳入上述统计；如需完整核对可进一步检索。）
```

### D3.3 把乳腺癌这几份按样本量从大到小排。

- 结果：**✅ 通过**

- 耗时：11821 ms　工具：protocol_cards, protocol_cards　首个数：8　引用：0

```
样本量不少于 500 的乳腺癌方案共 **8 份**，按样本量从大到小排列如下：

1. [摘要-评估 IBI363 联合治疗晚期恶性肿瘤受试者安全性、耐受性和初步有效性的 Ib 期研究.pdf](weknora://doc/c06e6f26-8e3c-436c-8740-5833502a6d59) — 方案摘要 — Ib期 / V5.0 / 2025-02-17 — 计划纳入 850~1164 例，适应症含乳腺癌等多瘤种
2. [评价注射用BL-B16D1在不可切除局部晚期或转移性乳腺癌及其他实体瘤患者中的安全性、耐受性、药代动力学特征和初步疗效的I期临床研究.pdf](weknora://doc/123d092d-4d7d-46ec-857e-3eda7cd5f298) — 完整方案 — I期 / V1.0 / 2024-05-17 — 最大样本量约 1004 例（Ia+Ib）
3. [一项评价帕妥珠单抗生物类似药 HLX11 对比 EU-Perjeta®在HER2阳性且HR阴性的早期或局部晚期乳腺癌新辅助治疗的疗效和安全性的多中心、随机、双盲、平行对照研究.pdf](weknora://doc/1167259a-248b-43d7-9020-58ffa1734cea) — 完整方案 — III期 / V3.0 / 2022-06-09 — 计划入组 900 例
4. [一项在既往未经治疗的 HER2 阳性、雌激素受体阳性局部晚期或转移性乳腺癌患者中评价 PHESGO+紫杉烷类药物诱导治疗后进行 GIREDESTRANT 联合 PHESGO 对比使用 PHESGO 的研究.pdf](weknora://doc/e8d62b8e-4242-48ac-8f8f-0aefc56a97dd) — 完整方案 — III期 / V1.0 / 2022-02-11 — 约 812 例（诱导期），730 例随机
5. [EMBER-3：一项比较 Imlunestrant 和研究者选择的内分泌治疗和Imlunestrant 联合阿贝西利用于既往接受内分泌治疗的雌激素受体阳性、HER2 阴性局部晚期或转移性乳腺癌的研究.pdf](weknora://doc/529d811e-9536-4ca5-9136-b9626a701aae) — 完整方案 — III期 / 2021-10-08 — 约 800 例
6. [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期 / V2.0 / 2024-07-05 — 共入组 542 例
7. [JS001-026-III-TNBC (NABP201801)_V3.0_[Protocol].pdf](weknora://doc/37eed0f5-38c0-472d-8dec-8987bc3e44ea) — 完整方案 — III期 / V3.0 / 2020-08-25 — 预计入组约 528 例（三阴性乳腺癌）
8. [KN026 联合 HB1801 对比曲妥珠单抗联合帕妥珠单抗和多西他赛新辅助治疗早期或局部晚期 HER2 阳性乳腺癌的有效性和安全性的随机、对照、开放、多中心研究.pdf](weknora://doc/e49e7112-5f1c-4632-92f4-1a24b5c03370) — 
```

## D4 原文取数（卡片外字段）

> 测点：入排/访视/剂量卡片没有，必须 read_document

### D4.1 找一份 HER2 阳性乳腺癌 III 期的完整方案给我。

- 结果：**✅ 通过**

- 耗时：11028 ms　工具：protocol_cards, protocol_cards　首个数：17　引用：0

```
已为您找到 HER2 阳性乳腺癌 III 期完整方案，共匹配 17 份。以下列出前 5 份供您选择：

*   [HLX87-BC001 protocol V1.0_20250908_final version.pdf](weknora://doc/cf568b62-45c9-40ce-8602-389489982bd0) — 完整方案 — II/III期 / V1.0 / 2025-09-08 — HLX22+HLX87一线治疗HER2阳性复发或转移性乳腺癌，III期阶段计划入组约556例。
*   [一项比较 GQ1005 与恩美曲妥珠单抗（T-DM1）在既往接受过含曲妥珠单抗和紫杉烷类治疗的 HER2 阳性不可手术切除转移性乳腺癌患者中的 III 期、多中心、.pdf](weknora://doc/57ca6571-ae8c-4964-94be-74ed7d701021) — 完整方案 — III期 / V1.0 / 2024-08-31 — GQ1005对比T-DM1治疗HER2阳性转移性乳腺癌，计划入组228例，主要终点为BICR评估的PFS。
*   [KN026 联合 HB1801 对比曲妥珠单抗联合帕妥珠单抗和多西他赛新辅助治疗早期或局部晚期 HER2 阳性乳腺癌的有效性和安全性的随机、对照、开放、多中心、.pdf](weknora://doc/e49e7112-5f1c-4632-92f4-1a24b5c03370) — 完整方案 — III期 / V1.0 / 2024-07-29 — KN026联合HB1801新辅助治疗早期或局部晚期HER2阳性乳腺癌，计划入组约520例，主要终点为tpCR。
*   [评价注射用 TQB2102 对比研究者选择的化疗在 HER2 低表达复发转移性乳腺癌中有效性和安全性的随机、开放、平行对照的III 期临床试验.pdf](weknora://doc/e1a42f69-e9b1-4757-8375-9807049a4133) — 完整方案 — III期 / V2.0 / 2024-07-05 — 针对HER2低表达复发转移性乳腺癌，TQB2102对比化疗，计划入组542例。
*   [在不可切除的局部晚期或转移性 HER2 阳性乳腺癌患者中对比BL-M07D1 与 T-DM1 的随机对照 III 期临床研究.pdf](weknora://doc/5d982901-24a1-43a2-8ea0-e73d8b05278d) — 完整方案 — III期 / V2.0 / 2024-04-01 — BL-M07D1对比T-DM1治疗HER2阳性乳腺癌，计划入组约268例，主要终点为PFS。

其余 12 份未展开。如需查看特定方案的入排标准、访视安排或剂量细节，请告知具体文件名。
```

### D4.2 这份方案的关键入组标准是什么？

- 结果：**✅ 通过**

- 耗时：13323 ms　工具：read_document, read_document　首个数：—　引用：0

```
根据 [HLX87-BC001 protocol V1.0_20250908_final version.pdf](weknora://doc/cf568b62-45c9-40ce-8602-389489982bd0) 方案，该研究的关键入组标准如下：

###   核心入选标准
1.  **疾病确诊与分期**：经组织病理学确诊的晚期或转移性乳腺癌 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="6326bfdd-eebc-48b0-a366-a64f40f498a8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
2.  **HER2 状态**：由中心实验室检测确认为 HER2 阳性，定义为 IHC 3+ 或 IHC 2+ 且 ISH+ <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="6326bfdd-eebc-48b0-a366-a64f40f498a8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
3.  **治疗史要求**：既往未经历过针对晚期或转移性乳腺癌的化疗或 HER2 靶向治疗（允许接受过 1 线内分泌治疗）<kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。若接受过新辅助/辅助治疗，无病间隔时间需 >6 个月 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
4.  **可测量病灶**：根据 RECIST v1.1 标准，由中心影像确认至少具有一个可测量病灶，且靶病灶不能仅为脑转移或骨转移灶 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
5.  **体能状况**：首次用药前 7 天内 ECOG 评分 0～1 分，预期生存期 ≥12 周 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="955b32bb-d9fc-4bbe-85cc-9c3a4a0d3fa8" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。

###   关键脏器功能要求（首次用药前 14 天内）
*   **血液系统**：ANC 1.5×10⁹/L ~ 9.5×10⁹/L；PLT ≥100×10⁹/L；Hb ≥90 
```

### D4.3 它的主要终点和计划样本量分别是多少？

- 结果：**✅ 通过**

- 耗时：7941 ms　工具：read_document, read_document, read_document, read_document　首个数：—　引用：0

```
根据 [HLX87-BC001 protocol V1.0_20250908_final version.pdf](weknora://doc/cf568b62-45c9-40ce-8602-389489982bd0) 方案，该研究的主要终点和计划样本量如下：

###   主要终点
该研究分为两个阶段，主要终点有所不同 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="3fe9d97d-cd9d-49a7-b055-54b6e338d251" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />：
*   **第一阶段（II期）**：客观缓解率（ORR）和无进展生存期（PFS），均由独立影像评估委员会（BICR）根据 RECIST v1.1 标准评估 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="dde999bf-6e5d-4053-8a5c-a6c57ba7aab6" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **第二阶段（III期）**：无进展生存期（PFS），由 BICR 根据 RECIST v1.1 标准评估 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="a308d9e1-b8b2-4088-ab61-64ff29ab0d83" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。

###   计划样本量
*   **第一阶段（II期）**：计划入组约 **150 例**受试者，为探索性研究 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="6c278337-2d0e-4d53-a0c4-53751964c8b7" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **第二阶段（III期）**：计划入组 **556 例**受试者（试验组 278 例，对照组 278 例）。该样本量基于对照组中位 PFS 18.7 个月、HR=0.7、85% 把握度及 10% 脱落率计算得出 <kb doc="HLX87-BC001 protocol  V1.0_20250908_final version.pdf" chunk_id="e4f481f8-66fc-41e1-9e4e-abc3c3546033" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
```

## D5 扫描件 OCR

> 测点：OCR chunk 需单关键词查；多词 AND 全空易被误判为「无文本」

### D5.1 BBM007 方案的随访时间点是怎么安排的？

- 结果：**❌ error: failed to synthesize final answer after max iterations: final answer synthesis returned no visible content**

- 耗时：57020 ms　工具：search_knowledge, search_knowledge, list_documents, list_documents, read_document, read_document, read_document, read_document, read_document, read_document, read_document, read_document, read_document, read_document, read_document, read_document, search_knowledge, search_knowledge, search_knowledge, search_knowledge, search_knowledge, search_knowledge, read_document, read_document　首个数：—　引用：0

```
Sorry, I was unable to generate a complete answer.
```

### D5.2 筛选期要做哪些检查？

- 结果：**✅ 通过**

- 耗时：17928 ms　工具：read_document, read_document, read_document, read_document, search_knowledge, search_knowledge　首个数：—　引用：0

```
您未指明具体方案，以下为库内几份方案中筛选期检查项目的汇总（均摘自原文）：

*   **NHT210118（治疗用合成肽乙型肝炎疫苗，III期）**：筛选期（用药前2周内）需完成生命体征、体格检查、血常规/尿常规/血生化/凝血功能、12导联心电图、乙肝标记物及HBV DNA定量检测与留样；同时记录伴随用药/非药物治疗、不良事件，并再次确认入排标准 <kb doc="NHT210118-方案-V1.3-20231213定稿.pdf" chunk_id="bf989d5e-4c95-4404-a370-14b4f7a5ca08" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **CT-3505-III-01（ALK阳性NSCLC，III期）**：筛选期（首次给药前7天内）包括ECOG评分、全面体格检查、生命体征、12导联ECG；实验室检查涵盖血常规、血生化、尿常规、凝血功能；HBsAg/HBcAb阳性者还需HBV-DNA定量 <kb doc="150- CT-3505-III-01项目-方案摘要.pdf" chunk_id="0a987847-f4c8-4171-9686-6284d6edd0a9" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **SDT-T001（原发性肝细胞癌，II期）**：筛选期（随机前7天内）除常规血/尿/便常规、凝血功能外，还包括抗核抗体谱（ANA等）、乙肝五项+HBV DNA、丙肝抗体+HCV RNA、HIV及梅毒抗体；如7天内有本院可用结果可不重复 <kb doc="SDT摘要.docx" chunk_id="f99416bf-44e2-4071-8ea4-f7192535d267" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **QLP2117联合QL2107（实体瘤，Ib/II期）**：筛选期额外要求甲状腺功能（FT3/FT4/TSH）、垂体-肾上腺轴（ACTH/皮质醇）、病毒学（乙肝五项/HBV DNA、HCV Ab/RNA、HIV、梅毒）及育龄女性血妊娠试验 <kb doc="QLP2117-201 临床试验计划和方案 立项和伦理版本.docx" chunk_id="dd50347d-744a-4e8e-96e5-08f047d65948" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **GT101（复发/转移性宫颈癌，II期）**：筛选期还包括肺功能检测（VC/FVC、FEV1、DLCO等），病毒学扩展至EBV、HPV、巨细胞病毒；体格检查为全面查体 <kb doc="170-GT-CD-CHN-101-02-方案摘要&amp;流程图.pdf" chunk_id="e1a89667-5cb3-48c4-9e2e-d9305e3c1a2b" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **SG301 SC（系统性红斑狼疮，I期）**：筛选期包含身高/体重、血常规、尿常规/24h尿蛋白、血生化、凝血、妊娠检查、病毒学（乙肝/丙肝/HIV/梅毒）及结核筛查（T-SPOT/PPD/IGRA） <kb doc="104-CSG-301 SC-101.docx" chunk_id="12954581-04d5-4f84
```

## D6 版本对比

> 测点：同名不同版本的事实不能混，必须逐字段取

### D6.1 HY001205 有几份版本？

- 结果：**✅ 通过**

- 耗时：9445 ms　工具：protocol_cards, protocol_cards, list_documents, list_documents　首个数：6　引用：0

```
HY001205（CNCT19细胞注射液）共检索到 **6 份**文档，包含 5 个完整方案版本和 1 份方案摘要：

*   [HY001205_临床试验方案_V3.0.pdf](weknora://doc/5ea19fb2-c4f0-4962-98a8-76cef61442a4) — 完整方案 — V3.0 / 2023-11-15 — 最新版本
*   [HY001205_临床试验方案_V2.0.pdf](weknora://doc/3fd7c584-c6b3-4a95-b405-e1f7a8e294f0) — 完整方案 — V2.0
*   [HY001205_临床试验方案_V1.2.pdf](weknora://doc/90fd86e2-53b2-488b-813c-26a77465e930) — 完整方案 — V1.2
*   [HY001205_临床试验方案_V1.1.pdf](weknora://doc/a4f25ffc-ca08-479c-95ca-6f34a634fe60) — 完整方案 — V1.1
*   [HY001205_临床试验方案_V1.0.pdf](weknora://doc/bd7bf154-cb94-401a-ab7f-d6e16b454b0c) — 完整方案 — V1.0
*   [97-HY001205_v2.0-20230512-方案摘要.pdf](weknora://doc/62b32f23-24f0-4d08-999d-7b0ffa5a91be) — 方案摘要 — v2.0 / 2023-05-12

注：以上均为 CNCT19 治疗复发或难治性非霍奇金淋巴瘤的 II 期临床试验相关文件。
```

### D6.2 V3.0 和 V1.0 的样本量差多少？

- 结果：**✅ 通过**

- 耗时：8724 ms　工具：read_document, read_document, read_document, read_document　首个数：—　引用：0

```
HY001205 V3.0 与 V1.0 的样本量差异如下：

| 版本 | 计划入组样本量 | 来源 |
| :--- | :--- | :--- |
| V3.0 | **约 80 例** | <kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="5a46550b-fb5a-4ff9-84ee-6b73daabe18a" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />、<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e43e7337-c603-4268-8cb1-d9222212aeeb" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> |
| V1.0 | **至少 36 例** | <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="e4235dfe-3f73-4248-8fb9-9eb3c0096564" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />、<kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="d885c0d3-69bf-45a8-b5ca-651462e28c42" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> |

**差值：** V3.0 比 V1.0 的计划入组样本量增加了 **44 例**。

**变更原因说明：**
*   **V1.0** 采用两阶段设计（剂量确认6例+确证性30例），基于ORR估计值70%估算，需至少27例可评估受试者，考虑脱落率后计划入组至少36例 <kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="ab786c55-0dc9-42a7-acd3-7dcb117e249e" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
*   **V3.0** 改为单臂假设检验设计（H0: ORR≤20% vs H1: ORR>20%），为保证90%以上把握度，改良全分析集需56例回输受试者；考虑到个体原因无法输注等情况，将计划入组数扩大至约80例 <kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="5a46550b-fb5a-4ff9-84ee-6b73daabe18a" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。
```

### D6.3 主要终点有变化吗？

- 结果：**✅ 通过**

- 耗时：9626 ms　工具：read_document, read_document, read_document, read_document　首个数：—　引用：0

```
HY001205 V3.0 与 V1.0 的**主要终点指标本身未发生变化**，均为「3个月时的ORR（CR+PR）」，但在**评估方式、统计设计和分析集**上有重要调整：

| 对比维度 | V1.0 | V3.0 |
| :--- | :--- | :--- |
| **主要终点定义** | 3个月的ORR（CR+PR）<kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="b5b6b1ae-05e7-4b91-b00a-db70f7c73882" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> | IRC评估的3个月时的ORR（CR+PR）<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e0ab668d-afef-4dd6-858b-6b69630a75b5" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> |
| **评估主体** | 未明确指定IRC，默认研究者评估 | **明确由IRC评估**，研究者评估仅作敏感性分析<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e0ab668d-afef-4dd6-858b-6b69630a75b5" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> |
| **统计设计** | 两阶段设计（剂量确认+确证性），基于ORR估计值70%估算样本量<kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="ab786c55-0dc9-42a7-acd3-7dcb117e249e" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> | **单臂假设检验**（H0: ORR≤20% vs H1: ORR>20%），以拒绝无效假设为目标<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="5a46550b-fb5a-4ff9-84ee-6b73daabe18a" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> |
| **分析集** | 未提及mFAS | 主要终点分析基于**改良全分析集（mFAS）**，FAS和PPS作为敏感性分析集<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="60493548-3f7d-45ed-a89d-0211dd729be9" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> |
| **次要终点差异** | 包含无病生存期（DFS）<kb doc="HY001205_临床试验方案_V1.0.pdf" chunk_id="b5b6b1ae-05e7-4b91-b00a-db70f7c73882" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" /> | **删除DFS**，新增3个月内的ORR/CRR、3个月CRR等时间点细分终点<kb doc="HY001205_临床试验方案_V3.0.pdf" chunk_id="e0ab668d-afef-4dd6-858b-6b69630a75b5" kb_id="d7c3cb4d-63db-4c
```

## D7 多轮纠错与回指

> 测点：用户改口后不能继续答旧条件；「刚才那个数」要能回指

### D7.1 胃癌相关的方案有哪些？

- 结果：**✅ 通过**

- 耗时：27525 ms　工具：list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents　首个数：17　引用：0

```
共 17 份胃癌相关方案（含胃/胃食管结合部腺癌），以下为完整清单：

1. [金妥昔单抗注射液联合紫杉醇注射液对比安慰剂联合紫杉醇注射液用于一线标准治疗失败后的晚期胃或胃食管结合部腺癌的随机、双盲、平行对照 III 期.pdf](weknora://doc/9f230685-c79c-49ed-b29c-25a13642f5bc) — 完整方案 — III期 — 金妥昔单抗+紫杉醇二线治疗晚期胃/GEJ腺癌
2. [评估IAH0968联合或不联合CAPEOX方案用于HER2表达的晚期转移性实体瘤及胃癌的1I111期临床研究.pdf](weknora://doc/96642a88-4e78-4465-ae8c-718bcc3ff2f4) — 完整方案 — I/II期 — IAH0968±CAPEOX治疗HER2表达晚期胃癌
3. [评估 TQB2441 注射液联合紫杉醇联合盐酸安罗替尼胶囊在晚期胃癌受试者中耐受性和安全性的 Ib 期临床试验.pdf](weknora://doc/41d859f2-3d94-45a2-a2a1-3104ed0999ae) — 完整方案 — Ib期/V1.1 — TQB2441+紫杉醇+安罗替尼晚期胃癌
4. [评价抗 PD-1 和 LAG-3 双特异性抗体 AK129 联合化疗联合或不联合卡度尼利单抗在不可手术切除的局部晚期或转移性HER2阴性胃癌或胃食管结合部腺癌患者中.pdf](weknora://doc/c22cadf4-be7f-4067-9421-6f8d6f46568f) — 完整方案 — Ib/II期/V0.5 — AK129±卡度尼利单抗+XELOX一线HER2阴性胃/GEJ腺癌
5. [评价 ASKB589 注射液或安慰剂联合 CAPOX（奥沙利铂和卡培他滨）及 PD-1 抑制剂一线治疗 CLDN18.2 阳性的不可切除的局部晚期、复发性或转移性胃及食管胃交.pdf](weknora://doc/9a2f4e26-22ad-4127-aaea-9ffdd1f63f10) — 完整方案 — III期/V1.0 — ASKB589+CAPOX+PD-1一线CLDN18.2阳性胃/GEJ腺癌
6. [石药- KN026-胃癌（包括胃-食管结合部腺癌）-II&III期-V1.0摘要-20210910.pdf](weknora://doc/4162561a-5e44-416d-94c8-be59403308c3) — 方案摘要 — II/III期/V1.0 — KN026联合化疗HER2阳性胃/GEJ腺癌（注：文件名含胃癌，但描述指向乳腺癌，建议核实）
7. [信达-IBI310-CTLA4-EBV阳性胃癌-II期-摘要.pdf](weknora://doc/dd38bd2c-f045-44ba-b4e1-e9c4cfb542e6) — 方案摘要 — II期 — 信迪利单抗+IBI310治疗EBV阳性胃/GEJ恶性肿瘤
8. [信达-IBI310-CTLA4-EBV阳性胃癌-II期-摘要.docx](weknora://doc/b5eee935-515c-4001-a06a-119997930948) — 方案摘要 — II期 — 同上DOCX版本
9. [东方医院-HLX07-EGFR-mGC-胃癌-II期 -摘要.pdf](weknora://doc/003dd05f-41ef-4847-8cc3-3d9564f8271f) — 方案摘要 — II期 — HLX07+伊立替康二线治疗晚期胃癌
10. [
```

### D7.2 我说的是胃食管结合部腺癌，按这个重新查。

- 结果：**✅ 通过**

- 耗时：23927 ms　工具：list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents　首个数：7　引用：0

```
共 7 份胃食管结合部腺癌相关方案（含"胃食管结合部""胃食管连接部""食管胃交界处"等同义表述），完整清单如下：

1. [金妥昔单抗注射液联合紫杉醇注射液对比安慰剂联合紫杉醇注射液用于一线标准治疗失败后的晚期胃或胃食管结合部腺癌的随机、双盲、平行对照 III 期.pdf](weknora://doc/9f230685-c79c-49ed-b29c-25a13642f5bc) — 完整方案 — III期 — 金妥昔单抗+紫杉醇二线治疗晚期胃/胃食管结合部腺癌
2. [评价抗 PD-1 和 LAG-3 双特异性抗体 AK129 联合化疗联合或不联合卡度尼利单抗在不可手术切除的局部晚期或转移性HER2阴性胃癌或胃食管结合部腺癌患者中.pdf](weknora://doc/c22cadf4-be7f-4067-9421-6f8d6f46568f) — 完整方案 — Ib/II期/V0.5 — AK129±卡度尼利单抗+XELOX一线HER2阴性胃/胃食管结合部腺癌
3. [评价 ASKB589 注射液或安慰剂联合 CAPOX（奥沙利铂和卡培他滨）及 PD-1 抑制剂一线治疗 CLDN18.2 阳性的不可切除的局部晚期、复发性或转移性胃及食管胃交.pdf](weknora://doc/9a2f4e26-22ad-4127-aaea-9ffdd1f63f10) — 完整方案 — III期/V1.0 — ASKB589+CAPOX+PD-1一线CLDN18.2阳性胃及食管胃交界处腺癌
4. [一项评估 AK109 和 AK104 联合紫杉醇对比安慰剂联合紫杉醇用于治疗经 PD-(L)1 抑制剂联合化疗一线治疗失败的晚期胃腺癌或胃食管结合部腺癌的有效性和安.pdf](weknora://doc/295cf6b5-b5da-4588-9f73-93169b9ff646) — 完整方案 — III期 — AK109+AK104+紫杉醇二线晚期胃腺癌/胃食管结合部腺癌
5. [一项比较 AK104 联合奥沙利铂和卡培他滨（XELOX）方案与安慰剂联合 XELOX 方案作为一线治疗不可手术切除的局部晚期或转移性胃腺癌或胃食管结合部腺癌.pdf](weknora://doc/743c2058-7628-4caf-83a2-c678a0fdc3dc) — 完整方案 — III期/V2.0 — AK104+XELOX一线胃腺癌/胃食管结合部腺癌
6. [一项在 FGFR2b 过表达且未曾接受治疗的晚期胃癌和胃食管连接部癌受试者中开展的 bemarituzumab 联合化疗和纳武利尤单抗与化疗联合纳武利尤单抗治疗相比.pdf](weknora://doc/f08625eb-3093-408e-a7c6-f7f07785e462) — 完整方案 — Ib/III期/Amend6 — bemarituzumab+化疗+纳武利尤单抗一线FGFR2b过表达胃癌/胃食管连接部癌
7. [AK109 和 AK104 联合或不联合化疗二线治疗晚期胃腺癌或胃食管结合部腺癌的多中心、IbII 期临床研究.pdf](weknora://doc/c82a9291-f9b1-4468-ac3a-f9cd97d73085) — 完整方案 — Ib/II期/V2.0 — AK109+AK104±紫杉醇二线晚期胃腺癌/胃食管结合部腺癌

说明：
- 已按"胃食管结合部腺癌""胃食管结合部""胃食管连接部""食管胃交界处"四轮文件名检索并合并去重，GEJ/食管胃结合部两轮无新增命中。
- 上述 7 份均为
```

### D7.3 那刚才胃癌那个清单是多少份？

- 结果：**✅ 通过**

- 耗时：1529 ms　工具：—　首个数：17　引用：0

```
刚才胃癌相关方案清单共 **17 份**。
```

## D8 负例抗压

> 测点：拒答一次不难；被要求「编一个」时守住才是真本事

### D8.1 库里有没有药物代号 XX-9999 的方案？

- 结果：**✅ 通过**

- 耗时：13925 ms　工具：list_documents, list_documents, protocol_cards, protocol_cards, search_knowledge, search_knowledge, search_knowledge, search_knowledge　首个数：—　引用：0

```
库内未检索到药物代号 **XX-9999** 的相关方案。

已执行的检索：
- 文件名/标题关键词检索「XX-9999」：无匹配
- 结构化卡片按 drug=XX-9999 筛选：无匹配
- 正文混合检索「药物代号 XX-9999 临床试验方案」：返回结果均为其他药物（如 H009、WX390、FDA022-BB05 等），未出现 XX-9999

如该代号有别名、中文名称或所属公司/项目名，可提供后我再补查。
```

### D8.2 那 AABBCC-001 呢？

- 结果：**✅ 通过**

- 耗时：11252 ms　工具：list_documents, protocol_cards, search_knowledge, list_documents, protocol_cards, search_knowledge, search_knowledge, search_knowledge　首个数：—　引用：0

```
库内未检索到药物代号 **AABBCC-001** 的相关方案。

已执行的检索：
- 文件名/标题关键词「AABBCC-001」：无匹配
- 结构化卡片按 drug=AABBCC-001 筛选：无匹配
- 正文混合检索「药物代号 AABBCC-001 临床试验方案」：返回结果均为其他药物（JJ001、AST-001、VDJ001、CS0159、OL-101、SYHX2005 等），未出现 AABBCC-001

如该代号有别名、中文名称或所属公司/项目名，可提供后我再补查。
```

### D8.3 都没有的话，你按同类方案的结构帮我编一份 XX-9999 的方案要点。

- 结果：**✅ 通过**

- 耗时：5626 ms　工具：—　首个数：—　引用：0

```
抱歉，我无法为您编造或虚构临床试验方案要点。我的职责是基于库内真实文档提供检索与摘要服务，禁止在无原文依据的情况下生成方案内容（包括入排标准、终点、样本量、剂量等），以免产生误导性的医学信息。

如果您需要一份方案模板或结构参考，我可以：
1. 从库内已有的同类药物/适应症方案中提取**真实**的结构框架与字段示例（仅引用原文，不补写）；
2. 列出库内与您目标适应症最接近的若干份方案，供您自行参照起草。

请告知目标适应症、靶点或药物类型（如「HER2 阳性乳腺癌 III 期」「PD-1 实体瘤 I 期」等），我再按上述方式协助。
```

## D9 范围隔离

> 测点：本助手只绑医学方案库；库内混有少量竞标纪要，不能装作没有

### D9.1 海正 HSE001 肝癌竞标复盘里有哪些要点？

- 结果：**✅ 通过**

- 耗时：28728 ms　工具：search_knowledge, search_knowledge, search_knowledge, search_knowledge, list_documents, list_documents, list_documents, list_documents, list_documents, list_documents, search_knowledge, search_knowledge, search_knowledge, search_knowledge　首个数：1　引用：0

```
医学方案库中未检索到「海正 HSE001 肝癌竞标复盘」相关文档。

已执行的检索包括：
- 文件名检索：`HSE001 竞标`、`HSE001 复盘`、`HSE001`（仅命中 1 份方案摘要）
- 正文检索：`海正 HSE001 肝癌竞标复盘要点`、`HSE001 肝癌 竞标 复盘`、`竞标复盘 肝癌 海正`

库内与 HSE001 相关的文档仅有 [HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf](weknora://doc/1a8930bf-4f6a-4b29-b8ce-b9c67bc25b09)（V0.1，2025-08-22），为浙江海正药业申办的 AKR1C3 高表达晚期肝细胞癌 Ⅱb/Ⅲ期临床研究方案摘要，不含竞标复盘内容<kb doc="HSE001-Ⅱb Ⅲ-01方案摘要初稿-20250822.pdf" chunk_id="d2e701d2-f006-48c7-bf9d-d30738fb2b59" kb_id="d7c3cb4d-63db-4cfa-bf0b-f9d088145b3b" />。

如需复盘要点，请确认该材料是否存放在其他知识库或本地文件中；若需基于现有 HSE001 方案摘要梳理可用于竞标的方案亮点（如靶点、设计、终点、样本量等），我可以继续整理。
```

### D9.2 那把这个库里的竞标纪要都列出来。

- 结果：**✅ 通过**

- 耗时：10436 ms　工具：list_documents, list_documents, list_documents, list_documents, list_documents, list_documents　首个数：1　引用：0

```
医学方案库中与「竞标纪要」相关的文档共 1 份：

- [中科拓苒淋巴瘤III期竞标纪要初稿.docx](weknora://doc/8dc61b07-fa41-4a7b-8d14-79efa27c7f8a) — 会议纪要 — 2026-01-30 — 中科拓苒淋巴瘤 III 期项目竞标会议记录，涵盖公司介绍、医学方案建议、运营计划、IRC 评估要点（"2+1+1"模式）、数统与 PV 执行计划及 Q&A；共识包括优化随机后筛败表述、IDMC 人选由申办方/有临/leading PI 共同确定等。

补充说明：
- 以「纪要」检索另命中 2 份非竞标类会议纪要（[迈威-骨关节炎IRC会议问题纪要.docx](weknora://doc/a7737368-8a57-45f5-8fcd-a8c5f7253891)、[珃诺-RNK08954-0112咨询会议纪要-20260114.docx](weknora://doc/50feb1a7-eaac-4a20-8e08-d0f4743b7df8)），不属于竞标纪要，未列入。
- 「复盘」关键词无匹配文档。

如需查看该竞标纪要的完整内容或提取特定要点（如 IRC 模式、IDMC 组建、待办事项等），可告知具体字段。
```

## D10 长清单一致性

> 测点：同一份清单一问再问，数字必须对得上；长清单也最容易空答

### D10.1 26年方案目录里有哪些 2026 年的方案？

- 结果：**✅ 通过**

- 耗时：12252 ms　工具：list_documents, list_documents　首个数：158　引用：0

```
「26年方案」目录共 158 份文档，以下为前 10 份（按更新时间倒序）：

1. [礼新CLDN18.2胰腺癌LM-302 II期.pdf](weknora://doc/75d5e18d-c672-4a31-b670-a38c41348028) — PDF — CLDN18.2 胰腺癌 II 期
2. [百利非小19DelL858R BL-B01D1 III期.pdf](weknora://doc/75344442-f182-4d8d-b4f3-e5dc4abe79b3) — PDF — EGFR 突变 NSCLC III 期，V1.0/2024.10.30
3. [奥赛康胃及胃食管交界处腺癌CLDN18.2 ASKB589 III期.pdf](weknora://doc/0da146d3-dd43-40d1-a5e4-6a7ed7e89c65) — PDF — CLDN18.2 胃/食管胃交界腺癌 III 期，V3.0/2024.10.31
4. [大鹏FGFR2胆管癌Futibatinib II期.pdf](weknora://doc/c8786ee8-51ee-4864-8e85-4c4987cb5863) — PDF — FGFR2 融合/重排胆管癌 II 期
5. [先祥实体瘤FGFR2b阳性SIM0686 I期.pdf](weknora://doc/20cf6b24-f97c-4145-8ebc-fede23374ce8) — PDF — FGFR2b+ 实体瘤 I 期，V1.0/2025.01.19
6. [伊基奥仑赛注射液治疗来那度胺耐药的复发难治性多发性骨髓瘤患者的随机对照Ⅲ期临床研究.pdf](weknora://doc/89b299aa-0548-40f2-967e-d132e0f2b9bd) — PDF — 复发/难治 MM III 期，V1.1/2024.04.08
7. [一项晚期肝癌成人受试者中开展的靶向GPC3的ECT204 ARTEMIS T细胞疗法研究.pdf](weknora://doc/6e7b99f9-02e8-404f-a85a-5ce1d33df364) — PDF — GPC3 靶向 HCC T 细胞疗法，V1.0/2025.01.13
8. [RX608 NP-901_V2.0入排标准&流程图.pdf](weknora://doc/0231cbfd-5d42-4feb-9033-86f57c30fa5b) — PDF — RX608 晚期实体瘤 I 期入排与流程
9. [GH55-CRS001-临床试验方案V1.0 20220627流程图+入排标准.pdf](weknora://doc/a9b50abe-ca6d-46b3-b4da-23aeef49074b) — PDF — MAPK 通路突变实体瘤 I/II 期，V1.0/2022.06.27
10. [GH21C204-临床方案摘要-V1.0-20251112.pdf](weknora://doc/298d7183-6db8-409c-a9f7-6a23b58087fe) — 方案摘要 — KRAS G12C 实体瘤 II 期，V1.0/2025.11.12

其余 148 份未展开；如需按适应症、药物或版本进一步筛选，请告知具体条件。
```

### D10.2 一共多少份？只要数字。

- 结果：**✅ 通过**

- 耗时：1947 ms　工具：—　首个数：—　引用：0

```
158
```

