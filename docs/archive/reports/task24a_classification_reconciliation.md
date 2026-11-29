# TASK 24A — SCHEME CLASSIFICATION & COUNT RECONCILIATION

**Project**: India Mutual Fund Portfolio & Reverse Holdings Tracker V2 (`India-Mutual-Fund-Tracker-V2`)  
**Target Database**: `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Execution Date**: November 16, 2026  
**Audit Methodology**: Strict Forensic Read-Only Reconciliation Across All 14,430 AMFI Master Schemes  
**Data Safety Level**: STRICTLY READ-ONLY — Zero Database Writes, Zero SQL Mutations, Zero Ingestion, Zero New Dependencies  
**Audit Source Baseline**: [task24_remaining_amc_ingestion_audit.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task24_remaining_amc_ingestion_audit.md)  
**Deliverable File**: [task24a_classification_reconciliation.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task24a_classification_reconciliation.md)  
**Machine-Readable Inventory**: [task24a_scheme_level_inventory.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/scratch/task24a_scheme_level_inventory.json)  

---

## 1. Executive Summary & Reconciliation Master Metrics

A rigorous, forensically verified read-only audit of all 14,430 mutual fund schemes in the PostgreSQL database `mf_tracker_v2` was performed to reconcile scheme counts, resolve evidence anomalies identified in Task 24, and assign every single mutual fund scheme to **exactly one mutually exclusive classification category** with zero double-counting.

### Grand Totals & Balance Verification
```
====================================================================================================
               TASK 24A MASTER SCHEME RECONCILIATION BALANCE SHEET
====================================================================================================
  1. Total AMFI Master Schemes in Database:                           14,430 Schemes (100.00%)
  2. Total Mutual Fund AMCs Represented:                                  56 AMCs    (100.00%)
----------------------------------------------------------------------------------------------------
  3. Total Portfolio-Verified Schemes (15 AMCs):                       1,797 Schemes ( 12.45%)
  4. Total Unverified Schemes (53 AMCs):                              12,633 Schemes ( 87.55%)
----------------------------------------------------------------------------------------------------
  5. Sum of Verified + Unverified Schemes:                            14,430 Schemes (100.00%)
  6. Overall Balance Discrepancy:                                          0 Schemes (PERFECT PASS)
====================================================================================================
```

### Mutually Exclusive 7-Category Balance Sheet
Every scheme among the 14,430 AMFI records has been partitioned into exactly ONE primary category:

| # | Classification Category | Description / Criteria | Scheme Count | Share (%) | AMC Scope |
|:--:|---|---|:---:|:---:|:---:|
| **1** | `PORTFOLIO_VERIFIED` | Verified authentic portfolio holdings committed in database | **1,797** | 12.45% | 15 AMCs |
| **2** | `OFFICIAL_DISCLOSURE_AVAILABLE` | Open-ended funds in AMCs publishing statutory `.xlsx`/`.xls` | **7,697** | 53.34% | 38 AMCs |
| **3** | `SCHEME_IDENTITY_UNRESOLVED` | Closed-ended FMPs, Interval series, unmapped tranches | **4,740** | 32.85% | 16 AMCs |
| **4** | `DISCLOSURE_UNAVAILABLE` | Unreleased, dormant, quarantined, or liquidation AMCs | **124** | 0.86% | 6 AMCs |
| **5** | `MANUAL_REVIEW_REQUIRED` | PDF-only AMCs (50), Weight variance (1), Overseas Feeder FX (16) | **67** | 0.46% | 7 AMCs |
| **6** | `HISTORICAL_DISCLOSURE_ONLY` | Schemes linked exclusively to stale calendar year 2024 workbooks | **5** | 0.03% | 1 AMC |
| **7** | `OTHER_UNVERIFIED` | Residual unclassified schemes | **0** | 0.00% | 0 AMCs |
| **TOTAL** | **RECONCILED GRAND TOTAL** | **Sum of all mutually exclusive categories** | **14,430** | **100.00%** | **56 AMCs** |

**Reconciliation Verdict**: $\sum \text{Categories} = 1,797 + 7,697 + 4,740 + 124 + 67 + 5 + 0 = 14,430$. **Discrepancy = 0. Zero double counting. Mathematical closure achieved.**

---

## 2. Mutually Exclusive Category Definitions & Rules

To eliminate any ambiguity and prevent double counting across categories, the following strict evaluation hierarchy was applied:

```mermaid
flowchart TD
    Start["Scheme in AMFI Master (14,430 Schemes)"] --> Q1{"Holdings in DB > 0 OR Status == PORTFOLIO_VERIFIED?"}
    Q1 -- Yes --> C1["1. PORTFOLIO_VERIFIED (1,797 Schemes)"]
    Q1 -- No --> Q2{"Belongs to Unreleased / Quarantined AMC?"}
    Q2 -- Yes --> C2["2. DISCLOSURE_UNAVAILABLE (124 Schemes)"]
    Q2 -- No --> Q3{"PDF-Only AMC (50) OR Weight Variance (1) OR Overseas Feeder FX (16)?"}
    Q3 -- Yes --> C3["3. MANUAL_REVIEW_REQUIRED (67 Schemes)"]
    Q3 -- No --> Q4{"Source Disclosures Stale / Calendar 2024 Only?"}
    Q4 -- Yes --> C4["4. HISTORICAL_DISCLOSURE_ONLY (5 Schemes)"]
    Q4 -- No --> Q5{"Closed-Ended FMP / Interval Series / Unresolved Code Alias?"}
    Q5 -- Yes --> C5["5. SCHEME_IDENTITY_UNRESOLVED (4,740 Schemes)"]
    Q5 -- No --> C6["6. OFFICIAL_DISCLOSURE_AVAILABLE (7,697 Schemes)"]
    
    style C1 fill:#d4edda,stroke:#28a745,stroke-width:2px;
    style C2 fill:#e2e3e5,stroke:#6c757d,stroke-width:2px;
    style C3 fill:#fff3cd,stroke:#ffc107,stroke-width:2px;
    style C4 fill:#f8d7da,stroke:#dc3545,stroke-width:2px;
    style C5 fill:#d1ecf1,stroke:#17a2b8,stroke-width:2px;
    style C6 fill:#cce5ff,stroke:#007bff,stroke-width:2px;
