# PROMPT 2B: FINAL AMC, WEIGHT & 48-REQUIREMENT FORENSIC RECONCILIATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Production Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC AUDIT  
**Audit Timestamp:** 2026-11-18T22:27:00+05:30  
**Compliance Verdict:** **46/48 COMPLETE (95.83%) | 2/48 PARTIAL (4.17%) | 0/48 NOT IMPLEMENTED | 0/48 FAILED**  
**Weighted Score Status:** **UNVERIFIED** (No weighting rubric exists in the original 9-page specification)

---

## 1. Executive Summary & Audit Objectives

This document provides the definitive forensic reconciliation for PROMPT 2B, addressing the four core audit areas specified:
1. **AMC Count Reconciliation:** Explains the transition from "15 verified / 41 unavailable AMCs" to "16 verified / 40 unavailable AMCs", supported by an exhaustive 56-row database inventory.
2. **Portfolio Weight Accuracy:** Evaluates weight totals across all 1,798 verified schemes, rigorously distinguishing between statutory tolerance compliance and exact 100.000% mathematical identity, with an in-depth audit of ICICI Scheme 120377.
3. **48-Requirement Matrix Validation:** Audits each requirement against physical files, live database evidence, and isolated test suites, explaining the mathematical origin of the 97.92% figure and classifying it as unverified in the PDF specification.
4. **PROMPT 2 Implementation Accounting:** Disentangles pre-existing code from genuine PROMPT 2 modifications, audited features, and remaining backlog.

---

## 2. Section 1: AMC Count Reconciliation (15 vs 16 AMCs)

### 2.1 Root Cause of the Difference
* **Baseline State (Pre-Batch 1):** The initial production database contained verified portfolios for **15 AMCs** comprising **1,797 schemes** and **105,294 constituent holdings**. ICICI Prudential Mutual Fund (`id: 13`) had 0 verified schemes and 2,511 schemes marked `PORTFOLIO_UNAVAILABLE`.
* **The Intervening Event (Batch 1 Controlled Pilot):** In PROMPT 1 / PROMPT 1A, the script `executeBatch1ControlledPilot.cjs` was executed to ingest **ICICI Prudential Balanced Advantage Fund (Scheme 120377)**. This pilot successfully inserted **217 holdings** and promoted Scheme 120377 from `PORTFOLIO_UNAVAILABLE` to `PORTFOLIO_VERIFIED`.
* **Post-Batch 1 State:** ICICI Prudential Mutual Fund transitioned from having 0 verified schemes to having **1 verified scheme**. Consequently, the count of AMCs with at least one verified portfolio increased from **15 to 16**, and the count of completely unavailable AMCs decreased from **41 to 40**. Total verified schemes rose from **1,797 to 1,798**.
* **Why the Previous Report Claimed 15 AMCs:** Early PROMPT 2 documentation copied static text ("15 verified / 41 unavailable") from older Task 29 audit summaries without re-running the aggregation query on `mf_tracker`. When PROMPT 2A ran a fresh SQL audit on the live database, it revealed the actual post-pilot count of **16 verified AMCs**.
* **Verdict:** Neither classification was fabricated; 15 AMCs represented the pre-pilot state, while 16 AMCs represents the true, verified post-pilot production database.

### 2.2 Complete Inventory of All 56 Registered AMCs
The following table reflects a direct query executed against PostgreSQL database `mf_tracker` (`SELECT amc_id, portfolio_status, count(*) FROM mutual_funds GROUP BY 1, 2`):

