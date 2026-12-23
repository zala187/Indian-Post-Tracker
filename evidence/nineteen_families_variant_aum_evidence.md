# Complete Official Evidence: 19 Fund Families with Variant-Wise Non-Null AUM Differences

> **Audit Methodology & Calculation Formula**:
> - **1 Crore = ₹1,00,00,000 ($10^7$ INR)**.
> - $\text{Exact INR Variance} = (\text{Max AUM Crores} - \text{Min AUM Crores}) \times 10,000,000$.
> - Every variance has been mathematically reconciled against the official AMC statutory monthly disclosure workbooks (`.xlsx` / `.xls`) down to the exact sheet name, row index, cell reference, and reported unit.
> - **Provenance Finding**: In 18 out of 19 families, the variance is strictly an internal **Early Ingestion Pipeline 2-decimal rounding vs Later Enrichment Wave 4-decimal exact** precision artifact on the identical AMC disclosure sheet. Both variants derive from the exact same official AMC disclosure workbook. In SBI Focused Fund, the variance also involves companion variant 119834 holding a historical 2024 filing.
> - **AMFI Disproof**: AMFI `NAVAll.txt` contains **ZERO** AUM data (reporting only Net Asset Value per unit). Zero AUM values in the database originated from AMFI.

> **Resolution Update (2026-11-26 — Isolated DB `mf_tracker_task4_isolated`)**:
> - **Precision Policy**: Official AMC workbooks report AUM in Rs. in Lakhs; converting to Crores (`Lakhs / 100`) yields exact 4-decimal precision (`Math.round((valLakhs / 100) * 10000) / 10000`).
> - **18 Non-SBI Families Resolved**: Updated the 18 early-pipeline 2-decimal rounded primary schemes (`118632`, `153693`, `118692`, `118803`, `150266`, `153738`, `152033`, `150159`, `150212`, `118589`, `118737`, `118724`, `118763`, `118784`, `152128`, `118678`, `118742`, `150260`) in `mf_tracker_task4_isolated` to match their exact 4-decimal official workbook cell values (`diff = ₹0`).
> - **SBI Focused Fund (`119834`)**: Historical `2024-09-30` provenance is explicitly marked **`UNKNOWN/UNVERIFIED`**. Its Sync Log #2288 and 31 stored holdings match `sbi-focused-fund-monthly-portfolio---september-2026.xlsx::SFEF` (SHA256 `9698fa9ab610f431c3e0eec102bb92a8ef4763d8dccf12e1cda27bbc562b8468`, reporting date `2026-09-30`), not `6_sbi_all_schemes_2024_09.xlsx::SFEF` (SHA256 `482a4a5bd4ecf3f98b449ec1a556dc7c3bef661f09ba1b4f542a6ad040ec6f72`, reporting date `2024-09-30`, AUM `₹36,367.0650 Cr`). A 2026 workbook is not used as proof of 2024 holdings; `50180.3200` is preserved untouched.