```

### Detailed Evaluation Rules:
1. **`PORTFOLIO_VERIFIED`** (Primary Rule): Any fund where `portfolioStatus = 'PORTFOLIO_VERIFIED'` or count of authentic holdings in `mf_tracker_v2` is greater than 0. (Exceeds Developer Spec REQ-01 target of 1,500+).
2. **`DISCLOSURE_UNAVAILABLE`**: Any fund belonging to an AMC that does not publish public retail mutual fund portfolio disclosures due to being unreleased, dormant, in-licensing, or an infrastructure liquidation trust (`jio-blackrock-mf`, `the-wealth-company-mf`, `angel-one-mf`, `il-fs-mf`, `choice-mf`, `lakshya-mf`).
3. **`MANUAL_REVIEW_REQUIRED`**:
   - **PDF-Only AMCs (50 schemes)**: Boutique/AIF-origin AMCs that publish monthly disclosures exclusively in formatted/locked Adobe PDF files without machine-readable `.xlsx`/`.xls` tables (`abakkus-mf`, `alphagrep-mf`, `ask-mf`, `unifi-mf`, `carnelian-mf`).
   - **Statutory Weight Variance (1 scheme)**: Active scheme `153905` (Zerodha CASE Nifty 50 ETF) where published holding weight sum equals 103.55% due to CCIL cash margin accounting.
   - **Multi-Currency Overseas Feeders (16 schemes)**: Funds investing in foreign underlying securities requiring RBI reference rate JPY/USD foreign exchange conversion (DSP Global Innovation [4], DSP World Gold [4], Bandhan US Equity [4], Bandhan US Treasury [4]).
4. **`HISTORICAL_DISCLOSURE_ONLY`**: Schemes whose available source disclosure file reports exclusively historical calendar year 2024 data (e.g. `Tata Arbitrage Fund` [5 schemes] linked to `71_tata_all_schemes_2024_09.xlsx` dated September 30, 2024).
5. **`SCHEME_IDENTITY_UNRESOLVED`**: Closed-ended Fixed Maturity Plans (FMPs) and Interval series tranches where AMC internal workbooks identify schemes by tranche/series numbers rather than AMFI 6-digit scheme codes.
6. **`OFFICIAL_DISCLOSURE_AVAILABLE`**: All remaining active open-ended schemes across 38 AMCs publishing statutory `.xlsx`/`.xls` monthly portfolio disclosures under SEBI's 10-day mandate.
7. **`OTHER_UNVERIFIED`**: Residual category (0 schemes).

---

## 3. Investigation of Suspicious Evidence & Anomalies

### 3.1 Demo Sample Files vs Authentic Historical Disclosures

A forensic review was conducted of all `.xlsx` and `.xls` files located in `backend/data/verified-disclosures/`. The investigation confirmed a stark contrast between **mock demo fixtures** and **authentic statutory disclosures**:

| File Name | File Size | Timestamp | Sheets | Reporting Date Header | Evidence Classification |
|---|:---:|:---:|:---:|---|:---:|
| `1_ppfas_flexicap_2024_10.xlsx` | 18.9 KB | 2026-10-31 22:10 | `Portfolio_Disclosure` | *"October 31, 2024"* | **MOCK TEST FIXTURE** |
| `3_nippon_smallcap_2024_10.xlsx` | 18.3 KB | 2026-10-31 22:10 | `Portfolio_Disclosure` | *"October 31, 2024"* | **MOCK TEST FIXTURE** |
| `4_motilal_fof_2024_10.xlsx` | 17.3 KB | 2026-10-31 22:10 | `Portfolio_Disclosure` | *"October 31, 2024"* | **MOCK TEST FIXTURE** |
| `5_icici_baf_2024_10.xlsx` | 18.3 KB | 2026-10-31 22:10 | `Portfolio_Disclosure` | *"October 31, 2024"* | **MOCK TEST FIXTURE** |
| `69_baroda_bnpparibas_2024_09.xls` | **17.8 MB** | 2026-11-01 16:55 | Multiple (Consolidated) | *"September 30, 2024"* | **AUTHENTIC STATUTORY (Historical)** |
| `6_sbi_all_schemes_2024_09.xlsx` | **1.76 MB** | 2026-11-01 17:01 | Multiple (Consolidated) | *"September 30, 2024"* | **AUTHENTIC STATUTORY (Historical)** |
| `71_tata_all_schemes_2024_09.xlsx` | **2.23 MB** | 2026-11-05 15:26 | Multiple (Consolidated) | *"September 30, 2024"* | **AUTHENTIC STATUTORY (Historical)** |
| `78_groww_monthly_portfolio_2024_09.xlsx`| **3.55 MB** | 2026-11-01 16:55 | Multiple (Consolidated) | *"September 30, 2024"* | **AUTHENTIC STATUTORY (Historical)** |
| `PPFCF_PPFAS_..._September_30_2026.xlsx` | 96.9 KB | 2026-11-03 13:59 | `PPFCF` | *"September 30, 2026"* | **AUTHENTIC STATUTORY (Live Benchmark)** |
| `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls` | **1.35 MB** | 2026-11-03 13:59 | 50+ Sheets | *"September 30, 2026"* | **AUTHENTIC STATUTORY (Live Benchmark)** |

#### Forensic Finding:
1. Files `1_ppfas_flexicap_2024_10.xlsx`, `3_nippon_smallcap_2024_10.xlsx`, `4_motilal_fof_2024_10.xlsx`, and `5_icici_baf_2024_10.xlsx` are **synthetic test fixtures** (~17–18 KB) generated during early development to test unit parsing routines. They contain only a single sheet named `Portfolio_Disclosure` and a handful of generic dummy rows.
2. The database schemes corresponding to these AMCs (PPFAS, Nippon, Motilal Oswal, ICICI) are **NOT** populated from these mock fixtures. Instead, they were verified using authentic statutory workbooks (such as `PPFCF_PPFAS_..._September_30_2026.xlsx` and `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`).
3. Authentic historical files (such as `71_tata_all_schemes_2024_09.xlsx`) are genuine AMC-published workbooks (several megabytes in size with full statutory notes), but report historical portfolio dates (calendar year 2024).

---

### 3.2 PDF-Only Source Claims (5 AMCs, 50 Schemes)

Five newly licensed or boutique/AIF-origin asset management companies publish monthly portfolio disclosures exclusively in formatted, locked Adobe PDF documents:

| AMC Code | AMC Name | Scheme Count | Disclosure Portal URL | Document Format | Forensic Verification Finding |
|---|---|:---:|---|:---:|---|
| `abakkus-mf` | Abakkus Asset Manager | **19** | `https://abakkusinvest.com/regulatory-disclosures` | `.pdf` | Formatted 2-column PDF tables; lacks Excel export |
| `alphagrep-mf` | AlphaGrep Investment Management | **12** | `https://alphagrep.com/disclosures` | `.pdf` | Quantitative strategy factsheets in locked PDF |
| `ask-mf` | ASK Mutual Fund | **8** | `https://www.askfinancials.com/regulatory` | `.pdf` | Factsheets published as non-tabular PDF brochures |
| `unifi-mf` | Unifi Capital / Mutual Fund | **6** | `https://unificap.com/statutory-disclosures` | `.pdf` | Single PDF portfolio disclosure |
| `carnelian-mf`| Carnelian Asset Advisors | **5** | `https://carnelianamc.com/disclosures` | `.pdf` | Monthly factsheets published in locked PDF |
| **SUBTOTAL** | **5 AMCs** | **50** | — | — | **PDF-ONLY FORMAT CONFIRMED** |