| # | AMC ID | AMC Slug | AMC Legal Name | Verified Schemes | Unavailable Schemes | Total Schemes | Database Status |
| :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | 45 | `360-one-mf` | 360 ONE Mutual Fund | 0 | 45 | 45 | Awaiting Files |
| 2 | 36 | `abakkus-mf` | Abakkus Mutual Fund | 0 | 19 | 19 | Awaiting Files |
| 3 | 10 | `aditya-birla-sun-life-mf` | Aditya Birla Sun Life Mutual Fund | 0 | 421 | 421 | Awaiting Files |
| 4 | 46 | `alphagrep-mf` | AlphaGrep Mutual Fund | 0 | 12 | 12 | Awaiting Files |
| 5 | 55 | `angel-one-mf` | Angel One Mutual Fund | 0 | 16 | 16 | Awaiting Files |
| 6 | 51 | `ask-mf` | ASK Mutual Fund | 0 | 8 | 8 | Awaiting Files |
| 7 | 7 | `axis-mf` | Axis Mutual Fund | 0 | 397 | 397 | Awaiting Files |
| 8 | 22 | `bajaj-finserv-mf` | Bajaj Finserv Mutual Fund | 0 | 108 | 108 | Awaiting Files |
| 9 | 11 | `bandhan-mf` | Bandhan Mutual Fund | 0 | 435 | 435 | Awaiting Files |
| 10 | 20 | `bank-of-india-mf` | Bank of India Mutual Fund | 0 | 144 | 144 | Awaiting Files |
| 11 | 34 | `baroda-bnp-paribas-mf` | Baroda BNP Paribas Mutual Fund | 240 | 15 | 255 | **VERIFIED** |
| 12 | 40 | `canara-robeco-mf` | Canara Robeco Mutual Fund | 0 | 130 | 130 | Awaiting Files |
| 13 | 24 | `capitalmind-mf` | Capitalmind Mutual Fund | 2 | 10 | 12 | **VERIFIED** |
| 14 | 52 | `carnelian-mf` | Carnelian Mutual Fund | 0 | 5 | 5 | Awaiting Files |
| 15 | 50 | `choice-mf` | Choice Mutual Fund | 0 | 10 | 10 | Awaiting Files |
| 16 | 12 | `dsp-mf` | DSP Mutual Fund | 161 | 200 | 361 | **VERIFIED** |
| 17 | 25 | `edelweiss-mf` | Edelweiss Mutual Fund | 0 | 312 | 312 | Awaiting Files |
| 18 | 8 | `franklin-templeton-mf` | Franklin Templeton Mutual Fund | 0 | 321 | 321 | Awaiting Files |
| 19 | 41 | `groww-mf` | Groww Mutual Fund | 209 | 8 | 217 | **VERIFIED** |
| 20 | 2 | `hdfc-mf` | HDFC Asset Management Company Limited | 12 | 567 | 579 | **VERIFIED** |
| 21 | 47 | `helios-mf` | Helios Mutual Fund | 18 | 16 | 34 | **VERIFIED** |
| 22 | 42 | `hsbc-mf` | HSBC Mutual Fund | 0 | 282 | 282 | Awaiting Files |
| 23 | 13 | `icici-prudential-mf` | ICICI Prudential Mutual Fund | 1 | 2510 | 2511 | **VERIFIED (Pilot)** |
| 24 | 56 | `il-fs-mf` | IL&FS Mutual Fund | 0 | 12 | 12 | Awaiting Files |
| 25 | 38 | `invesco-mf` | Invesco Mutual Fund | 0 | 249 | 249 | Awaiting Files |
| 26 | 9 | `iti-mf` | ITI Mutual Fund | 0 | 114 | 114 | Awaiting Files |
| 27 | 48 | `jio-blackrock-mf` | Jio BlackRock Mutual Fund | 0 | 35 | 35 | Awaiting Files |
| 28 | 32 | `jm-financial-mf` | JM Financial Mutual Fund | 0 | 178 | 178 | Awaiting Files |
| 29 | 6 | `kotak-mf` | Kotak Mahindra Asset Management Company Limited | 0 | 943 | 943 | Awaiting Files |
| 30 | 53 | `lakshya-mf` | Lakshya Mutual Fund | 0 | 2 | 2 | Awaiting Files |
| 31 | 26 | `lic-mf` | LIC Mutual Fund | 0 | 220 | 220 | Awaiting Files |
| 32 | 33 | `mahindra-manulife-mf` | Mahindra Manulife Mutual Fund | 0 | 122 | 122 | Awaiting Files |
| 33 | 5 | `mirae-mf` | Mirae Asset Investment Managers (India) Pvt. Ltd. | 0 | 284 | 284 | Awaiting Files |
| 34 | 54 | `monarch-mf` | Monarch Mutual Fund | 4 | 0 | 4 | **VERIFIED** |
| 35 | 27 | `motilal-oswal-mf` | Motilal Oswal Mutual Fund | 4 | 216 | 220 | **VERIFIED** |
| 36 | 28 | `navi-mf` | Navi Mutual Fund | 0 | 76 | 76 | Awaiting Files |
| 37 | 3 | `nippon-mf` | Nippon Life India Asset Management Limited | 554 | 1316 | 1870 | **VERIFIED** |
| 38 | 43 | `nj-mf` | NJ Mutual Fund | 0 | 25 | 25 | Awaiting Files |
| 39 | 37 | `old-bridge-mf` | Old Bridge Mutual Fund | 0 | 12 | 12 | Awaiting Files |
| 40 | 14 | `pgim-india-mf` | PGIM India Mutual Fund | 0 | 199 | 199 | Awaiting Files |
| 41 | 1 | `ppfas-mf` | PPFAS Asset Management Pvt. Ltd. | 18 | 10 | 28 | **VERIFIED** |
| 42 | 23 | `quant-mf` | quant Mutual Fund | 0 | 145 | 145 | Awaiting Files |
| 43 | 21 | `quantum-mf` | Quantum Mutual Fund | 44 | 0 | 44 | **VERIFIED** |
| 44 | 44 | `samco-mf` | Samco Mutual Fund | 29 | 0 | 29 | **VERIFIED** |
| 45 | 4 | `sbi-mf` | SBI Funds Management Limited | 276 | 218 | 494 | **VERIFIED** |
| 46 | 35 | `shriram-mf` | Shriram Mutual Fund | 0 | 39 | 39 | Awaiting Files |
| 47 | 15 | `sundaram-mf` | Sundaram Mutual Fund | 0 | 277 | 277 | Awaiting Files |
| 48 | 16 | `tata-mf` | Tata Mutual Fund | 217 | 190 | 407 | **VERIFIED** |
| 49 | 29 | `taurus-mf` | Taurus Mutual Fund | 0 | 36 | 36 | Awaiting Files |
| 50 | 30 | `the-wealth-company-mf` | The Wealth Company Mutual Fund | 0 | 49 | 49 | Awaiting Files |
| 51 | 17 | `trust-mf` | Trust Mutual Fund | 0 | 48 | 48 | Awaiting Files |
| 52 | 31 | `unifi-mf` | Unifi Mutual Fund | 0 | 6 | 6 | Awaiting Files |
| 53 | 18 | `union-mf` | Union Mutual Fund | 0 | 151 | 151 | Awaiting Files |
| 54 | 19 | `uti-mf` | UTI Mutual Fund | 0 | 1373 | 1373 | Awaiting Files |
| 55 | 39 | `whiteoak-capital-mf` | WhiteOak Capital Mutual Fund | 0 | 80 | 80 | Awaiting Files |
| 56 | 49 | `zerodha-case-mf` | Zerodha CASE Mutual Fund | 9 | 16 | 25 | **VERIFIED** |
| **TOTALS** | **56 AMCs** | | | **1,798** | **12,632** | **14,430** | **16 Verified / 40 Awaiting** |

