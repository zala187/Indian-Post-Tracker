# BATCH 2A — REQ-13 & REQ-20 COUNT RECONCILIATION REPORT

**Project:** India Mutual Fund Portfolio & Holdings Tracker  
**Database Target:** `mf_tracker_task4_isolated` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Protocol:** Strictly Read-Only Forensic Verification (Zero Writes, Zero Code Changes, Credentials Masked)  
**Execution Timestamp:** 2026-11-20T17:40:00+05:30  
**Application Reference Date (IST):** 2026-11-20  
**Audit Goal:** Reconcile all mathematical counts, table distributions, metadata classifications, and sibling plan structures from `BATCH-2-REQ13-REQ20-GAP-AUDIT.md`.

---

## Executive Summary of Reconciled Counts

```
+----------------------------------------------------------------------------------------------------------------------+
|                                    CANONICAL DATABASE METRICS RECONCILIATION                                         |
+--------------------------+-----------------------+-----------------------------+-------------------------------------+
| Dimension                | Verified Universe     | Unavailable Universe        | Total Master Registry (AMFI)        |
+--------------------------+-----------------------+-----------------------------+-------------------------------------+
| AMCs Count               | **16 AMCs** (28.57%)  | **40 AMCs** (71.43%)        | **56 AMCs** (100.00%)               |
| Schemes in 16 AMCs       | **1,809 schemes**     | **5,281 schemes**           | **7,090 schemes**                   |
| Schemes in 40 AMCs       | **0 schemes**         | **7,340 schemes**           | **7,340 schemes**                   |
| Total Master Schemes     | **1,809 schemes**     | **12,621 schemes**          | **14,430 schemes**                  |
| Total Holdings           | **106,548 holdings**  | **0 holdings**              | **106,548 holdings**                |
+--------------------------+-----------------------+-----------------------------+-------------------------------------+
| Fund Manager Populated   | **104 schemes**       | **8 schemes (SBI variants)**| **112 schemes** (0.78%)             |
| Exit Load Populated      | **104 schemes**       | **8 schemes (SBI variants)**| **112 schemes** (0.78%)             |
| Both Manager & Load Pop  | **104 schemes**       | **8 schemes**               | **112 schemes** (100% concordance)  |
| Only Manager / Only Load | **0 schemes**         | **0 schemes**               | **0 schemes**                       |
| Both Manager & Load NULL | **1,705 schemes**     | **12,613 schemes**          | **14,318 schemes** (99.22%)         |
+--------------------------+-----------------------+-----------------------------+-------------------------------------+
```

---

## 1. REQ-13 AMC Reconciliation

### 1.1 Complete Reconciliation Table for All 56 Registered AMCs

The table below was generated from direct read-only SQL execution against `mf_tracker_task4_isolated`:

```sql
SELECT 
  a.id as amc_id,
  a.code as amc_code,
  a.name as amc_name,
  COUNT(DISTINCT f.id)::int as total_schemes,
  COUNT(DISTINCT CASE WHEN f.portfolio_status = 'PORTFOLIO_VERIFIED' THEN f.id END)::int as verified_schemes,
  COUNT(DISTINCT CASE WHEN f.portfolio_status = 'PORTFOLIO_UNAVAILABLE' THEN f.id END)::int as unavailable_schemes,
  COUNT(DISTINCT CASE WHEN f.portfolio_status NOT IN ('PORTFOLIO_VERIFIED', 'PORTFOLIO_UNAVAILABLE') OR f.portfolio_status IS NULL THEN f.id END)::int as other_status_schemes,
  (SELECT MAX(h.portfolio_month)::text FROM fund_holdings h JOIN mutual_funds f2 ON h.mutual_fund_id = f2.id WHERE f2.amc_id = a.id) as latest_portfolio_month,
  (SELECT COUNT(*)::int FROM fund_holdings h JOIN mutual_funds f2 ON h.mutual_fund_id = f2.id WHERE f2.amc_id = a.id) as total_holdings
FROM amcs a
LEFT JOIN mutual_funds f ON a.id = f.amc_id
GROUP BY a.id, a.code, a.name
ORDER BY verified_schemes DESC, total_schemes DESC;
```