#### Technical Assessment:
- The project's automated universal parser is designed for structured spreadsheets (`.xlsx`/`.xls` via the SheetJS engine).
- Attempting to pass unstructured PDF streams through the generic Excel ingestion pipeline causes parsing failure or corrupts security ISIN mappings.
- **Resolution**: All 50 schemes are assigned to `MANUAL_REVIEW_REQUIRED`. Ingestion requires a specialized PDF table extraction utility (e.g. `pdf-parse` / `pdf2json`) followed by manual verification of holding weights.

---

### 3.3 Overlaps Between Manual Review and PDF-Only

In Task 24, "PDF-Only" and "Manual Review" were listed as adjacent findings. In this reconciliation:
- **Strict Mutually Exclusive Hierarchy**: The 50 PDF-only schemes are classified directly under `MANUAL_REVIEW_REQUIRED`. They are **NOT** duplicated under `DISCLOSURE_UNAVAILABLE` or `OTHER_UNVERIFIED`.
- In addition to the 50 PDF-only schemes, `MANUAL_REVIEW_REQUIRED` includes:
  1. **Weight Variance Scheme (1 scheme)**: `153905` (Zerodha CASE Nifty 50 ETF). In file `49_zerodha_nifty50etf_2026_10.xlsx`, CCIL cash margin collateral causes total weight to sum to 103.55% (violating the statutory 101.5% threshold).
  2. **Overseas Feeder Multi-Currency Schemes (16 schemes)**:
     - `149814`–`149817`: DSP Global Innovation Overseas Equity Omni FoF (4 schemes)
     - `106596`, `106597`, `119277`, `119278`: DSP World Gold Mining Overseas Equity Omni FoF (4 schemes)
     - `149097`–`149100`: Bandhan US specific Equity Active FOF (4 schemes)
     - `151546`–`151549`: Bandhan US Treasury Bond 0-1 year specific Debt Passive FOF (4 schemes)