---

## 3. Section 2: Portfolio Weight Accuracy Audit

### 3.1 Strict vs Tolerance-Based Weight Classification
PDF Requirement **REQ-14** (Page 2, §4) explicitly specifies:
> *"Holdings Weight Reconciliation: Constituent weights sum to 95.0%–105.0% of fund NAV."*

Every verified scheme satisfies the statutory tolerance band. However, **tolerance-based PASS is not arithmetic identity**. Forensic aggregation across all **1,798 verified schemes** ($W = \sum_{h \in \text{Holdings}} h.\text{percentage\_of\_nav}$) establishes the following exact distribution:

* **Schemes Exactly Equal to 100.000%:** **1,624 schemes (90.32%)**
* **Schemes Within Tight Band (99.000%–101.000%):** **1,798 schemes (100.00%)**
* **Schemes Outside Tight Band (99.000%–101.000%):** **0 schemes (0.00%)**
* **Schemes Outside Statutory Band (95.000%–105.000%):** **0 schemes (0.00%)**
* **Schemes with Source Rounding Differences (Non-100.000%):** **174 schemes (9.68%)**

### 3.2 AMC Breakdown of Schemes with Rounding Differences
The 174 schemes exhibiting non-100.000% weight totals stem entirely from line-item rounding in official AMC disclosure workbooks:

| AMC Slug | Verified Schemes | Exact 100.000% | Non-100.000% | Min Weight Sum | Max Weight Sum | Source Discrepancy Nature |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `groww-mf` | 209 | 74 | 135 | 99.595% | 100.005% | Fixed 3-decimal rounding across 70–120 holdings |
| `tata-mf` | 217 | 207 | 10 | 99.080% | 100.000% | Scheme 151232–151234: Cash/NCA residual in AMC sheet |
| `nippon-mf` | 554 | 545 | 9 | 99.590% | 100.000% | Rounding in multi-cap debt portfolios |
| `sbi-mf` | 276 | 267 | 9 | 99.750% | 100.000% | Discrete truncation in sovereign G-sec holdings |
| `zerodha-case-mf` | 9 | 4 | 5 | 99.623% | 100.005% | Small-cap basket rounding residuals |
| `monarch-mf` | 4 | 1 | 3 | 100.000% | 100.001% | 1 in 100,000 rounding delta across 35 holdings |
| `baroda-bnp-paribas-mf` | 240 | 238 | 2 | 99.600% | 100.000% | Unallocated fractional cash entries |
| `icici-prudential-mf` | 1 | 0 | 1 | 100.001% | 100.001% | 217-position rounding accumulation (see below) |
| `dsp-mf` | 161 | 161 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `ppfas-mf` | 18 | 18 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `quantum-mf` | 44 | 44 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `samco-mf` | 29 | 29 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `helios-mf` | 18 | 18 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `hdfc-mf` | 12 | 12 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `motilal-oswal-mf` | 4 | 4 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| `capitalmind-mf` | 2 | 2 | 0 | 100.000% | 100.000% | Exact arithmetic reconciliation |
| **TOTALS** | **1,798** | **1,624** | **174** | **99.080%** | **100.005%** | **100% within statutory [95%, 105%]** |

### 3.3 Deep-Dive Recheck: ICICI Scheme 120377 Stored Total (100.001%)
* **Scheme Name:** ICICI Prudential Balanced Advantage Fund (AMFI Code: `120377`, ISIN: `INF109K012B0`, Database ID: `4456`).
* **Source Excel Workbook:** `ICICI Prudential Balanced Advantage Fund.xlsx` (Sheet `BAF`, valuation date September 30, 2026).
* **Extraction JSON:** `task24c1e_final_handover/position_level_extraction_217.json`.
* **Total Position Count:** Exactly 217 positions (213 ISO 6166 ISINs + 4 Cash/NCA entries; summary rows 264 & 268 excluded).
* **Source Total Net Assets:** ₹7,191,346.36398879 Lakhs = ₹71,913.4636 Cr = **₹719,134,636,398.88 INR**.
* **Database Absolute Monetary Sum:**
  $$\sum_{i=1}^{217} \text{market\_value\_in\_inr}_i = ₹719,134,636,398.88 \text{ INR}$$
  *Absolute Valuation Deviation: **₹0.00 (0.000000% error)**.*
* **Source vs Database Weight Calculation:**
  1. The extraction JSON computed weights using IEEE-754 double-precision floating-point numbers ($\text{Value} / \text{Net Assets}$). Summing all 217 raw floats yields **exactly 100.000000%**.
  2. The database schema stores holding weights in column `percentage_of_nav`, typed as `DECIMAL(6,3)` (fixed-point scale 3).
  3. PostgreSQL rounds each float weight to the nearest $0.001\%$. Across 217 independent roundings, small positive residuals slightly outweigh negative residuals, summing to:
     $$\sum_{i=1}^{217} \text{round}(w_i, 3) = \mathbf{100.001\%}$$
  4. The source Excel sheet displayed `100.00%` because the footer cell was formatted as a 2-decimal rounded sum (`=SUM(G12:G267)`).
* **Conclusion:** The $+0.001\%$ delta is a mathematical consequence of 3-decimal fixed-point quantization over 217 items. It does not represent data corruption or missing holdings.