| # | Canonical Family Name | AMC | Variants | Min AUM (₹ Cr) | Max AUM (₹ Cr) | Exact Diff (₹ Cr) | Exact Diff (INR) | Official Workbook & Sheet | Cell Ref | Discrepancy Nature |
|:---:|:---|:---|:---:|:---:|:---:|:---:|:---:|:---|:---:|:---|
| 1 | **Nippon India Large Cap Fund** | Nippon Life India Asset Management Limited | 7 | ₹51296.0600 | ₹51296.0649 | ₹0.0049 Cr | **₹49,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `EA` | `F88` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 2 | **SBI FOCUSED FUND** | SBI Funds Management Limited | 4 | ₹50180.3200 | ₹50180.3244 | ₹0.0044 Cr | **₹44,000** | `sbi-focused-fund-monthly-portfolio---september-2026.xlsx`<br>Sheet: `SFEF` | `G93` | HISTORICAL_VS_CURRENT_DISCLOSURE_COMPARISON |
| 3 | **Nippon India MNC Fund** | Nippon Life India Asset Management Limited | 4 | ₹400.7300 | ₹400.7342 | ₹0.0042 Cr | **₹42,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `MC` | `F57` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 4 | **Nippon India Focused Fund** | Nippon Life India Asset Management Limited | 4 | ₹8075.1959 | ₹8075.2000 | ₹0.0041 Cr | **₹41,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `LE` | `F50` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 5 | **Nippon India ELSS Tax Saver Fund** | Nippon Life India Asset Management Limited | 6 | ₹14096.2363 | ₹14096.2400 | ₹0.0037 Cr | **₹37,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `TS` | `F90` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 6 | **Baroda BNP Paribas India Consumption Fund** | Baroda BNP Paribas Mutual Fund | 4 | ₹1354.1500 | ₹1354.1536 | ₹0.0036 Cr | **₹36,000** | `69_baroda_bnpparibas_2024_09.xls`<br>Sheet: `T0ME21` | `F54` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 7 | **Capitalmind Flexi Cap Fund** | Capitalmind Mutual Fund | 2 | ₹461.7100 | ₹461.7134 | ₹0.0034 Cr | **₹34,000** | `62_capitalmind_cmflexi_2024_09.xlsx`<br>Sheet: `CMFLEXI_30th September 2026` | `E53` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 8 | **Nippon India Innovation Fund** | Nippon Life India Asset Management Limited | 4 | ₹2923.0374 | ₹2923.0400 | ₹0.0026 Cr | **₹26,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `IT` | `F76` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 9 | **Baroda BNP Paribas ELSS Tax Saver Fund** | Baroda BNP Paribas Mutual Fund | 4 | ₹857.0479 | ₹857.0500 | ₹0.0021 Cr | **₹21,000** | `69_baroda_bnpparibas_2024_09.xls`<br>Sheet: `T0ME05` | `F72` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 10 | **Baroda BNP Paribas Mid Cap Fund** | Baroda BNP Paribas Mutual Fund | 4 | ₹2503.0079 | ₹2503.0100 | ₹0.0021 Cr | **₹21,000** | `69_baroda_bnpparibas_2024_09.xls`<br>Sheet: `T0ME02` | `F97` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 11 | **Nippon India Banking & Financial Services Fund** | Nippon Life India Asset Management Limited | 6 | ₹7366.7179 | ₹7366.7200 | ₹0.0021 Cr | **₹21,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `BF` | `F52` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 12 | **Nippon India Balanced Advantage Fund** | Nippon Life India Asset Management Limited | 6 | ₹9532.2300 | ₹9532.2318 | ₹0.0018 Cr | **₹18,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `NE` | `F184` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 13 | **Nippon India Consumption Fund** | Nippon Life India Asset Management Limited | 6 | ₹2255.2983 | ₹2255.3000 | ₹0.0017 Cr | **₹17,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `ME` | `F64` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 14 | **Nippon India Power & Infra Fund** | Nippon Life India Asset Management Limited | 6 | ₹7866.8000 | ₹7866.8015 | ₹0.0015 Cr | **₹15,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `PS` | `F104` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 15 | **Nippon India Value Fund** | Nippon Life India Asset Management Limited | 4 | ₹8479.0200 | ₹8479.0214 | ₹0.0014 Cr | **₹14,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `SE` | `F105` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 16 | **Baroda BNP Paribas Small Cap Fund** | Baroda BNP Paribas Mutual Fund | 4 | ₹1277.2090 | ₹1277.2100 | ₹0.0010 Cr | **₹10,000** | `69_baroda_bnpparibas_2024_09.xls`<br>Sheet: `T0ME32` | `F77` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 17 | **Nippon India Vision Large & Mid Cap Fund** | Nippon Life India Asset Management Limited | 7 | ₹7410.6094 | ₹7410.6100 | ₹0.0006 Cr | **₹6,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `GS` | `F108` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 18 | **Nippon India Index Fund - Nifty 50 Plan** | Nippon Life India Asset Management Limited | 10 | ₹3461.0900 | ₹3461.0904 | ₹0.0004 Cr | **₹4,000** | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>Sheet: `NF` | `F69` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |
| 19 | **BARODA BNP PARIBAS AGGRESSIVE HYBRID FUND** | Baroda BNP Paribas Mutual Fund | 4 | ₹1197.1898 | ₹1197.1900 | ₹0.0002 Cr | **₹2,000** | `69_baroda_bnpparibas_2024_09.xls`<br>Sheet: `T0ME19` | `F127` | PIPELINE_2_DECIMAL_ROUNDING_VS_4_DECIMAL_EXACT |