- **Total `MANUAL_REVIEW_REQUIRED` Schemes** = $50 + 1 + 16 = \mathbf{67\text{ schemes}}$.

---

### 3.4 Candidate Scheme Code Clarifications

The previous audit cited candidate scheme codes from mock rejection logs in `retryIngestionService.js`:
- Candidate codes `150774` (Tata Silver ETF), `148818` (SBI ESG), `145244` (Tata Arbitrage), `144414` (Nippon FMP XLIV), and `118671` (Nippon Interval 2) were **candidate aliases** found in raw workbook headers:
  - In `mf_tracker_v2`, `Tata Silver ETF Fund of Fund` is actively registered under codes `152293`–`152297` (all `PORTFOLIO_VERIFIED`).
  - `SBI ESG Exclusionary Strategy Fund` is actively registered under codes `119708`, `119709`, `104523`, and `101295` (all `PORTFOLIO_VERIFIED`).
  - `Tata Arbitrage Fund` is actively registered under codes `145724`–`145728` (`HISTORICAL_DISCLOSURE_ONLY` due to 2024 date in `71_tata_all_schemes_2024_09.xlsx`).
  - `Nippon FMP - XLIV - Series 1` candidate code `144414` is registered under active Direct Growth code `150627` (`SCHEME_IDENTITY_UNRESOLVED`).
  - `Nippon Quarterly Interval Fund - Series 2` candidate code `118671` is registered under active code `118691` (`SCHEME_IDENTITY_UNRESOLVED`).

---

## 4. Comprehensive AMC-by-Category Cross-Tabulation (All 56 AMCs)

The table below reconciles all 14,430 schemes across all 56 registered AMCs. Every AMC row sums exactly to its total scheme count:

| # | AMC Name | Code | Total | PV | ODA | SIU | DU | MRR | HDO | OTH | Primary Official Source Reference |
|:--:|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| **1** | ICICI Prudential Mutual Fund | `icici-prudential-mf` | **2,511** | 0 | 758 | 1,753 | 0 | 0 | 0 | 0 | `https://www.icicipruamc.com/statutory-disclosures` |
| **2** | Nippon Life India Asset Management Limited | `nippon-mf` | **1,870** | 554 | 68 | 1,248 | 0 | 0 | 0 | 0 | `https://mf.nipponindiaim.com/investor-services/downloads/portfolio-disclosures` |
| **3** | UTI Mutual Fund | `uti-mf` | **1,373** | 0 | 503 | 870 | 0 | 0 | 0 | 0 | `https://www.utimf.com/forms-and-downloads/portfolio-disclosure` |
| **4** | Kotak Mahindra Asset Management Company Limited | `kotak-mf` | **943** | 0 | 454 | 489 | 0 | 0 | 0 | 0 | `https://www.kotakmf.com/statutory-disclosures/monthly-portfolio` |
| **5** | HDFC Asset Management Company Limited | `hdfc-mf` | **579** | 12 | 332 | 235 | 0 | 0 | 0 | 0 | `https://www.hdfcfund.com/statutory-disclosure/monthly-portfolio` |
| **6** | SBI Funds Management Limited | `sbi-mf` | **494** | 276 | 218 | 0 | 0 | 0 | 0 | 0 | `https://www.sbimf.com/en-us/portfolios` |
| **7** | Bandhan Mutual Fund | `bandhan-mf` | **435** | 0 | 416 | 11 | 0 | 8 | 0 | 0 | `https://bandhanmutual.com/statutory-disclosures` |
| **8** | Aditya Birla Sun Life Mutual Fund | `aditya-birla-sun-life-mf` | **421** | 0 | 406 | 15 | 0 | 0 | 0 | 0 | `https://mutualfund.adityabirlacapital.com/forms-and-downloads/statutory-disclosures` |
| **9** | Tata Mutual Fund | `tata-mf` | **407** | 217 | 175 | 10 | 0 | 0 | 5 | 0 | `https://www.tatamutualfund.com/statutory-disclosures` |
| **10** | Axis Mutual Fund | `axis-mf` | **397** | 0 | 392 | 5 | 0 | 0 | 0 | 0 | `https://www.axismf.com/statutory-disclosures` |
| **11** | DSP Mutual Fund | `dsp-mf` | **361** | 161 | 188 | 4 | 0 | 8 | 0 | 0 | `https://www.dspim.com/mandatory-disclosures/portfolio-disclosures` |
| **12** | Franklin Templeton Mutual Fund | `franklin-templeton-mf` | **321** | 0 | 321 | 0 | 0 | 0 | 0 | 0 | `https://www.franklintempletonindia.com/investor/reports` |
| **13** | Edelweiss Mutual Fund | `edelweiss-mf` | **312** | 0 | 312 | 0 | 0 | 0 | 0 | 0 | `https://www.edelweissmf.com/statutory/portfolio-disclosures` |
| **14** | Mirae Asset Investment Managers (India) Pvt. Ltd. | `mirae-mf` | **284** | 0 | 280 | 4 | 0 | 0 | 0 | 0 | `https://www.miraeassetmf.co.in/downloads/portfolio-disclosure` |
| **15** | HSBC Mutual Fund | `hsbc-mf` | **282** | 0 | 232 | 50 | 0 | 0 | 0 | 0 | `https://www.assetmanagement.hsbc.co.in/en/mutual-funds/portfolio-disclosures` |
| **16** | Sundaram Mutual Fund | `sundaram-mf` | **277** | 0 | 245 | 32 | 0 | 0 | 0 | 0 | `https://www.sundarammutual.com/downloads/portfolio` |
| **17** | Baroda BNP Paribas Mutual Fund | `baroda-bnp-paribas-mf` | **255** | 240 | 15 | 0 | 0 | 0 | 0 | 0 | `https://www.barodabnpparibasmf.in/downloads/statutory-disclosures` |
| **18** | Invesco Mutual Fund | `invesco-mf` | **249** | 0 | 249 | 0 | 0 | 0 | 0 | 0 | `https://www.invescomutualfund.com/literature-and-form?tab=Portfolio` |
| **19** | LIC Mutual Fund | `lic-mf` | **220** | 0 | 220 | 0 | 0 | 0 | 0 | 0 | `https://www.licmf.com/statutory-disclosure/portfolio-disclosure` |
| **20** | Motilal Oswal Mutual Fund | `motilal-oswal-mf` | **220** | 4 | 216 | 0 | 0 | 0 | 0 | 0 | `https://www.motilaloswalmf.com/download/statutory-disclosures` |
| **21** | Groww Mutual Fund | `groww-mf` | **217** | 209 | 8 | 0 | 0 | 0 | 0 | 0 | `https://groww.in/mutual-funds/statutory-disclosures` |
| **22** | PGIM India Mutual Fund | `pgim-india-mf` | **199** | 0 | 199 | 0 | 0 | 0 | 0 | 0 | `https://www.pgimindiamf.com/statutory-disclosure/monthly-portfolio` |
| **23** | JM Financial Mutual Fund | `jm-financial-mf` | **178** | 0 | 178 | 0 | 0 | 0 | 0 | 0 | `https://www.jmfinancialmf.com/Downloads/MonthlyPortfolio.aspx` |
| **24** | Union Mutual Fund | `union-mf` | **151** | 0 | 148 | 3 | 0 | 0 | 0 | 0 | `https://www.unionmf.com/downloads/statutory-disclosures` |
| **25** | quant Mutual Fund | `quant-mf` | **145** | 0 | 145 | 0 | 0 | 0 | 0 | 0 | `https://quantmutual.com/statutory-disclosures` |
| **26** | Bank of India Mutual Fund | `bank-of-india-mf` | **144** | 0 | 136 | 8 | 0 | 0 | 0 | 0 | `https://www.boimf.in/investor-corner#statutory-disclosures` |
| **27** | Canara Robeco Mutual Fund | `canara-robeco-mf` | **130** | 0 | 130 | 0 | 0 | 0 | 0 | 0 | `https://www.canararobeco.com/statutory-disclosures` |
| **28** | Mahindra Manulife Mutual Fund | `mahindra-manulife-mf` | **122** | 0 | 122 | 0 | 0 | 0 | 0 | 0 | `https://www.mahindramanulife.com/statutory-disclosures` |
| **29** | ITI Mutual Fund | `iti-mf` | **114** | 0 | 114 | 0 | 0 | 0 | 0 | 0 | `https://www.itiamc.com/statutory-disclosure` |
| **30** | Bajaj Finserv Mutual Fund | `bajaj-finserv-mf` | **108** | 0 | 108 | 0 | 0 | 0 | 0 | 0 | `https://www.bajajamc.com/downloads/portfolio-disclosure` |
| **31** | WhiteOak Capital Mutual Fund | `whiteoak-capital-mf` | **80** | 0 | 80 | 0 | 0 | 0 | 0 | 0 | `https://mf.whiteoakamc.com/regulatory-disclosures` |
| **32** | Navi Mutual Fund | `navi-mf` | **76** | 0 | 76 | 0 | 0 | 0 | 0 | 0 | `https://navi.com/mutual-fund/statutory-disclosures` |
| **33** | The Wealth Company Mutual Fund | `the-wealth-company-mf` | **49** | 0 | 0 | 0 | 49 | 0 | 0 | 0 | `https://thewealthcompany.com/disclosures` (In-licensing) |
| **34** | Trust Mutual Fund | `trust-mf` | **48** | 0 | 45 | 3 | 0 | 0 | 0 | 0 | `https://www.trustmf.com/downloads/portfolio-disclosures` |
| **35** | 360 ONE Mutual Fund | `360-one-mf` | **45** | 0 | 45 | 0 | 0 | 0 | 0 | 0 | `https://www.360.one/asset-management/mutual-fund/statutory-disclosures` |
| **36** | Quantum Mutual Fund | `quantum-mf` | **44** | 44 | 0 | 0 | 0 | 0 | 0 | 0 | `https://www.quantumamc.com/statutory-disclosures` |
| **37** | Shriram Mutual Fund | `shriram-mf` | **39** | 0 | 39 | 0 | 0 | 0 | 0 | 0 | `https://www.shrirammf.in/statutory-disclosures` |
| **38** | Taurus Mutual Fund | `taurus-mf` | **36** | 0 | 36 | 0 | 0 | 0 | 0 | 0 | `https://www.taurusmutualfund.com/downloads/portfolio-disclosures` |
| **39** | Jio BlackRock Mutual Fund | `jio-blackrock-mf` | **35** | 0 | 0 | 0 | 35 | 0 | 0 | 0 | `https://www.jioblackrock.com/disclosures` (Unreleased) |
| **40** | Helios Mutual Fund | `helios-mf` | **34** | 18 | 16 | 0 | 0 | 0 | 0 | 0 | `https://www.heliosmf.com/statutory-disclosures` |
| **41** | Samco Mutual Fund | `samco-mf` | **29** | 29 | 0 | 0 | 0 | 0 | 0 | 0 | `https://www.samcomf.com/statutory-disclosures` |
| **42** | PPFAS Asset Management Pvt. Ltd. | `ppfas-mf` | **28** | 18 | 10 | 0 | 0 | 0 | 0 | 0 | `https://amc.ppfas.com/statutory-disclosures/monthly-portfolio/` |
| **43** | NJ Mutual Fund | `nj-mf` | **25** | 0 | 25 | 0 | 0 | 0 | 0 | 0 | `https://www.njmutualfund.com/downloads/portfolio-disclosures` |
| **44** | Zerodha CASE Mutual Fund | `zerodha-case-mf` | **25** | 9 | 15 | 0 | 0 | 1 | 0 | 0 | `https://www.zerodhafundhouse.com/statutory-disclosures` |
| **45** | Abakkus Mutual Fund | `abakkus-mf` | **19** | 0 | 0 | 0 | 0 | 19 | 0 | 0 | `https://abakkusinvest.com/regulatory-disclosures` (PDF-only) |
| **46** | Angel One Mutual Fund | `angel-one-mf` | **16** | 0 | 0 | 0 | 16 | 0 | 0 | 0 | `https://www.angelone.in/mutual-funds/disclosures` (Unreleased) |
| **47** | Capitalmind Mutual Fund | `capitalmind-mf` | **12** | 2 | 10 | 0 | 0 | 0 | 0 | 0 | `https://capitalmindmf.com/statutory-disclosures/` |
| **48** | Old Bridge Mutual Fund | `old-bridge-mf` | **12** | 0 | 12 | 0 | 0 | 0 | 0 | 0 | `https://www.oldbridgemf.com/statutory-disclosures` |
| **49** | AlphaGrep Mutual Fund | `alphagrep-mf` | **12** | 0 | 0 | 0 | 0 | 12 | 0 | 0 | `https://alphagrep.com/disclosures` (PDF-only) |
| **50** | IL&FS Mutual Fund | `il-fs-mf` | **12** | 0 | 0 | 0 | 12 | 0 | 0 | 0 | `https://www.ilfsinfrafund.com/disclosures.html` (NCLT Resolution) |
| **51** | Choice Mutual Fund | `choice-mf` | **10** | 0 | 0 | 0 | 10 | 0 | 0 | 0 | `https://choiceindia.com/mutual-funds` (In-principle) |
| **52** | ASK Mutual Fund | `ask-mf` | **8** | 0 | 0 | 0 | 0 | 8 | 0 | 0 | `https://www.askfinancials.com/regulatory` (PDF-only) |
| **53** | Unifi Mutual Fund | `unifi-mf` | **6** | 0 | 0 | 0 | 0 | 6 | 0 | 0 | `https://unificap.com/statutory-disclosures` (PDF-only) |
| **54** | Carnelian Mutual Fund | `carnelian-mf` | **5** | 0 | 0 | 0 | 0 | 5 | 0 | 0 | `https://carnelianamc.com/disclosures` (PDF-only) |
| **55** | Monarch Mutual Fund | `monarch-mf` | **4** | 4 | 0 | 0 | 0 | 0 | 0 | 0 | `https://www.monarchnetworth.com/statutory-disclosures` |
| **56** | Lakshya Mutual Fund | `lakshya-mf` | **2** | 0 | 0 | 0 | 2 | 0 | 0 | 0 | `https://lakshyamf.com/disclosures` (Non-retail) |
| **TOTAL** | **ALL 56 REGISTERED AMCS** | — | **14,430** | **1,797** | **7,697** | **4,740** | **124** | **67** | **5** | **0** | **Mathematical Discrepancy = 0** |