| # | AMC Code | AMC Legal Name | Total Schemes | Verified Schemes | Unavailable Schemes | Other Status | Latest Month | Official Disclosure Source in Repository |
|:---:|:---|:---|:---:|:---:|:---:|:---:|:---:|:---|
| 1 | `nippon-mf` | Nippon Life India Asset Management Limited | 1,870 | **554** | 1,316 | 0 | `2026-09-30` | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls` & `3_nippon_smallcap_2024_10.xlsx` |
| 2 | `sbi-mf` | SBI Funds Management Limited | 494 | **277** | 217 | 0 | `2026-09-30` | `6_sbi_all_schemes_2024_09.xlsx` & `sbi-*-september-2026.xlsx` |
| 3 | `baroda-bnp-paribas-mf` | Baroda BNP Paribas Mutual Fund | 255 | **243** | 12 | 0 | `2026-09-30` | `69_baroda_bnpparibas_2024_09.xls` |
| 4 | `tata-mf` | Tata Mutual Fund | 407 | **219** | 188 | 0 | `2026-10-31` | `71_tata_all_schemes_2024_09.xlsx` & `tata_all_schemes_2026_10.xlsx` |
| 5 | `groww-mf` | Groww Mutual Fund | 217 | **211** | 6 | 0 | `2026-09-30` | `78_groww_monthly_portfolio_2024_09.xlsx` |
| 6 | `dsp-mf` | DSP Mutual Fund | 361 | **161** | 200 | 0 | `2026-10-31` | `12_dsp_statutory_debt_2026_10.xlsx` |
| 7 | `quantum-mf` | Quantum Mutual Fund | 44 | **44** | 0 | 0 | `2026-10-31` | `21_quantum_all_schemes_2026_10.xlsx` (100% verified) |
| 8 | `samco-mf` | Samco Mutual Fund | 29 | **29** | 0 | 0 | `2026-10-31` | `44_samco_*_2026_10.xlsx` (12 workbooks, 100% verified) |
| 9 | `helios-mf` | Helios Mutual Fund | 34 | **18** | 16 | 0 | `2026-10-31` | `47_helios_*_2026_10.xlsx` (4 workbooks) |
| 10 | `ppfas-mf` | PPFAS Asset Management Pvt. Ltd. | 28 | **18** | 10 | 0 | `2026-09-30` | `PPFCF_*`, `PPCHF_*`, `PPLF_*`, `PPTSF_September_30_2026.xlsx` |
| 11 | `hdfc-mf` | HDFC Asset Management Company Limited | 579 | **12** | 567 | 0 | `2026-09-30` | `Monthly_HDFC_Large_Cap_*`, `Monthly_HDFC_Mid_Cap_*.xlsx` |
| 12 | `zerodha-case-mf` | Zerodha CASE Mutual Fund | 25 | **12** | 13 | 0 | `2026-10-31` | `49_zerodha_*_2026_10.xlsx` (12 workbooks) |
| 13 | `motilal-oswal-mf` | Motilal Oswal Mutual Fund | 220 | **4** | 216 | 0 | `2026-09-30` | `YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx` & `4_motilal_fof_2024_10.xlsx` |
| 14 | `monarch-mf` | Monarch Mutual Fund | 4 | **4** | 0 | 0 | `2026-09-30` | `93_monarch_overnight_2024_09.xls` (100% verified) |
| 15 | `capitalmind-mf` | Capitalmind Mutual Fund | 12 | **2** | 10 | 0 | `2026-09-30` | `62_capitalmind_cmflexi_2024_09.xlsx` |
| 16 | `icici-prudential-mf` | ICICI Prudential Mutual Fund | 2,511 | **1** | 2,510 | 0 | `2026-09-30` | `5_icici_baf_2024_10.xlsx` (Pilot BAF ingestion) |
| 17 | `uti-mf` | UTI Mutual Fund | 1,373 | **0** | 1,373 | 0 | None | No official workbook in repository |
| 18 | `kotak-mf` | Kotak Mahindra Asset Management Co. | 943 | **0** | 943 | 0 | None | No official workbook in repository |
| 19 | `bandhan-mf` | Bandhan Mutual Fund | 435 | **0** | 435 | 0 | None | No official workbook in repository |
| 20 | `aditya-birla-sun-life-mf` | Aditya Birla Sun Life Mutual Fund | 421 | **0** | 421 | 0 | None | No official workbook in repository |
| 21 | `axis-mf` | Axis Mutual Fund | 397 | **0** | 397 | 0 | None | No official workbook in repository |
| 22 | `franklin-templeton-mf` | Franklin Templeton Mutual Fund | 321 | **0** | 321 | 0 | None | No official workbook in repository |
| 23 | `edelweiss-mf` | Edelweiss Mutual Fund | 312 | **0** | 312 | 0 | None | No official workbook in repository |
| 24 | `mirae-mf` | Mirae Asset Investment Managers (India) | 284 | **0** | 284 | 0 | None | No official workbook in repository |
| 25 | `hsbc-mf` | HSBC Mutual Fund | 282 | **0** | 282 | 0 | None | No official workbook in repository |
| 26 | `sundaram-mf` | Sundaram Mutual Fund | 277 | **0** | 277 | 0 | None | No official workbook in repository |
| 27 | `invesco-mf` | Invesco Mutual Fund | 249 | **0** | 249 | 0 | None | No official workbook in repository |
| 28 | `lic-mf` | LIC Mutual Fund | 220 | **0** | 220 | 0 | None | No official workbook in repository |
| 29 | `pgim-india-mf` | PGIM India Mutual Fund | 199 | **0** | 199 | 0 | None | No official workbook in repository |
| 30 | `jm-financial-mf` | JM Financial Mutual Fund | 178 | **0** | 178 | 0 | None | No official workbook in repository |
| 31 | `union-mf` | Union Mutual Fund | 151 | **0** | 151 | 0 | None | No official workbook in repository |
| 32 | `quant-mf` | quant Mutual Fund | 145 | **0** | 145 | 0 | None | No official workbook in repository |
| 33 | `bank-of-india-mf` | Bank of India Mutual Fund | 144 | **0** | 144 | 0 | None | No official workbook in repository |
| 34 | `canara-robeco-mf` | Canara Robeco Mutual Fund | 130 | **0** | 130 | 0 | None | No official workbook in repository |
| 35 | `mahindra-manulife-mf` | Mahindra Manulife Mutual Fund | 122 | **0** | 122 | 0 | None | No official workbook in repository |
| 36 | `iti-mf` | ITI Mutual Fund | 114 | **0** | 114 | 0 | None | No official workbook in repository |
| 37 | `bajaj-finserv-mf` | Bajaj Finserv Mutual Fund | 108 | **0** | 108 | 0 | None | No official workbook in repository |
| 38 | `whiteoak-capital-mf` | WhiteOak Capital Mutual Fund | 80 | **0** | 80 | 0 | None | No official workbook in repository |
| 39 | `navi-mf` | Navi Mutual Fund | 76 | **0** | 76 | 0 | None | No official workbook in repository |
| 40 | `the-wealth-company-mf` | The Wealth Company Mutual Fund | 49 | **0** | 49 | 0 | None | No official workbook in repository |
| 41 | `trust-mf` | Trust Mutual Fund | 48 | **0** | 48 | 0 | None | No official workbook in repository |
| 42 | `360-one-mf` | 360 ONE Mutual Fund | 45 | **0** | 45 | 0 | None | No official workbook in repository |
| 43 | `shriram-mf` | Shriram Mutual Fund | 39 | **0** | 39 | 0 | None | No official workbook in repository |
| 44 | `taurus-mf` | Taurus Mutual Fund | 36 | **0** | 36 | 0 | None | No official workbook in repository |
| 45 | `jio-blackrock-mf` | Jio BlackRock Mutual Fund | 35 | **0** | 35 | 0 | None | No official workbook in repository |
| 46 | `nj-mf` | NJ Mutual Fund | 25 | **0** | 25 | 0 | None | No official workbook in repository |
| 47 | `abakkus-mf` | Abakkus Mutual Fund | 19 | **0** | 19 | 0 | None | No official workbook in repository |
| 48 | `angel-one-mf` | Angel One Mutual Fund | 16 | **0** | 16 | 0 | None | No official workbook in repository |
| 49 | `alphagrep-mf` | AlphaGrep Mutual Fund | 12 | **0** | 12 | 0 | None | No official workbook in repository |
| 50 | `il-fs-mf` | IL&FS Mutual Fund | 12 | **0** | 12 | 0 | None | No official workbook in repository |
| 51 | `old-bridge-mf` | Old Bridge Mutual Fund | 12 | **0** | 12 | 0 | None | No official workbook in repository |
| 52 | `choice-mf` | Choice Mutual Fund | 10 | **0** | 10 | 0 | None | No official workbook in repository |
| 53 | `ask-mf` | ASK Mutual Fund | 8 | **0** | 8 | 0 | None | No official workbook in repository |
| 54 | `unifi-mf` | Unifi Mutual Fund | 6 | **0** | 6 | 0 | None | No official workbook in repository |
| 55 | `carnelian-mf` | Carnelian Mutual Fund | 5 | **0** | 5 | 0 | None | No official workbook in repository |
| 56 | `lakshya-mf` | Lakshya Mutual Fund | 2 | **0** | 2 | 0 | None | No official workbook in repository |
| **TOTAL** | **56 AMCs** | — | **14,430** | **1,809** | **12,621** | **0** | — | — |

---

### 1.2 Resolution of the "10,037 + 2,584 = 12,621" Discrepancy

In `BATCH-2-REQ13-REQ20-GAP-AUDIT.md`, Section 1.4 stated:
> *"There are 40 registered AMCs with 0 verified schemes, totaling 10,037 unavailable schemes... In addition to the 10,037 schemes from unavailable AMCs, 2,584 schemes belong to the 16 partially verified AMCs ($10,037 + 2,584 = 12,621$)."*

#### The Forensic Audit Resolution:
The physical database rows in `mf_tracker_task4_isolated` reveal that **the 10,037 vs. 2,584 split was an arithmetic derivation error in the Batch 2 prose**, where 10,037 was incorrectly cited as the total of the 40 AMCs, and 2,584 was calculated by subtracting 10,037 from 12,621.

When queried directly via SQL, the **true physical database counts** are:
1. **Total Schemes in the 40 Unavailable AMCs:** Exactly **7,340 schemes** (all `PORTFOLIO_UNAVAILABLE`).
2. **Total Unavailable Schemes in the 16 Verified AMCs:** Exactly **5,281 schemes** (companion / unverified plans).
3. **Exact Mathematical Sum:**  
   $$\text{Unavailable in 40 AMCs } (7,340) + \text{Unavailable in 16 AMCs } (5,281) = \mathbf{12,621 \text{ Unavailable Schemes}}$$
4. **Total Master Scheme Registry Check:**  
   $$\text{Verified Schemes } (1,809) + \text{Unavailable Schemes } (12,621) = \mathbf{14,430 \text{ Total Schemes}}$$

#### Which AMCs Account for the 5,281 Companion / Unavailable Schemes?
The table below identifies the exact distribution of all 5,281 unavailable schemes across the 16 verified AMCs:

| # | AMC Code | AMC Legal Name | Total AMC Schemes | Verified Schemes | Unavailable Schemes | % of 5,281 Total |
|:---:|:---|:---|:---:|:---:|:---:|:---:|
| 1 | `icici-prudential-mf` | ICICI Prudential Mutual Fund | 2,511 | 1 | **2,510** | 47.53% |
| 2 | `nippon-mf` | Nippon Life India Asset Management | 1,870 | 554 | **1,316** | 24.92% |
| 3 | `hdfc-mf` | HDFC Asset Management Company | 579 | 12 | **567** | 10.74% |
| 4 | `sbi-mf` | SBI Funds Management Limited | 494 | 277 | **217** | 4.11% |
| 5 | `motilal-oswal-mf` | Motilal Oswal Mutual Fund | 220 | 4 | **216** | 4.09% |
| 6 | `dsp-mf` | DSP Mutual Fund | 361 | 161 | **200** | 3.79% |
| 7 | `tata-mf` | Tata Mutual Fund | 407 | 219 | **188** | 3.56% |
| 8 | `helios-mf` | Helios Mutual Fund | 34 | 18 | **16** | 0.30% |
| 9 | `zerodha-case-mf` | Zerodha CASE Mutual Fund | 25 | 12 | **13** | 0.25% |
| 10 | `baroda-bnp-paribas-mf`| Baroda BNP Paribas Mutual Fund | 255 | 243 | **12** | 0.23% |
| 11 | `capitalmind-mf` | Capitalmind Mutual Fund | 12 | 2 | **10** | 0.19% |
| 12 | `ppfas-mf` | PPFAS Asset Management Pvt. Ltd. | 28 | 18 | **10** | 0.19% |
| 13 | `groww-mf` | Groww Mutual Fund | 217 | 211 | **6** | 0.11% |
| 14 | `quantum-mf` | Quantum Mutual Fund | 44 | 44 | **0** | 0.00% |
| 15 | `samco-mf` | Samco Mutual Fund | 29 | 29 | **0** | 0.00% |
| 16 | `monarch-mf` | Monarch Mutual Fund | 4 | 4 | **0** | 0.00% |
| **TOTAL** | — | **16 Verified AMCs** | **7,090** | **1,809** | **5,281** | **100.00%** |

#### Plan & Option Breakdown of the 5,281 Schemes:
- **Regular Plan - Growth Option:** **4,001 schemes (75.76%)** (predominantly closed-ended FMPs, institutional series, and historical series).
- **Direct Plan - Growth Option:** **450 schemes (8.52%)** (schemes not published in the single monthly portfolio workbook on disk, e.g., ICICI Pru has 2,510 unverified schemes because only 1 BAF pilot was ingested).
- **Regular Plan - IDCW Option:** **423 schemes (8.01%)**.
- **Direct Plan - IDCW Option:** **407 schemes (7.71%)**.
- **Top Categories:** Close Ended Schemes - Income/FMPs (2,874 schemes), Index Funds (404 schemes), Close Ended Growth (204 schemes), Sectoral/Thematic (200 schemes).

---

## 2. REQ-20 Metadata Reconciliation

### 2.1 Independent SQL Counts Across Populations

The following query was executed across all three populations:

```sql
SELECT 
  COUNT(*)::int as total_schemes,
  COUNT(CASE WHEN fund_manager IS NOT NULL AND TRIM(fund_manager) != '' THEN 1 END)::int as manager_populated,
  COUNT(CASE WHEN fund_manager IS NULL THEN 1 END)::int as manager_null,
  COUNT(CASE WHEN fund_manager IS NOT NULL AND TRIM(fund_manager) = '' THEN 1 END)::int as manager_empty,
  COUNT(CASE WHEN exit_load IS NOT NULL AND TRIM(exit_load) != '' THEN 1 END)::int as exit_load_populated,
  COUNT(CASE WHEN exit_load IS NULL THEN 1 END)::int as exit_load_null,
  COUNT(CASE WHEN exit_load IS NOT NULL AND TRIM(exit_load) = '' THEN 1 END)::int as exit_load_empty,
  COUNT(CASE 
    WHEN fund_manager IS NOT NULL AND TRIM(fund_manager) != '' 
     AND exit_load IS NOT NULL AND TRIM(exit_load) != '' 
    THEN 1 END)::int as both_populated,
  COUNT(CASE 
    WHEN fund_manager IS NOT NULL AND TRIM(fund_manager) != '' 
     AND (exit_load IS NULL OR TRIM(exit_load) = '') 
    THEN 1 END)::int as only_manager_populated,
  COUNT(CASE 
    WHEN (fund_manager IS NULL OR TRIM(fund_manager) = '') 
     AND exit_load IS NOT NULL AND TRIM(exit_load) != '' 
    THEN 1 END)::int as only_exit_load_populated,
  COUNT(CASE 
    WHEN (fund_manager IS NULL OR TRIM(fund_manager) = '') 
     AND (exit_load IS NULL OR TRIM(exit_load) = '') 
    THEN 1 END)::int as both_null_or_empty