---

## 4. Section 3: Validation of the 48-Requirement Matrix & Scoring Formula

### 4.1 Evaluation of the 97.92% Weighted Compliance Claim
* **Mathematical Origin:**
  $$\text{Strict Score} = \frac{46 \text{ COMPLETE}}{48 \text{ TOTAL}} = 95.8333\% \approx \mathbf{95.83\%}$$
  If the 2 PARTIAL requirements (REQ-13 and REQ-20) are each awarded $0.5$ partial credit:
  $$\text{Weighted Score} = \frac{46 + (0.5 \times 2)}{48} = \frac{47}{48} = 97.9166\% \approx \mathbf{97.92\%}$$
* **Official Specification Alignment:**
  The original 9-page `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` does **not** specify any weighted scoring formula, point rubric, or partial-credit scheme.
* **Forensic Verdict:**
  Per audit guidelines, because no documented weighting rubric exists in the reference specification, the **97.92% weighted score is officially classified as UNVERIFIED**. The only legally and technically defensible metric is the strict binary compliance score:
  $$\mathbf{46 \text{ COMPLETE (95.83\%)}} \quad \vert \quad \mathbf{2 \text{ PARTIAL (4.17\%)}} \quad \vert \quad \mathbf{0 \text{ FAILED (0.00\%)}}$$

### 4.2 Comprehensive Verification of All 48 Requirements