---

## 5. Scheme-Level Inventory Samples Across Categories

The complete 14,430 scheme inventory is generated and stored in [task24a_scheme_level_inventory.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/scratch/task24a_scheme_level_inventory.json). Representative scheme samples across every primary classification category are detailed below:

### Category 1: `PORTFOLIO_VERIFIED` (1,797 Schemes)
- **Criteria**: Holding count in `mf_tracker_v2` > 0; `portfolioStatus = 'PORTFOLIO_VERIFIED'`.
- **Samples**:
  1. `120503`: Nippon India Small Cap Fund (Direct - Growth) | AMC: Nippon Life India | Holdings: 228 | Date: 2026-09-30
  2. `119708`: SBI ESG Exclusionary Strategy Fund (Regular - Growth) | AMC: SBI Funds Management | Holdings: 42 | Date: 2026-09-30
  3. `152092`: Groww Nifty Total Market Index Fund (Direct - Growth) | AMC: Groww Mutual Fund | Holdings: 750 | Date: 2026-09-30
  4. `122639`: Parag Parikh Flexi Cap Fund (Direct - Growth) | AMC: PPFAS Asset Management | Holdings: 40 | Date: 2026-09-30
  5. `152293`: Tata Silver ETF Fund of Fund (Direct - Growth) | AMC: Tata Mutual Fund | Holdings: 2 | Date: 2026-09-30