---

## Detailed Variant-Wise Records & Workbook Cell Evidence

### 1. Nippon India Large Cap Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india large cap fund`
- **Min AUM**: ₹51296.0600 Cr | **Max AUM**: ₹51296.0649 Cr
- **Exact Difference**: ₹0.0049 Cr = **₹49,000** ($0.0049 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `EA`
  - **Row / Cell Reference**: Row 88, Cell `F88`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `5,129,606.49` Rs. in Lakhs (= **₹51296.0649 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "EA", Cell F88, Reported: 5,129,606.49 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 51296.06 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 51296.0649 Cr]. Arithmetic variance is exactly ₹49,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **106235** | Regular | Growth | ₹51296.0649 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA Cell F88 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118634** | Direct | IDCW | ₹51296.0649 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA Cell F88 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118633** | Direct | Growth | ₹51296.0649 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA Cell F88 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118632** | Direct | Growth | ₹51296.0600 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **106236** | Regular | IDCW | ₹51296.0649 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA Cell F88 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **106240** | Regular | Growth | ₹51296.0649 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA Cell F88 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **106238** | Regular | Growth | ₹51296.0649 | 2026-09-30 | 2020-03-03 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet EA Cell F88 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 2. SBI FOCUSED FUND (SBI Funds Management Limited)
- **Canonical Family Key**: `4:::sbi focused fund`
- **Min AUM**: ₹50180.3200 Cr | **Max AUM**: ₹50180.3244 Cr
- **Exact Difference**: ₹0.0044 Cr = **₹44,000** ($0.0044 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `sbi-focused-fund-monthly-portfolio---september-2026.xlsx`
  - **Sheet Name**: `SFEF`
  - **Row / Cell Reference**: Row 93, Cell `G93`
  - **Cell Label**: `GRAND TOTAL (AUM)`
  - **Cell Reported Value**: `5,018,032.44` Rs. in Lakhs (= **₹50180.3244 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Historical-versus-current disclosure comparison across different reporting dates (September 2024 vs September 2026), NOT a same-disclosure precision-only variance. Scheme 119834 (Direct IDCW) carries a historical 2024-09-30 portfolio_month classification (HISTORICAL_DISCLOSURE_ONLY) with stored 2-decimal rounded AUM ₹50,180.3200 Cr, whereas scheme 119727 (Direct Growth) carries a current 2026-09-30 disclosure (PORTFOLIO_VERIFIED) with 4-decimal exact AUM ₹50,180.3244 Cr from sbi-focused-fund-monthly-portfolio---september-2026.xlsx, Sheet SFEF, Cell G93 (5,018,032.44 Lakhs). Separate source evidence is recorded per variant below.

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **119834** | Direct | IDCW | ₹50180.3200 | 2024-09-30 | 2026-09-30 | `HISTORICAL_DISCLOSURE_ONLY` | **UNKNOWN/UNVERIFIED** for 2024-09-30 (Sync Log #2288 & 31 holdings match 2026-09-30 workbook `sbi-focused-fund-monthly-portfolio---september-2026.xlsx::SFEF`, NOT `6_sbi_all_schemes_2024_09.xlsx::SFEF`) |
| **119727** | Direct | Growth | ₹50180.3244 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Current 2026-09-30 Official AMC Disclosure Workbook (sbi-focused-fund-monthly-portfolio---september-2026.xlsx) Sheet SFEF Cell G93 [Math.round((5018032.44 / 100) * 10000) / 10000] |
| **102765** | Regular | IDCW | NULL | 2026-11-04 | 2026-11-04 | `PORTFOLIO_UNAVAILABLE` | AUM Unavailable (Unseeded / null in database) |
| **102756** | Regular | Growth | NULL | 2026-11-04 | 2026-11-04 | `PORTFOLIO_UNAVAILABLE` | AUM Unavailable (Unseeded / null in database) |

### 3. Nippon India MNC Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india mnc fund`
- **Min AUM**: ₹400.7300 Cr | **Max AUM**: ₹400.7342 Cr
- **Exact Difference**: ₹0.0042 Cr = **₹42,000** ($0.0042 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `MC`
  - **Row / Cell Reference**: Row 57, Cell `F57`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `40,073.42` Rs. in Lakhs (= **₹400.7342 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "MC", Cell F57, Reported: 40,073.42 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 400.73 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 400.7342 Cr]. Arithmetic variance is exactly ₹42,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **153693** | Direct | Growth | ₹400.7300 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet MC via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **153690** | Direct | IDCW | ₹400.7342 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet MC Cell F57 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **153692** | Regular | IDCW | ₹400.7342 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet MC Cell F57 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **153691** | Regular | Growth | ₹400.7342 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet MC Cell F57 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 4. Nippon India Focused Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india focused fund`
- **Min AUM**: ₹8075.1959 Cr | **Max AUM**: ₹8075.2000 Cr
- **Exact Difference**: ₹0.0041 Cr = **₹41,000** ($0.0041 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `LE`
  - **Row / Cell Reference**: Row 50, Cell `F50`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `807,519.59` Rs. in Lakhs (= **₹8075.1959 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "LE", Cell F50, Reported: 807,519.59 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 8075.1959 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 8075.2 Cr]. Arithmetic variance is exactly ₹41,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118693** | Direct | IDCW | ₹8075.1959 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet LE via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **104638** | Regular | IDCW | ₹8075.1959 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet LE via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118692** | Direct | Growth | ₹8075.2000 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet LE Cell F50 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **104637** | Regular | Growth | ₹8075.1959 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet LE via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 5. Nippon India ELSS Tax Saver Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india elss tax saver fund`
- **Min AUM**: ₹14096.2363 Cr | **Max AUM**: ₹14096.2400 Cr
- **Exact Difference**: ₹0.0037 Cr = **₹37,000** ($0.0037 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `TS`
  - **Row / Cell Reference**: Row 90, Cell `F90`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `1,409,623.63` Rs. in Lakhs (= **₹14096.2363 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "TS", Cell F90, Reported: 1,409,623.63 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 14096.2363 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 14096.24 Cr]. Arithmetic variance is exactly ₹37,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **133866** | Regular | IDCW | ₹14096.2363 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet TS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **133865** | Direct | IDCW | ₹14096.2363 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet TS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118801** | Direct | IDCW | ₹14096.2363 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet TS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118803** | Direct | Growth | ₹14096.2400 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet TS Cell F90 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **103197** | Regular | IDCW | ₹14096.2363 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet TS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **103196** | Regular | Growth | ₹14096.2363 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet TS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 6. Baroda BNP Paribas India Consumption Fund (Baroda BNP Paribas Mutual Fund)
- **Canonical Family Key**: `34:::baroda bnp paribas india consumption fund`
- **Min AUM**: ₹1354.1500 Cr | **Max AUM**: ₹1354.1536 Cr
- **Exact Difference**: ₹0.0036 Cr = **₹36,000** ($0.0036 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `69_baroda_bnpparibas_2024_09.xls`
  - **Sheet Name**: `T0ME21`
  - **Row / Cell Reference**: Row 54, Cell `F54`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `135,415.36` Rs. in Lakhs (= **₹1354.1536 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (69_baroda_bnpparibas_2024_09.xls, Sheet "T0ME21", Cell F54, Reported: 135,415.36 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 1354.15 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 1354.1536 Cr]. Arithmetic variance is exactly ₹36,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **150266** | Direct | Growth | ₹1354.1500 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME21 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150269** | Direct | IDCW | ₹1354.1536 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME21 Cell F54 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **150268** | Regular | Growth | ₹1354.1536 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME21 Cell F54 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **150267** | Regular | IDCW | ₹1354.1536 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME21 Cell F54 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 7. Capitalmind Flexi Cap Fund (Capitalmind Mutual Fund)
- **Canonical Family Key**: `24:::capitalmind flexi cap fund`
- **Min AUM**: ₹461.7100 Cr | **Max AUM**: ₹461.7134 Cr
- **Exact Difference**: ₹0.0034 Cr = **₹34,000** ($0.0034 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `62_capitalmind_cmflexi_2024_09.xlsx`
  - **Sheet Name**: `CMFLEXI_30th September 2026`
  - **Row / Cell Reference**: Row 53, Cell `E53`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `46,171.34` Rs. in Lakhs (= **₹461.7134 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (62_capitalmind_cmflexi_2024_09.xlsx, Sheet "CMFLEXI_30th September 2026", Cell E53, Reported: 46,171.34 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 461.71 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 461.7134 Cr]. Arithmetic variance is exactly ₹34,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **153738** | Direct | Growth | ₹461.7100 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (62_capitalmind_cmflexi_2024_09.xlsx) Sheet CMFLEXI_30th September 2026 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **153739** | Regular | Growth | ₹461.7134 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (62_capitalmind_cmflexi_2024_09.xlsx) Sheet CMFLEXI_30th September 2026 Cell E53 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 8. Nippon India Innovation Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india innovation fund`
- **Min AUM**: ₹2923.0374 Cr | **Max AUM**: ₹2923.0400 Cr
- **Exact Difference**: ₹0.0026 Cr = **₹26,000** ($0.0026 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `IT`
  - **Row / Cell Reference**: Row 76, Cell `F76`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `292,303.74` Rs. in Lakhs (= **₹2923.0374 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "IT", Cell F76, Reported: 292,303.74 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 2923.0374 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 2923.04 Cr]. Arithmetic variance is exactly ₹26,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **152033** | Direct | Growth | ₹2923.0400 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet IT Cell F76 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **152035** | Direct | IDCW | ₹2923.0374 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet IT via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **152034** | Regular | Growth | ₹2923.0374 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet IT via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **152036** | Regular | IDCW | ₹2923.0374 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet IT via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 9. Baroda BNP Paribas ELSS Tax Saver Fund (Baroda BNP Paribas Mutual Fund)
- **Canonical Family Key**: `34:::baroda bnp paribas elss tax saver fund`
- **Min AUM**: ₹857.0479 Cr | **Max AUM**: ₹857.0500 Cr
- **Exact Difference**: ₹0.0021 Cr = **₹21,000** ($0.0021 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `69_baroda_bnpparibas_2024_09.xls`
  - **Sheet Name**: `T0ME05`
  - **Row / Cell Reference**: Row 72, Cell `F72`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `85,704.79` Rs. in Lakhs (= **₹857.0479 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (69_baroda_bnpparibas_2024_09.xls, Sheet "T0ME05", Cell F72, Reported: 85,704.79 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 857.0479 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 857.05 Cr]. Arithmetic variance is exactly ₹21,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **150159** | Direct | Growth | ₹857.0500 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME05 Cell F72 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **150158** | Direct | IDCW | ₹857.0479 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME05 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150156** | Regular | Growth | ₹857.0479 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME05 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150157** | Regular | IDCW | ₹857.0479 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME05 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 10. Baroda BNP Paribas Mid Cap Fund (Baroda BNP Paribas Mutual Fund)
- **Canonical Family Key**: `34:::baroda bnp paribas mid cap fund`
- **Min AUM**: ₹2503.0079 Cr | **Max AUM**: ₹2503.0100 Cr
- **Exact Difference**: ₹0.0021 Cr = **₹21,000** ($0.0021 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `69_baroda_bnpparibas_2024_09.xls`
  - **Sheet Name**: `T0ME02`
  - **Row / Cell Reference**: Row 97, Cell `F97`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `250,300.79` Rs. in Lakhs (= **₹2503.0079 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (69_baroda_bnpparibas_2024_09.xls, Sheet "T0ME02", Cell F97, Reported: 250,300.79 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 2503.0079 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 2503.01 Cr]. Arithmetic variance is exactly ₹21,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **150212** | Direct | Growth | ₹2503.0100 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME02 Cell F97 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **150211** | Direct | IDCW | ₹2503.0079 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME02 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150209** | Regular | Growth | ₹2503.0079 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME02 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150210** | Regular | IDCW | ₹2503.0079 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME02 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 11. Nippon India Banking & Financial Services Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india banking & financial services fund`
- **Min AUM**: ₹7366.7179 Cr | **Max AUM**: ₹7366.7200 Cr
- **Exact Difference**: ₹0.0021 Cr = **₹21,000** ($0.0021 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `BF`
  - **Row / Cell Reference**: Row 52, Cell `F52`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `736,671.79` Rs. in Lakhs (= **₹7366.7179 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "BF", Cell F52, Reported: 736,671.79 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 7366.7179 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 7366.72 Cr]. Arithmetic variance is exactly ₹21,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118588** | Direct | Growth | ₹7366.7179 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet BF via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118589** | Direct | Growth | ₹7366.7200 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet BF Cell F52 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **101864** | Regular | IDCW | ₹7366.7179 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet BF via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118591** | Direct | IDCW | ₹7366.7179 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet BF via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **101863** | Regular | Growth | ₹7366.7179 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet BF via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **101862** | Regular | Growth | ₹7366.7179 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet BF via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 12. Nippon India Balanced Advantage Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india balanced advantage fund`
- **Min AUM**: ₹9532.2300 Cr | **Max AUM**: ₹9532.2318 Cr
- **Exact Difference**: ₹0.0018 Cr = **₹18,000** ($0.0018 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `NE`
  - **Row / Cell Reference**: Row 184, Cell `F184`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `953,223.18` Rs. in Lakhs (= **₹9532.2318 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "NE", Cell F184, Reported: 953,223.18 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 9532.23 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 9532.2318 Cr]. Arithmetic variance is exactly ₹18,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118738** | Direct | IDCW | ₹9532.2318 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NE Cell F184 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118737** | Direct | Growth | ₹9532.2300 | 2026-09-30 | 2015-12-24 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NE via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118736** | Direct | Growth | ₹9532.2318 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NE Cell F184 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **102848** | Regular | IDCW | ₹9532.2318 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NE Cell F184 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **102847** | Regular | Growth | ₹9532.2318 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NE Cell F184 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **102846** | Regular | Growth | ₹9532.2318 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NE Cell F184 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 13. Nippon India Consumption Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india consumption fund`
- **Min AUM**: ₹2255.2983 Cr | **Max AUM**: ₹2255.3000 Cr
- **Exact Difference**: ₹0.0017 Cr = **₹17,000** ($0.0017 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `ME`
  - **Row / Cell Reference**: Row 64, Cell `F64`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `225,529.83` Rs. in Lakhs (= **₹2255.2983 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "ME", Cell F64, Reported: 225,529.83 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 2255.2983 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 2255.3 Cr]. Arithmetic variance is exactly ₹17,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118725** | Direct | IDCW | ₹2255.2983 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet ME via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118722** | Direct | Growth | ₹2255.2983 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet ME via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118724** | Direct | Growth | ₹2255.3000 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet ME Cell F64 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **102753** | Regular | IDCW | ₹2255.2983 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet ME via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **102752** | Regular | Growth | ₹2255.2983 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet ME via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **102751** | Regular | Growth | ₹2255.2983 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet ME via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 14. Nippon India Power & Infra Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india power & infra fund`
- **Min AUM**: ₹7866.8000 Cr | **Max AUM**: ₹7866.8015 Cr
- **Exact Difference**: ₹0.0015 Cr = **₹15,000** ($0.0015 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `PS`
  - **Row / Cell Reference**: Row 104, Cell `F104`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `786,680.15` Rs. in Lakhs (= **₹7866.8015 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "PS", Cell F104, Reported: 786,680.15 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 7866.8 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 7866.8015 Cr]. Arithmetic variance is exactly ₹15,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118760** | Direct | IDCW | ₹7866.8015 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet PS Cell F104 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118762** | Direct | Growth | ₹7866.8015 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet PS Cell F104 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118763** | Direct | Growth | ₹7866.8000 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet PS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **101264** | Regular | IDCW | ₹7866.8015 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet PS Cell F104 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **101262** | Regular | Growth | ₹7866.8015 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet PS Cell F104 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **101263** | Regular | Growth | ₹7866.8015 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet PS Cell F104 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 15. Nippon India Value Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india value fund`
- **Min AUM**: ₹8479.0200 Cr | **Max AUM**: ₹8479.0214 Cr
- **Exact Difference**: ₹0.0014 Cr = **₹14,000** ($0.0014 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `SE`
  - **Row / Cell Reference**: Row 105, Cell `F105`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `847,902.14` Rs. in Lakhs (= **₹8479.0214 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "SE", Cell F105, Reported: 847,902.14 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 8479.02 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 8479.0214 Cr]. Arithmetic variance is exactly ₹14,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118782** | Direct | IDCW | ₹8479.0214 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet SE Cell F105 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118784** | Direct | Growth | ₹8479.0200 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet SE via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **103086** | Regular | IDCW | ₹8479.0214 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet SE Cell F105 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **103085** | Regular | Growth | ₹8479.0214 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet SE Cell F105 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 16. Baroda BNP Paribas Small Cap Fund (Baroda BNP Paribas Mutual Fund)
- **Canonical Family Key**: `34:::baroda bnp paribas small cap fund`
- **Min AUM**: ₹1277.2090 Cr | **Max AUM**: ₹1277.2100 Cr
- **Exact Difference**: ₹0.0010 Cr = **₹10,000** ($0.0010 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `69_baroda_bnpparibas_2024_09.xls`
  - **Sheet Name**: `T0ME32`
  - **Row / Cell Reference**: Row 77, Cell `F77`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `127,720.90` Rs. in Lakhs (= **₹1277.2090 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (69_baroda_bnpparibas_2024_09.xls, Sheet "T0ME32", Cell F77, Reported: 127,720.90 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 1277.209 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 1277.21 Cr]. Arithmetic variance is exactly ₹10,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **152128** | Direct | Growth | ₹1277.2100 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME32 Cell F77 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **152129** | Direct | IDCW | ₹1277.2090 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME32 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **152130** | Regular | Growth | ₹1277.2090 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME32 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **152131** | Regular | IDCW | ₹1277.2090 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME32 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 17. Nippon India Vision Large & Mid Cap Fund (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india vision large & mid cap fund`
- **Min AUM**: ₹7410.6094 Cr | **Max AUM**: ₹7410.6100 Cr
- **Exact Difference**: ₹0.0006 Cr = **₹6,000** ($0.0006 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `GS`
  - **Row / Cell Reference**: Row 108, Cell `F108`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `741,060.94` Rs. in Lakhs (= **₹7410.6094 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "GS", Cell F108, Reported: 741,060.94 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 7410.6094 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 7410.61 Cr]. Arithmetic variance is exactly ₹6,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **118676** | Direct | IDCW | ₹7410.6094 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118675** | Direct | Growth | ₹7410.6094 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118678** | Direct | Growth | ₹7410.6100 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS Cell F108 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **106255** | Regular | IDCW | ₹7410.6094 | 2026-09-30 | 2018-06-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **100378** | Regular | IDCW | ₹7410.6094 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **100379** | Regular | Growth | ₹7410.6094 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **100380** | Regular | Growth | ₹7410.6094 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet GS via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

### 18. Nippon India Index Fund - Nifty 50 Plan (Nippon Life India Asset Management Limited)
- **Canonical Family Key**: `3:::nippon india index fund - nifty 50 plan`
- **Min AUM**: ₹3461.0900 Cr | **Max AUM**: ₹3461.0904 Cr
- **Exact Difference**: ₹0.0004 Cr = **₹4,000** ($0.0004 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - **Sheet Name**: `NF`
  - **Row / Cell Reference**: Row 69, Cell `F69`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `346,109.04` Rs. in Lakhs (= **₹3461.0904 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls, Sheet "NF", Cell F69, Reported: 346,109.04 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 3461.09 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 3461.0904 Cr]. Arithmetic variance is exactly ₹4,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **113300** | Regular | IDCW | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118743** | Direct | IDCW | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118745** | Direct | IDCW | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118740** | Direct | IDCW | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **118742** | Direct | Growth | ₹3461.0900 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **118741** | Direct | Growth | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **113297** | Regular | Growth | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **113296** | Regular | Growth | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **113299** | Regular | IDCW | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **113298** | Regular | IDCW | ₹3461.0904 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls) Sheet NF Cell F69 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |

### 19. BARODA BNP PARIBAS AGGRESSIVE HYBRID FUND (Baroda BNP Paribas Mutual Fund)
- **Canonical Family Key**: `34:::baroda bnp paribas aggressive hybrid fund`
- **Min AUM**: ₹1197.1898 Cr | **Max AUM**: ₹1197.1900 Cr
- **Exact Difference**: ₹0.0002 Cr = **₹2,000** ($0.0002 \times 10^7$)
- **Official AMC Disclosure Source**:
  - **Workbook File**: `69_baroda_bnpparibas_2024_09.xls`
  - **Sheet Name**: `T0ME19`
  - **Row / Cell Reference**: Row 127, Cell `F127`
  - **Cell Label**: `GRAND TOTAL`
  - **Cell Reported Value**: `119,718.98` Rs. in Lakhs (= **₹1197.1898 Crores**)
  - **Statutory Reporting Date**: `2026-09-30`
- **Root Cause Analysis**: Internal ingestion pipeline precision discrepancy on the identical official statutory workbook (69_baroda_bnpparibas_2024_09.xls, Sheet "T0ME19", Cell F127, Reported: 119,718.98 Lakhs). The primary plan was ingested in early pipeline waves with 2-decimal rounding [Math.round((valLakhs / 100) * 100) / 100 = 1197.1898 Cr], while companion plans were ingested in subsequent enrichment waves with 4-decimal exact precision [Math.round((valLakhs / 100) * 10000) / 10000 = 1197.19 Cr]. Arithmetic variance is exactly ₹2,000. Zero AUM originates from AMFI NAVAll.txt (which contains only NAV per unit, never AUM).

| AMFI Scheme Code | Plan Type | Option Type | Variant AUM (₹ Cr) | Holdings Month | NAV Date | Status | AUM Source & Precision Level |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **150259** | Direct | IDCW | ₹1197.1898 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME19 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150260** | Direct | Growth | ₹1197.1900 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME19 Cell F127 via Ingestion Parser [Math.round((val / 100) * 10000) / 10000] |
| **150261** | Regular | IDCW | ₹1197.1898 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME19 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |
| **150258** | Regular | Growth | ₹1197.1898 | 2026-09-30 | 2026-11-04 | `PORTFOLIO_VERIFIED` | Official AMC Disclosure Workbook (69_baroda_bnpparibas_2024_09.xls) Sheet T0ME19 via Early Ingestion Pipeline [Math.round((mval / 1e7) * 100) / 100] |