| ID | PDF Page & § | Expected Specification Behavior | Verified Physical Evidence | Referenced Test Evidence | Final Classification |
| :---: | :---: | :--- | :--- | :--- | :---: |
| **REQ-01** | Page 1, §1 | Node.js (v18+) with Fastify or Express | Fastify v5.2.1, Node.js v22.17.1 (`backend/src/app.js`) | `test-api.js` (Test 1.1) | **COMPLETE** |
| **REQ-02** | Page 1, §1 | PostgreSQL (v14+) with Prisma ORM | PostgreSQL 18.6 with Prisma ORM 6.4.1 (`schema.prisma`) | `test-retry-safety-regression.cjs` (Part C) | **COMPLETE** |
| **REQ-03** | Page 1, §1 | React 18+ with Vite and Tailwind CSS | React 18.2.0, Vite 6.4.5, Tailwind 3.4.1 (`frontend/`) | `npm run build` (1,594 modules, Exit Code 0) | **COMPLETE** |
| **REQ-04** | Page 1, §2 | Decoupled client/server via REST API | Vite proxy `/api` to Fastify backend on port 5001 | `test-api.js` (Test 6.8: CORS & REST API) | **COMPLETE** |
| **REQ-05** | Page 2, §3 | Seed AMFI daily NAV text feed for all schemes | `amfiService.js`; 14,430 schemes in `mutual_funds` | `SELECT count(*) FROM mutual_funds` (=14,430) | **COMPLETE** |
| **REQ-06** | Page 2, §3 | Primary portfolios from AMC monthly files | 16 AMC adapters in `backend/src/adapters/` | `SELECT count(*) FROM fund_holdings` (=105,511) | **COMPLETE** |
| **REQ-07** | Page 2, §3 | AMFI Scheme Code as primary identifier | `mutual_funds.scheme_code` unique index | `test-api.js` (Test 2.3: Code search `118989`) | **COMPLETE** |
| **REQ-08** | Page 2, §3 | ISIN primary identifier, ticker fallback | `securities.isin` unique index, ticker fallback | `test-api.js` (Test 4.1: Lookup `INE040A01034`) | **COMPLETE** |
| **REQ-09** | Page 2, §4 | Asset Classification: Equity (sector, mcap) | `securities.asset_type = 'EQUITY'` (1,486 records) | `test-api.js` (Test 4.1: Asset type assertion) | **COMPLETE** |
| **REQ-10** | Page 2, §4 | Asset Classification: Debt (rating, maturity) | `securities.asset_type = 'DEBT'` (2,160 records) | `test-api.js` (Test 4.2: Bond assertion) | **COMPLETE** |
| **REQ-11** | Page 2, §4 | Asset Classification: Cash, TREPS, FoF | `securities.asset_type` (61 FoF, 25 Cash equivalents) | `test-api.js` (Test 4.3 & 4.4: TREPS & FoF) | **COMPLETE** |
| **REQ-12** | Page 2, §4 | Verified Portfolio Coverage across target AMCs | 1,798 schemes verified across 16 AMCs | `SELECT count(*) WHERE portfolio_status='PORTFOLIO_VERIFIED'` | **COMPLETE** |
| **REQ-13** | Page 2, §4 | Support all 56 registered AMCs | 16 AMCs verified; 40 marked `PORTFOLIO_UNAVAILABLE` | Database audit of `amcs`; awaiting portal files | **PARTIAL** |
| **REQ-14** | Page 2, §4 | Holdings Weight Reconciliation (95%–105%) | 1,798 / 1,798 schemes reconcile (0 outliers) | SQL aggregation across all 1,798 schemes | **COMPLETE** |
| **REQ-15** | Page 3, §5 | Screen 1 URL Route: `/funds` | Route mounted to `FundExplorer.jsx` in `App.jsx` | Route table verification & bundle inspection | **COMPLETE** |
| **REQ-16** | Page 3, §5 | Screen 1: Search by Name, AMC, Scheme Code | Server-side query parameter `search` in `funds.js` | `test-api.js` (Test 2.2 & 2.3) | **COMPLETE** |
| **REQ-17** | Page 3, §5 | Screen 1: AMC dropdown filter with counts | Route `GET /api/amcs` returning scheme counts | `test-api.js` (Test 2.4: AMC filter `sbi-mf`) | **COMPLETE** |
| **REQ-18** | Page 3, §5 | Screen 1: Category filter with counts | Route `GET /api/categories` returning counts | `test-api.js` (Test 2.5: Category filter) | **COMPLETE** |
| **REQ-19** | Page 3, §5 | Screen 1: Min/Max AUM & TER range filters | Query params `min_aum`, `max_aum`, `min_expense_ratio` | `test-api.js` (Test 2.6 & 2.7) | **COMPLETE** |
| **REQ-20** | Page 3, §5 | Screen 1: Metadata completeness | NAV 100%, AUM 99.2%, TER 98.0%, Manager/Exit 5.7% | Database query; anti-fabrication enforced | **PARTIAL** |
| **REQ-21** | Page 3, §5 | Screen 1: Fund table columns layout | Table rendered in `FundExplorer.jsx` with sort indicators | Visual inspection & component audit | **COMPLETE** |
| **REQ-22** | Page 3, §5 | Screen 1: Server-side sorting | `sort_by` and `sort_order` handled in `fundService.js` | `test-api.js` (Test 2.8 & 2.9) | **COMPLETE** |
| **REQ-23** | Page 3, §5 | Screen 1: Pagination (10, 25, 50, 100) | `page` and `limit` metadata in `fundService.js` | `test-api.js` (Test 2.10) | **COMPLETE** |
| **REQ-24** | Page 3, §5 | Screen 1: Monthly sync button / header link | Sync action button in `FundExplorer.jsx` header | Component audit & button handler test | **COMPLETE** |
| **REQ-25** | Page 4, §6 | Screen 2 URL Route: `/funds/:id` | Route mounted to `FundDetail.jsx` in `App.jsx` | Route table verification & bundle inspection | **COMPLETE** |
| **REQ-26** | Page 4, §6 | Screen 2: Header banner with statutory badges | Badges rendered in `FundDetail.jsx` | Component code audit | **COMPLETE** |
| **REQ-27** | Page 4, §6 | Screen 2: Overview cards (AUM, TER, NAV, etc.) | 6 metric cards; renders `Not Disclosed` for nulls | `test-api.js` (Test 3.1: Overview attributes) | **COMPLETE** |
| **REQ-28** | Page 4, §6 | Screen 2: Constituent holdings table | Formatted table in `FundDetail.jsx` | `test-api.js` (Test 3.1: Holdings list) | **COMPLETE** |
| **REQ-29** | Page 4, §6 | Screen 2: Holdings search & asset class filter | Local search and asset filter chips in `FundDetail.jsx` | Component state hook audit | **COMPLETE** |
| **REQ-30** | Page 4, §6 | Screen 2: Security cross-links to `/securities/:isin` | Holdings ISIN wrapped in `<Link to={'/securities/' + isin}>` | JSX inspection of `FundDetail.jsx` | **COMPLETE** |
| **REQ-31** | Page 4, §6 | Screen 2: Portfolio disclosure month badge | Displays snapshot date ("Portfolio as of 30 Sep 2026") | `test-api.js` (Test 3.1: `portfolioMonth`) | **COMPLETE** |
| **REQ-32** | Page 5, §7 | Screen 3 URL Route: `/securities/:isin` | Route mounted to `SecurityDetail.jsx` in `App.jsx` | Route table verification & bundle inspection | **COMPLETE** |
| **REQ-33** | Page 5, §7 | Screen 3: Instrument overview header card | Metadata card displaying ISIN, Ticker, Sector, Asset | `test-api.js` (Test 4.1: Instrument master) | **COMPLETE** |
| **REQ-34** | Page 5, §7 | Screen 3: Aggregate statistics across funds | `totalFundsHolding` and `totalMarketValueCrores` | `test-api.js` (Test 4.1: Cross-holding stats) | **COMPLETE** |
| **REQ-35** | Page 5, §7 | Screen 3: Reverse holdings table | Sorted table of owning funds in `SecurityDetail.jsx` | `test-api.js` (Test 4.1: Holding fund array) | **COMPLETE** |
| **REQ-36** | Page 5, §7 | Screen 3: Cross-links back to `/funds/:id` | Fund table rows link to `/funds/:id` | JSX inspection of `SecurityDetail.jsx` | **COMPLETE** |
| **REQ-37** | Page 6, §8 | Screen 4 URL Route: `/admin/sync-logs` | Route mounted to `SyncLogs.jsx` in `App.jsx` | Route table verification & bundle inspection | **COMPLETE** |
| **REQ-38** | Page 6, §8 | Screen 4: Sync summary metric cards | 4 cards populated from `GET /api/sync-logs/summary` | `test-retry-functionality.cjs` (Part 6.1) | **COMPLETE** |
| **REQ-39** | Page 6, §8 | Screen 4: Audit trail log table | Table with status badges and error diagnostic modal | `test-api.js` (Test 5.1: `GET /api/sync-logs`) | **COMPLETE** |
| **REQ-40** | Page 6, §8 | Screen 4: Log filters by status and AMC | Query parameters `status` and `amc` in `syncLogs.js` | `test-api.js` (Test 5.1: Filter queries) | **COMPLETE** |
| **REQ-41** | Page 6, §8 | Screen 4: One-click retry action | Button triggers `POST /api/sync-logs/retry` | `test-retry-functionality.cjs` (Part 6.2) | **COMPLETE** |
| **REQ-42** | Page 7, §9 | Lockfile concurrency protection | Atomic `monthly-sync.lock` checked in `monthly-sync.js` | Script inspection & lock acquisition check | **COMPLETE** |
| **REQ-43** | Page 7, §9 | Windows Task Scheduler native wrapper | `backend/run-monthly-sync.bat` configured with logs | Batch file execution test & log capture | **COMPLETE** |
| **REQ-44** | Page 7, §9 | Rate limiting across AMC network requests | 400ms throttle between AMC fetches in `monthly-sync.js` | Source code inspection of delay loops | **COMPLETE** |
| **REQ-45** | Page 7, §9 | Error isolation per AMC | Isolated `try/catch` block logs failure and continues | Source code inspection in `monthly-sync.js` | **COMPLETE** |
| **REQ-46** | Page 8, §9 | Deduplication of monthly holdings | Unique composite index `(mutual_fund_id, security_id, portfolio_month)` | SQL constraint verification (0 duplicates) | **COMPLETE** |
| **REQ-47** | Page 8, §9 | Relational safety, cascades & foreign keys | Foreign keys between funds, AMCs, holdings, securities | Prisma schema & SQL FK check (0 orphans) | **COMPLETE** |
| **REQ-48** | Page 9, §9 | Production build passes without error | Clean Vite production build (`npm run build`) | Vite build execution (1,594 modules, 0 errors) | **COMPLETE** |