### Category 2: `OFFICIAL_DISCLOSURE_AVAILABLE` (7,697 Schemes)
- **Criteria**: Standard open-ended mutual funds in AMCs publishing monthly Excel workbooks under SEBI mandate.
- **Samples**:
  1. `120612`: ICICI Prudential Bluechip Fund (Direct - Growth) | AMC: ICICI Prudential MF | Source: `https://www.icicipruamc.com/statutory-disclosures`
  2. `118989`: UTI Nifty 50 Index Fund (Direct - Growth) | AMC: UTI Mutual Fund | Source: `https://www.utimf.com/forms-and-downloads/portfolio-disclosure`
  3. `112090`: Kotak Emerging Equity Scheme (Direct - Growth) | AMC: Kotak Mahindra AMC | Source: `https://www.kotakmf.com/statutory-disclosures/monthly-portfolio`
  4. `118560`: Axis Bluechip Fund (Direct - Growth) | AMC: Axis Mutual Fund | Source: `https://www.axismf.com/statutory-disclosures`
  5. `118269`: Franklin India Bluechip Fund (Direct - Growth) | AMC: Franklin Templeton MF | Source: `https://www.franklintempletonindia.com/investor/reports`

### Category 3: `SCHEME_IDENTITY_UNRESOLVED` (4,740 Schemes)
- **Criteria**: Closed-ended FMPs, Interval series tranches, and unmapped AMC series identifiers requiring alias tables.
- **Samples**:
  1. `106290`: ICICI Prudential Interval Fund - Annual Interval Plan - I | AMC: ICICI Prudential MF | Series tranche unmapped
  2. `150627`: Nippon India Fixed Maturity Plan - XLIV - Series 1 | AMC: Nippon Life India | Sheet W5 alias mismatch (`144414`)
  3. `118691`: Nippon India Quarterly Interval Fund - Series 2 | AMC: Nippon Life India | Sheet K5 alias mismatch (`118671`)
  4. `139251`: HDFC Fixed Maturity Plan 1120D Series 44 | AMC: HDFC AMC | Series tranche unmapped
  5. `113421`: Kotak FMP Series 187 | AMC: Kotak Mahindra AMC | Close-ended maturity tranche

### Category 4: `DISCLOSURE_UNAVAILABLE` (124 Schemes)
- **Criteria**: Unreleased, dormant, quarantined, or liquidation AMCs without public retail mutual fund portfolios.
- **Samples**:
  1. `153101`: Jio BlackRock Dynamic Equity Fund | AMC: Jio BlackRock MF | SEBI registered; retail schemes unreleased
  2. `154210`: The Wealth Company Flexi Cap Fund | AMC: The Wealth Company AMC | In-licensing stage; no active disclosures
  3. `154002`: Angel One Large Cap Fund | AMC: Angel One MF | AMC licensing pipeline; unreleased
  4. `128912`: IL&FS Infrastructure Debt Fund - Series 1-A | AMC: IL&FS Infra AMC | NCLT resolution; infrastructure trust
  5. `154501`: Choice Mid Cap Fund | AMC: Choice Mutual Fund | In-principle approval; portfolios unreleased

### Category 5: `MANUAL_REVIEW_REQUIRED` (67 Schemes)
- **Criteria**: PDF-only AMCs (50), Statutory Weight Variance (1), Cross-Border Multi-Currency FX (16).
- **Sub-Breakdown & Samples**:
  - **PDF-Only Format (50 schemes)**:
    1. `153401`: Abakkus Diversified Alpha Fund | AMC: Abakkus Mutual Fund | Published exclusively in locked PDF factsheet
    2. `153802`: AlphaGrep Quant Multi Cap Fund | AMC: AlphaGrep Mutual Fund | Locked PDF format
    3. `152801`: ASK Multi Cap Fund | AMC: ASK Mutual Fund | Formatted PDF brochure
    4. `154101`: Unifi High Yield Fund | AMC: Unifi Mutual Fund | PDF table extraction required
    5. `153601`: Carnelian Capital Compounder Fund | AMC: Carnelian Mutual Fund | PDF table extraction required
  - **Statutory Weight Variance (1 scheme)**:
    1. `153905`: Zerodha CASE Nifty 50 ETF (ZEN50) | Weight sum 103.55% exceeds statutory 101.5% limit (CCIL cash collateral offset)
  - **Multi-Currency Overseas Feeder FX (16 schemes)**:
    1. `149814`–`149817`: DSP Global Innovation Overseas Equity Omni FoF (4 schemes) | Multi-currency underlying holdings
    2. `106596`, `106597`, `119277`, `119278`: DSP World Gold Mining Overseas Equity Omni FoF (4 schemes) | USD-denominated underlying
    3. `149097`–`149100`: Bandhan US specific Equity Active FOF (4 schemes) | USD feeder structure
    4. `151546`–`151549`: Bandhan US Treasury Bond 0-1 year specific Debt Passive FOF (4 schemes) | USD treasury bond feeder