FROM mutual_funds;
```

#### Exact Query Results Table:

| Metric / Dimension | All Schemes (14,430) | Portfolio-Verified (1,809) | Portfolio-Unavailable (12,621) | Mathematical Reconciliation |
|:---|:---:|:---:|:---:|:---:|
| **Fund Manager Populated** | **112** | **104** | **8** | $104 + 8 = 112$ |
| **Fund Manager NULL** | **14,318** | **1,705** | **12,613** | $1,705 + 12,613 = 14,318$ |
| **Fund Manager Empty String (`''`)** | **0** | **0** | **0** | Clean data hygiene |
| **Exit Load Populated** | **112** | **104** | **8** | $104 + 8 = 112$ |
| **Exit Load NULL** | **14,318** | **1,705** | **12,613** | $1,705 + 12,613 = 14,318$ |
| **Exit Load Empty String (`''`)** | **0** | **0** | **0** | Clean data hygiene |
| **Both Populated** | **112** | **104** | **8** | $100\%$ pairwise concordance |
| **Only Manager Populated** | **0** | **0** | **0** | Zero orphaned fields |
| **Only Exit Load Populated** | **0** | **0** | **0** | Zero orphaned fields |
| **Both NULL or Empty** | **14,318** | **1,705** | **12,613** | $1,705 + 12,613 = 14,318$ |

---

### 2.2 Identification of the Exact 8 Populated Unavailable Records

The query below isolated the exact 8 records where `portfolio_status = 'PORTFOLIO_UNAVAILABLE'` while `fund_manager` and `exit_load` are populated:

```sql
SELECT 
  f.id,
  f.scheme_code,
  f.isin,
  f.scheme_name,
  a.code as amc_code,
  a.name as amc_name,
  f.portfolio_status,
  f.fund_manager,
  f.exit_load,
  f.benchmark,
  (SELECT COUNT(*)::int FROM fund_holdings h WHERE h.mutual_fund_id = f.id) as holdings_count