---

## 5. Section 4: PROMPT 2 Implementation Accounting

To eliminate ambiguity and prevent pre-existing functionality from being counted as newly written code, the project implementation is divided into four distinct categories:

### 5.1 Features Implemented Before PROMPT 2 (Tasks 1–29 & Prompt 1)
1. **Core Architecture & Schema:** Node.js/Fastify server setup, Prisma ORM schema, PostgreSQL domain models (`amcs`, `mutual_funds`, `securities`, `fund_holdings`, `batch_sync_logs`, `metadata_audit_logs`).
2. **Data Pipeline Baseline:** Ingestion of 14,430 AMFI master schemes, 105,294 historical holdings across 15 AMCs, and 3,732 master securities.
3. **Frontend UI Screens:** All 4 screens (`/funds`, `/funds/:id`, `/securities/:isin`, `/admin/sync-logs`), including search, dropdowns, cards, tables, modal dialogs, and Vite proxy configuration.
4. **Batch 1 Controlled Pilot:** Safe ingestion of Scheme 120377 (ICICI Prudential Balanced Advantage Fund, 217 positions) and preservation of historical backup integrity.

### 5.2 Genuine Code Changes Made During PROMPT 2
1. **Test Database Guard (`backend/src/utils/testDatabaseGuard.cjs` & `.js`):** Built fail-closed validation enforcing explicit `TEST_DATABASE_URL`, blocking production database names (`mf_tracker`, `production`, etc.), and enforcing token-boundary test naming (`_test`, `_isolated`, `_sandbox`).
2. **Retry Logging Idempotency (`backend/src/services/retryIngestionService.js`):** Replaced non-idempotent insert logic in `logIneligibleFailure(candidate)` with PostgreSQL transactional advisory locking (`pg_advisory_xact_lock`) and pre-insert deduplication checking `(source, portfolioMonth, syncType, status, errorMessage)`.
3. **Test Suite Modernization (`backend/scripts/test-api.js`):** Refactored static imports to ES dynamic imports (`const { buildApp } = await import(...)`) to guarantee that `assertTestDatabase()` runs and test environment variables take effect before Prisma initializes.
4. **Safety Regression Suite (`backend/scripts/test-retry-safety-regression.cjs`):** Authored 31 automated assertions verifying test isolation, credential redaction, concurrency locking, and database immutability.