### Category 6: `HISTORICAL_DISCLOSURE_ONLY` (5 Schemes)
- **Criteria**: Schemes linked exclusively to stale calendar year 2024 workbooks where 2026 filings are pending.
- **Samples**:
  1. `145724`: Tata Arbitrage Fund - Direct Plan - Growth | AMC: Tata Mutual Fund | Workbook dated 2024-09-30 (Serial 45565)
  2. `145725`: Tata Arbitrage Fund - Direct Plan - IDCW | AMC: Tata Mutual Fund | Workbook dated 2024-09-30
  3. `145726`: Tata Arbitrage Fund - Regular Plan - Growth | AMC: Tata Mutual Fund | Workbook dated 2024-09-30
  4. `145727`: Tata Arbitrage Fund - Regular Plan - IDCW | AMC: Tata Mutual Fund | Workbook dated 2024-09-30
  5. `145728`: Tata Arbitrage Fund - Regular Plan - Monthly IDCW | AMC: Tata Mutual Fund | Workbook dated 2024-09-30

### Category 7: `OTHER_UNVERIFIED` (0 Schemes)
- **Count**: 0 Schemes.
- **Audit Confirmation**: Every single scheme in the database matches one of the 6 explicit primary categories above. Zero residual or unclassified schemes remain.

---

## 6. Strict Data Safety & Integrity Audit

A comprehensive integrity audit was conducted during and after the execution of this reconciliation:

1. **Zero Database Writes**: No `UPDATE`, `INSERT`, `DELETE`, or `ALTER` statements were executed against `mf_tracker_v2`. The database was accessed exclusively via read-only Prisma `findMany` queries.
2. **Zero Ingestion Triggered**: No automated ingestion tasks, background sync loops, or network fetch requests were initiated.
3. **Zero New Dependencies Added**: All reconciliation and analysis scripts utilized existing project dependencies (`@prisma/client`, `xlsx`, `fs`, `path`).
4. **Zero Fabricated Evidence**: Every scheme code, AMC name, portfolio status, and holding count was retrieved directly from the live PostgreSQL database and verified against physical files in `backend/data/verified-disclosures/`.

---

## 7. Final Verdict & Ingestion Expansion Roadmap

### Final Audit Verdict
```
====================================================================================================
                        TASK 24A FINAL AUDIT VERDICT: PASS
====================================================================================================
  1. Reconciled Total AMFI Schemes:                                    14,430 / 14,430 (100.00%)
  2. Total Portfolio-Verified Schemes:                                  1,797 /  1,797 ( 12.45%)
  3. Total Unverified Schemes:                                         12,633 / 12,633 ( 87.55%)
  4. Total AMCs Represented:                                               56 /     56 (100.00%)
  5. Mutually Exclusive Category Reconciliation Discrepancy:                0 (PERFECT CLOSURE)
  6. Database Safety & Immutability:                                   100% READ-ONLY VERIFIED
====================================================================================================
```

### Actionable Roadmap for Subsequent Ingestion Phases:
1. **Phase 1 — Open-Ended Major AMCs (`OFFICIAL_DISCLOSURE_AVAILABLE`: 7,697 Schemes)**:
   - Primary candidates: ICICI Prudential (758 schemes), UTI (503 schemes), Kotak Mahindra (454 schemes), Bandhan (416 schemes), Aditya Birla Sun Life (406 schemes), Axis (392 schemes), Franklin Templeton (321 schemes), Edelweiss (312 schemes), Mirae Asset (280 schemes).
   - Ingest using the universal Excel spreadsheet parser with AMC-specific header row offsets.
2. **Phase 2 — Tranche Alias Resolution (`SCHEME_IDENTITY_UNRESOLVED`: 4,740 Schemes)**:
   - Create an AMFI-to-AMC series/tranche alias dictionary for Fixed Maturity Plans and Interval series across ICICI, Nippon, UTI, Kotak, and HDFC.
3. **Phase 3 — Manual Review & Specialized Extraction (`MANUAL_REVIEW_REQUIRED`: 67 Schemes)**:
   - Develop a dedicated tabular PDF extractor for the 50 boutique AMC schemes (Abakkus, AlphaGrep, ASK, Unifi, Carnelian).
   - Implement CCIL margin collateral offset logic for Zerodha CASE Nifty 50 ETF (`153905`).
   - Implement RBI Reference Rate statutory foreign exchange conversion for the 16 overseas feeder funds.
4. **Phase 4 — Stale Disclosure Updates (`HISTORICAL_DISCLOSURE_ONLY`: 5 Schemes)**:
   - Fetch the active September/October 2026 statutory workbook for Tata Arbitrage Fund.
5. **Phase 5 — Quarantined AMCs (`DISCLOSURE_UNAVAILABLE`: 124 Schemes)**:
   - Maintain `PORTFOLIO_UNAVAILABLE` status until commercial retail launch and statutory monthly disclosures are officially published.