FROM mutual_funds f
JOIN amcs a ON f.amc_id = a.id
WHERE f.portfolio_status = 'PORTFOLIO_UNAVAILABLE'
  AND (f.fund_manager IS NOT NULL OR f.exit_load IS NOT NULL)
ORDER BY a.name, f.scheme_name;
```

#### Forensic Findings on the 8 Schemes:
All 8 records belong to **SBI Mutual Fund** across three specific umbrella fund families:

| ID | AMFI Code | Growth / Option ISIN | Exact Scheme Name | Plan & Option | Fund Manager | Exit-Load Terms | Holdings Count |
|:---:|:---:|:---:|:---|:---|:---|:---|:---:|
| `1655` | `102765` | `INF200K01388` | SBI FOCUSED FUND | Regular Plan - IDCW Option | Rama Iyer Srinivasan | 1.00% within 1 year; Nil thereafter | **0** |
| `1656` | `102756` | `INF200K01370` | SBI FOCUSED FUND | Regular Plan - Growth Option | Rama Iyer Srinivasan | 1.00% within 1 year; Nil thereafter | **0** |
| `1749` | `101530` | `INF200K01289` | SBI LARGE & MIDCAP FUND | Regular Plan - IDCW Option | Saurabh Pant | 0.10% within 30 days; Nil after 30 days | **0** |
| `1751` | `103024` | `INF200K01305` | SBI LARGE & MIDCAP FUND | Regular Plan - Growth Option | Saurabh Pant | 0.10% within 30 days; Nil after 30 days | **0** |
| `1748` | `119720` | `INF200K01UH9` | SBI LARGE & MIDCAP FUND | Direct Plan - IDCW Option | Saurabh Pant | 0.10% within 30 days; Nil after 30 days | **0** |
| `1855` | `119585` | `INF200K01QV8` | SBI Large Cap Fund | Direct Plan - IDCW Option | Dinesh Balachandran | 0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days | **0** |
| `1857` | `103504` | `INF200K01180` | SBI Large Cap Fund | Regular Plan - IDCW Option | Dinesh Balachandran | 0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days | **0** |
| `1856` | `103616` | `INF200K01164` | SBI Large Cap Fund | Regular Plan - Growth Option | Dinesh Balachandran | 0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days | **0** |

#### Why Are These 8 Records `PORTFOLIO_UNAVAILABLE`?
During Task 25, the official Scheme Information Documents (`sbi_focused_sid.pdf`, `sbi_largemidcap_sid.pdf`, `sbi_largecap_sid.pdf`) were parsed. The legal metadata was mapped to all registered AMFI codes associated with those umbrella funds. However:
- In the September 2026 SBI monthly portfolio spreadsheet, holdings were reported exclusively for the **Direct Growth** plans (e.g., AMFI Code `119721` for SBI Large & Midcap Fund Direct Growth, which has 62 constituent holdings and is `PORTFOLIO_VERIFIED`).
- The companion options (Regular IDCW, Regular Growth, Direct IDCW) did not have segregated portfolio tabs in that specific Excel workbook.
- Consequently, while their metadata was authentically populated from the SID, their portfolio status remained `PORTFOLIO_UNAVAILABLE` because they possess 0 constituent holdings in `fund_holdings`.

---

## 3. Metadata Inheritance Safety & Sibling-Plan Analysis

### 3.1 Regulatory Structure: Do Official Disclosures Support Identical Values?

Under SEBI (Mutual Funds) Regulations, 1996 and Master Circular SEBI/HO/IMD/IMD-PoD-1/P/CIR/2026/0000000037 dated March 20, 2026:

#### 1. Fund Manager Legality:
- **Common Portfolio Mandate:** A mutual fund scheme possesses a **single, unified portfolio of underlying assets**.
- SEBI mandates that Direct Plan and Regular Plan represent two different distribution routes into the exact same underlying portfolio of securities.
- **Verdict:** The **Fund Manager is 100% statutorily and operationally identical** across all Direct, Regular, Growth, and IDCW options of the same umbrella fund. Official SIDs state this explicitly (e.g. *PPFAS Flexi Cap SID Page 7: "Direct Plan and Regular Plan have a common portfolio of investments"*).

#### 2. Exit Load Legality:
- SIDs establish the load structure in Section IV ("Fees and Expenses - Load Structure").
- The exit load percentages (e.g. 1% if redeemed within 1 year; Nil thereafter) apply uniformly to redemption of units across both Direct and Regular plans, and across Growth and IDCW options.
- **Inter-Plan Switch Exception:** SIDs specify that switching from Regular Plan to Direct Plan or vice versa may incur an exit load if the switch occurs within the initial exit load period. However, for redemption of units, the schedule is identical.
- **Verdict:** Exit load terms are **statutorily identical** for redemptions across sibling options.

---

### 3.2 Technical Risks of Automated Metadata Inheritance

While the financial theory supports identical values, an automated or algorithmic inheritance script carries high data-corruption risks if executed indiscriminately:

1. **Risk 1: Umbrella Name Bleed / String Collision:**
   - Mutual funds frequently have similar names with completely different managers:
     - *SBI Large Cap Fund* (Manager: Dinesh Balachandran) vs. *SBI Large & Midcap Fund* (Manager: Saurabh Pant).
     - *Nippon India Growth Mid Cap Fund* (Manager: Manish Gunwani) vs. *Nippon India Small Cap Fund* (Manager: Samir Rachh).
   - Naive string matching or prefix matching would bleed incorrect managers across different schemes.
2. **Risk 2: Multi-Series Closed-Ended Funds (FMPs):**
   - Fixed Maturity Plans have hundreds of individual series (e.g., Nippon XLIII Series 8, Series 12). They have distinct maturity dates and different debt managers. Sibling matching on "Nippon India Fixed Horizon Fund" would cause severe mapping errors.
3. **Risk 3: Discontinued Historical Series:**
   - AMFI master registry contains thousands of discontinued plans (Bonus plans, Quarterly Dividend, Institutional options) that are no longer active under current SID filings.
4. **Safety Verdict:**
   - **No automated or bulk inheritance should be executed without explicit, scheme-by-scheme cryptographic SID provenance.**
   - Sibling propagation is only safe when driven by a deterministic, human-audited mapping table derived from the official SID's *Plans & Options* table.

---

## 4. Evidence Archive

### 4.1 SQL Scripts Executed (Read-Only)
- `scratch/check_clean_amc.cjs` (Clean AMC group aggregation without cartesian joins)
- `scratch/audit_batch2a_reconciliation.cjs` (Pairwise metadata null/empty matrix and 8-record locator)
- `scratch/check_companion.cjs` (Categorical and plan-type analysis of 5,281 companion schemes)

### 4.2 Raw JSON Output Persisted
- Full dataset saved at `scratch/batch2a_raw_audit_output.json`
- AMC summary table saved at `scratch/clean_amc_stats.json`

---

## 5. Final Compliance Statement

- **Database Access:** 100% READ-ONLY against `mf_tracker_task4_isolated`.
- **Production Database:** `mf_tracker` was **NOT accessed or modified**.
- **Code Modifications:** **Zero lines of application code were changed**.
- **Data Integrity:** Zero values were fabricated, synthesized, estimated, or copied.
- **Status:** **COMPLETE AND RECONCILED.**