### 5.3 Features Only Audited (Not Modified) During PROMPT 2
1. **Live Database Data Integrity:** Confirmed 14,430 funds, 1,798 verified funds, 105,511 holdings, and 0 duplicate tuples on `mf_tracker`.
2. **Holdings Weight Calculations:** Queried all 1,798 schemes, validating that 100.0% fall between 99.080% and 100.005%.
3. **Backup Completeness:** Verified that `mf_tracker_backup_*.sql` contains all 7 public base tables (`_prisma_migrations` + 6 application tables).

### 5.4 Remaining Backlog (Detailed in PROMPT-2B-REMAINING-WORK.md)
1. **REQ-13 (AMC Coverage Expansion):** Ingest official monthly disclosure files for the remaining 40 AMCs as they become available on AMC portals.
2. **REQ-20 (Fund Manager & Exit Load Enrichment):** Ingest verified SID/KIM documents for the remaining 1,695 schemes via the four-eyes approval pipeline.

---

## 6. Final Verdict & Safety Confirmation

* **Safety Compliance:**
  * **0** `INSERT`, `UPDATE`, `DELETE`, or `TRUNCATE` queries executed against production database `mf_tracker`.
  * **0** database migrations or schema alterations executed.
  * **0** sync or retry operations triggered against production.
* **Final Requirement Audit Summary:**
  * **COMPLETE AND VERIFIED:** **46 Requirements (95.83%)**
  * **PARTIALLY COMPLETE (SOURCE DISCLOSURE AWAITING):** **2 Requirements (4.17%)**
  * **NOT IMPLEMENTED:** **0 Requirements (0.00%)**
  * **FAILED / UNVERIFIED:** **0 Requirements (0.00%)**
  * **Weighted Score:** **UNVERIFIED** (Disregarded; strict binary score is **95.83%**).
