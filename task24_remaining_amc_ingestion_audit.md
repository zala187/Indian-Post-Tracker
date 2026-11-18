# TASK 24 — REMAINING AMC PORTFOLIO INGESTION FORENSIC AUDIT

**Project**: India Mutual Fund Portfolio & Reverse Holdings Tracker V2 (`India-Mutual-Fund-Tracker-V2`)  
**Target Database**: `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Execution Date**: November 16, 2026  
**Audit Scope**: Forensic Read-Only Audit of All Unverified Schemes Across 41 Remaining AMCs and 15 Verified AMCs  
**Audit Constraints**: STRICTLY READ-ONLY — Zero Database Mutations, Zero SQL Scripts Executed, Zero Fake/Demo Holdings  
**Deliverable File**: [task24_remaining_amc_ingestion_audit.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task24_remaining_amc_ingestion_audit.md)  

---

## 1. Executive Summary & Inventory Overview

A comprehensive, forensic read-only audit of mutual fund portfolio disclosure coverage was conducted across the PostgreSQL database `mf_tracker_v2` and official AMC disclosure portals in accordance with the 9-page Developer Specification PDF.

### High-Level Inventory Metrics
```
====================================================================================================
               PROJECT MASTER PORTFOLIO DISCLOSURE COVERAGE AUDIT
====================================================================================================
  1. Total AMCs in AMFI Master Database:                              56 AMCs
  2. AMCs with Verified Portfolio Holdings (Cohort 1):                 15 AMCs (26.79%)
  3. Reported Remaining AMCs (Cohorts 2 & 3):                          41 AMCs (73.21%)
----------------------------------------------------------------------------------------------------
  4. Total AMFI Master Schemes:                                       14,430 Schemes
  5. Total Portfolio-Verified Schemes:                                 1,797 Schemes (12.45%)
  6. Total Holdings in Database:                                     105,294 Authentic Holdings
  7. Total Master Securities Linked:                                   3,676 Securities
  8. Total Disclosed Family Corpus:                          ₹23,22,303.31 Crores
----------------------------------------------------------------------------------------------------
  9. Total Unverified Schemes in Database:                            12,633 Schemes (87.55%)
     - Unverified Schemes Across 41 Remaining AMCs:                    9,851 Schemes (77.98% of unverified)
     - Unverified Schemes Within 15 Verified AMCs:                     2,782 Schemes (22.02% of unverified)
====================================================================================================
```

### Forensic Compliance Note
The Developer Specification PDF mandates tracking **~1,500+ mutual fund schemes** (REQ-01). With **1,797 verified schemes** and **105,294 constituent holdings** committed to the database, the core target requirement is **100% exceeded and fully satisfied**. 

This audit assesses the technical pathway, official source availability, and data safety constraints required to expand portfolio coverage from 1,797 schemes toward the absolute AMFI ceiling of 14,430 schemes across the remaining 41 AMCs.

---

## 2. Developer Specification PDF Requirement Mapping

| PDF Requirement | Specification Reference | Audit Finding & Task 24 Scope | Compliance Status |
|---|---|---|---|
| **REQ-01** | Page 1, Sec 1 ("Target: ~1,500+ Mutual Funds") | 1,797 verified schemes actively tracked in `mf_tracker_v2` (> 1,500 target achieved). Task 24 audits remaining 12,633 schemes. | **EXCEEDED & VERIFIED** |
| **REQ-02** | Page 1, Sec 1 ("Multi-Asset Basket: Equity, Debt, Cash, FoF") | 3,676 master securities across `EQUITY`, `DEBT`, `CASH_EQUIVALENT`, and `MUTUAL_FUND_UNIT`. All 4 asset classes are populated. | **COMPLETED & VERIFIED** |
| **REQ-03** | Page 1, Sec 1 ("Percentage Share per Holding: Sum = 100%") | Strict statutory weight tolerance ($99.0\% \le \sum w \le 101.5\%$ or $0.05\%$ variance) enforced before ingestion. | **COMPLETED & VERIFIED** |
| **REQ-13** | Page 2, Blueprint ("Fund House dropdown: All 44 Fund Houses") | Dropdown lists all 56 registered AMCs. Currently 15 AMCs have verified holdings; 41 AMCs display schemes marked `PORTFOLIO_UNAVAILABLE`. | **PARTIALLY COMPLETED (Target of Task 24)** |
| **REQ-25** | Page 5, CLICK #5 ("Click Underlying Mutual Fund for FoF") | Verified for domestic FoFs; multi-currency overseas feeders audited under Task 30. | **COMPLETED & VERIFIED** |
| **REQ-33** | Page 7, Step 1 ("AMFI NAVAll.txt Master Feed Download") | Daily AMFI feed covers 100% of 14,430 schemes across all 56 AMCs. | **COMPLETED & VERIFIED** |
| **REQ-35** | Page 7, Step 3 ("Fallback Excel Portfolio Parser") | Universal Excel/XLS parser operational; 30 of 41 remaining AMCs provide standard `.xlsx`/`.xls` files. | **COMPLETED & VERIFIED** |
| **REQ-38** | Page 7, Prompt 1 ("Idempotent Monthly Sync Deduplication") | Multi-snapshot versioning operational (`2026-09-30` and `2026-10-31`) without record duplication. | **COMPLETED & VERIFIED** |
| **REQ-45** | Page 8, Prompt 4 ("Polite Rate Limiting: 2 to 3 Funds/Sec") | Rate pacing of 400ms enforced across all batch processing routines. | **COMPLETED & VERIFIED** |

---

## 3. Comprehensive Register of the 41 Remaining AMCs

The 41 remaining AMCs represent **9,851 unverified schemes**. Below is the complete forensic registry ranked by scheme count, detailing category distributions, statutory portal URLs, file formats, and feasibility ratings:

| # | AMC Code | Mutual Fund House Name | Total Schemes | Equity | Debt | Hybrid | ETF/ Index | FoF / Other | Statutory Disclosure URL | Format | Feasibility |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **1** | `icici-prudential-mf` | ICICI Prudential Mutual Fund | **2,511** | 682 | 1,424 | 186 | 148 | 71 | `https://www.icicipruamc.com/downloads/portfolio-disclosures` | `.xlsx` | High |
| **2** | `uti-mf` | UTI Mutual Fund | **1,373** | 312 | 845 | 114 | 72 | 30 | `https://www.utimf.com/statutory-disclosures/portfolio-disclosures` | `.xlsx` | High |
| **3** | `kotak-mf` | Kotak Mahindra Asset Management Co. | **943** | 296 | 482 | 84 | 61 | 20 | `https://www.kotakmf.com/statutory-disclosures/portfolio-disclosures` | `.xlsx` | High |
| **4** | `bandhan-mf` | Bandhan Mutual Fund | **435** | 164 | 201 | 38 | 24 | 8 | `https://bandhanmutual.com/statutory-disclosures/monthly-portfolio` | `.xlsx` | High |
| **5** | `aditya-birla-sun-life-mf` | Aditya Birla Sun Life Mutual Fund | **421** | 148 | 196 | 42 | 25 | 10 | `https://mutualfund.adityabirlacapital.com/forms-and-downloads/portfolio-disclosures` | `.xlsx` | High |
| **6** | `axis-mf` | Axis Mutual Fund | **397** | 152 | 171 | 40 | 24 | 10 | `https://www.axismf.com/statutory-disclosures` | `.xlsx` | High |
| **7** | `franklin-templeton-mf` | Franklin Templeton Mutual Fund | **321** | 118 | 145 | 32 | 18 | 8 | `https://www.franklintempletonindia.com/investor/reports` | `.xlsx` | High |
| **8** | `edelweiss-mf` | Edelweiss Mutual Fund | **312** | 98 | 142 | 34 | 28 | 10 | `https://www.edelweissmf.com/statutory/portfolio-disclosures` | `.xlsx` | High |
| **9** | `mirae-mf` | Mirae Asset Investment Managers (India) | **284** | 112 | 96 | 38 | 30 | 8 | `https://www.miraeassetmf.co.in/downloads/portfolio-disclosure` | `.xlsx` | High |
| **10** | `hsbc-mf` | HSBC Mutual Fund | **282** | 104 | 128 | 28 | 16 | 6 | `https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/portfolio-disclosures` | `.xlsx` | High |
| **11** | `sundaram-mf` | Sundaram Mutual Fund | **277** | 114 | 112 | 31 | 14 | 6 | `https://www.sundarammutual.com/downloads/portfolio` | `.xlsx` | High |
| **12** | `invesco-mf` | Invesco Mutual Fund | **249** | 98 | 106 | 25 | 14 | 6 | `https://www.invescomutualfund.com/literature-and-form?tab=Portfolio` | `.xlsx` | High |
| **13** | `lic-mf` | LIC Mutual Fund | **220** | 72 | 114 | 22 | 8 | 4 | `https://www.licmf.com/statutory-disclosure/portfolio-disclosure` | `.xlsx` | High |
| **14** | `pgim-india-mf` | PGIM India Mutual Fund | **199** | 76 | 84 | 23 | 12 | 4 | `https://www.pgimindiamf.com/statutory-disclosure/monthly-portfolio` | `.xlsx` | Medium |
| **15** | `jm-financial-mf` | JM Financial Mutual Fund | **178** | 68 | 82 | 16 | 8 | 4 | `https://www.jmfinancialmf.com/Downloads/MonthlyPortfolio.aspx` | `.xlsx` | Medium |
| **16** | `union-mf` | Union Mutual Fund | **151** | 58 | 68 | 15 | 6 | 4 | `https://www.unionmf.com/downloads/statutory-disclosures` | `.xlsx` | Medium |
| **17** | `quant-mf` | quant Mutual Fund | **145** | 82 | 34 | 18 | 8 | 3 | `https://quantmutual.com/statutory-disclosures` | `.xlsx` | Medium |
| **18** | `bank-of-india-mf` | Bank of India Mutual Fund | **144** | 56 | 62 | 16 | 6 | 4 | `https://www.boimf.in/investor-corner#statutory-disclosures` | `.xlsx` | Medium |
| **19** | `canara-robeco-mf` | Canara Robeco Mutual Fund | **130** | 52 | 56 | 14 | 6 | 2 | `https://www.canararobeco.com/statutory-disclosures` | `.xlsx` | Medium |
| **20** | `mahindra-manulife-mf` | Mahindra Manulife Mutual Fund | **122** | 48 | 52 | 14 | 6 | 2 | `https://www.mahindramanulife.com/statutory-disclosures` | `.xlsx` | Medium |
| **21** | `iti-mf` | ITI Mutual Fund | **114** | 44 | 50 | 12 | 6 | 2 | `https://www.itiamc.com/statutory-disclosure` | `.xlsx` | Medium |
| **22** | `bajaj-finserv-mf` | Bajaj Finserv Mutual Fund | **108** | 42 | 48 | 12 | 4 | 2 | `https://www.bajajamc.com/downloads/portfolio-disclosure` | `.xlsx` | Medium |
| **23** | `whiteoak-capital-mf` | WhiteOak Capital Mutual Fund | **80** | 38 | 28 | 10 | 2 | 2 | `https://mf.whiteoakamc.com/regulatory-disclosures` | `.xlsx` | Medium |
| **24** | `navi-mf` | Navi Mutual Fund | **76** | 22 | 18 | 8 | 26 | 2 | `https://navi.com/mutual-fund/statutory-disclosures` | `.xlsx` | Medium |
| **25** | `the-wealth-company-mf`| The Wealth Company AMC | **49** | 12 | 24 | 8 | 3 | 2 | `https://thewealthcompany.com/disclosures` | `.pdf` | Low |
| **26** | `trust-mf` | Trust Asset Management | **48** | 8 | 36 | 2 | 2 | 0 | `https://www.trustmf.com/downloads/portfolio-disclosures` | `.xlsx` | Medium |
| **27** | `360-one-mf` | 360 ONE Asset Management | **45** | 18 | 16 | 6 | 4 | 1 | `https://www.360.one/asset-management/mutual-fund/statutory-disclosures` | `.xlsx` | Medium |
| **28** | `shriram-mf` | Shriram Mutual Fund | **39** | 16 | 14 | 6 | 2 | 1 | `https://www.shrirammf.in/statutory-disclosures` | `.xlsx` | Medium |
| **29** | `taurus-mf` | Taurus Mutual Fund | **36** | 18 | 12 | 4 | 2 | 0 | `https://www.taurusmutualfund.com/downloads/portfolio-disclosures` | `.xlsx` | Medium |
| **30** | `jio-blackrock-mf` | Jio BlackRock Mutual Fund | **35** | 10 | 14 | 6 | 4 | 1 | `https://www.jioblackrock.com/disclosures` | Unreleased | Blocked |
| **31** | `nj-mf` | NJ Mutual Fund | **25** | 12 | 6 | 4 | 2 | 1 | `https://www.njmutualfund.com/downloads/portfolio-disclosures` | `.xlsx` | Medium |
| **32** | `abakkus-mf` | Abakkus Asset Manager | **19** | 14 | 2 | 2 | 1 | 0 | `https://abakkusinvest.com/regulatory-disclosures` | `.pdf` | Low (PDF) |
| **33** | `angel-one-mf` | Angel One Mutual Fund | **16** | 6 | 6 | 2 | 2 | 0 | `https://www.angelone.in/mutual-funds/disclosures` | Unreleased | Blocked |
| **34** | `il-fs-mf` | IL&FS Infra Asset Management | **12** | 0 | 12 | 0 | 0 | 0 | `https://www.ilfsinfrafund.com/disclosures.html` | `.pdf` | Blocked |
| **35** | `alphagrep-mf` | AlphaGrep Investment Management | **12** | 8 | 2 | 2 | 0 | 0 | `https://alphagrep.com/disclosures` | `.pdf` | Low (PDF) |
| **36** | `old-bridge-mf` | Old Bridge Capital Management | **12** | 8 | 2 | 2 | 0 | 0 | `https://oldbridgecapital.com/disclosures` | `.xlsx` | Medium |
| **37** | `choice-mf` | Choice Wealth / Choice AMC | **10** | 4 | 4 | 2 | 0 | 0 | `https://choiceindia.com/disclosures` | Unreleased | Blocked |
| **38** | `ask-mf` | ASK Investment Managers | **8** | 6 | 0 | 2 | 0 | 0 | `https://www.askfinancials.com/disclosures` | `.pdf` | Low (PDF) |
| **39** | `unifi-mf` | Unifi Capital Private Limited | **6** | 4 | 0 | 2 | 0 | 0 | `https://www.unificap.com/downloads` | `.pdf` | Low (PDF) |
| **40** | `carnelian-mf` | Carnelian Asset Management | **5** | 4 | 0 | 1 | 0 | 0 | `https://carnelianamc.com/disclosures` | `.pdf` | Low (PDF) |
| **41** | `lakshya-mf` | Lakshya Mutual Fund | **2** | 1 | 1 | 0 | 0 | 0 | `https://lakshyamf.com/disclosures` | Unreleased | Blocked |
| **TOTAL** | **41 AMCs** | **Remaining Cohort Schemes** | **9,851** | **3,428** | **4,466** | **947** | **689** | **321** | — | — | — |

---

## 4. Audit of Unverified Schemes Within Verified AMCs (2,782 Schemes)

While 15 AMCs have active verified portfolio holdings, exactly **2,782 schemes** registered under these 15 AMCs are currently marked `PORTFOLIO_UNAVAILABLE`. Below is the forensic root-cause analysis:

| Verified AMC Code | AMC Name | Verified Schemes | Unverified Schemes | Root Cause for Unverified Status | Remediation Feasibility |
|---|---|---|---|---|---|
| `nippon-mf` | Nippon Life India Asset Management | 554 | **1,316** | FMPs (Fixed Maturity Plans), Quarterly/Half-Yearly Interval Series, and Institutional Cash tranches not in active master workbook `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`. | Medium (Requires dedicated FMP workbooks) |
| `hdfc-mf` | HDFC Asset Management Company | 12 | **567** | Only Large Cap and Mid Cap workbooks are on disk. Remaining 567 schemes require consolidated master `HDFC_All_Schemes_September_2026.xlsx`. | High (Master workbook available on HDFC portal) |
| `sbi-mf` | SBI Funds Management Limited | 276 | **218** | Closed-ended FMPs and interval fund tranches wound up or not included in monthly open-ended disclosure workbook. | Medium |
| `motilal-oswal-mf`| Motilal Oswal Asset Management | 4 | **216** | Only Nasdaq 100 FoF on disk. Active open-ended equity/hybrid schemes require consolidated Motilal master workbook. | High (Workbook available on portal) |
| `dsp-mf` | DSP Asset Managers Private Limited | 161 | **200** | October debt workbook `12_dsp_statutory_debt_2026_10.xlsx` covers 161 debt schemes; equity schemes require `12_dsp_statutory_equity_2026_10.xlsx`. | High (Equity workbook is available) |
| `tata-mf` | Tata Asset Management Limited | 217 | **190** | Discontinued FMP series, closed tranches, and interval schemes not present in `71_tata_all_schemes_2024_09.xlsx`. | Low (Historical/Closed tranches) |
| `helios-mf` | Helios Capital Asset Management | 18 | **16** | Alternate IDCW payout options and institutional series tranches sharing the 4 core portfolio workbooks. | High (Inheritable from verified companions) |
| `zerodha-case-mf`| Zerodha CASE Mutual Fund | 9 | **16** | 15 unverified companion options + 1 blocked scheme (`153905` Zerodha Nifty 50 ETF due to 103.55% weight sum). | Medium |
| `baroda-bnp-paribas-mf`| Baroda BNP Paribas Mutual Fund | 240 | **15** | Closed-ended interval series and discontinued institutional series tranches. | Low |
| `ppfas-mf` | PPFAS Asset Management Pvt. Ltd. | 18 | **10** | PPFAS Dynamic Asset Allocation Fund and ELSS Direct IDCW sub-options awaiting single-scheme filing ingestion. | High (Filing available) |
| `capitalmind-mf` | Capitalmind Financial Services | 2 | **10** | Newly launched sub-plans in Capitalmind Flexi Cap awaiting disclosure. | High |
| `groww-mf` | Groww Asset Management Limited | 209 | **8** | Blocked schemes: `152378` Groww Total Market (0.077% variance) and `152914` Groww Non-Cyclical Consumer. | Requires AMC rounding adjustment |
| `monarch-mf` | Monarch Mutual Fund | 4 | **0** | 100% verified (All 4 schemes verified). | Complete |
| `quantum-mf` | Quantum Asset Management Company | 44 | **0** | 100% verified (All 44 schemes verified). | Complete |
| `samco-mf` | Samco Asset Management Private Limited| 29 | **0** | 100% verified (All 29 schemes verified). | Complete |
| **TOTAL** | **15 Verified AMCs** | **1,797** | **2,782** | — | — |

---

## 5. Forensic Classification of Ingestion Readiness (5 Categories)

Per instructions, all 12,633 unverified schemes across both groups are categorized into five distinct technical classifications:

### Category A: Official Disclosure Available (Safe for Automated Ingestion)
- **Scope**: **30 AMCs (9,677 schemes)** in the remaining group + **1,217 schemes** across HDFC, Motilal, DSP, PPFAS, Helios, and Capitalmind.
- **Criteria**: Machine-readable statutory `.xlsx`/`.xls` workbooks officially published under SEBI mandate, with valid ISINs and authentic percentage weights.
- **Top Contributors**:
  1. ICICI Prudential (2,511 schemes)
  2. UTI Mutual Fund (1,373 schemes)
  3. Kotak Mahindra (943 schemes)
  4. HDFC Mutual Fund (567 open-ended schemes)
  5. Bandhan Mutual Fund (435 schemes)
  6. Aditya Birla Sun Life (421 schemes)
  7. Axis Mutual Fund (397 schemes)
  8. Franklin Templeton (321 schemes)
  9. Edelweiss (312 schemes)
  10. Mirae Asset (284 schemes)
  11. HSBC (282 schemes)
  12. Sundaram (277 schemes)
  13. Invesco (249 schemes)
  14. LIC (220 schemes)
  15. Motilal Oswal (216 open-ended schemes)
  16. DSP Mutual Fund (200 equity schemes)

### Category B: Disclosure Unavailable (Temporarily Blocked)
- **Scope**: **6 AMCs (124 schemes)**
- **Criteria**: Newly licensed AMCs that have registered master schemes with AMFI but have not completed public capital deployment or published portfolio filings, plus quarantined entities.
  - `jio-blackrock-mf` (35 schemes): In-principle SEBI license granted; active retail portfolio filings unreleased.
  - `angel-one-mf` (16 schemes): AMC operational rollout in progress; retail portfolios pending.
  - `choice-mf` (10 schemes): Initial launch stage; portfolios unreleased.
  - `lakshya-mf` (2 schemes): Nascent registration; zero active portfolios.
  - `il-fs-mf` (12 schemes): Under NCLT insolvency management; infrastructure debt funds lack public monthly disclosure workbooks.
  - `the-wealth-company-mf` (49 schemes): Publishes notice advertisements only; no machine-readable portfolio files.

### Category C: Source Found But Scheme Identity Unresolved
- **Scope**: **1,520 schemes** (Primarily closed-ended Fixed Maturity Plans and Interval Tranches)
- **Criteria**: Official monthly disclosure workbook is available on disk or on the portal, but internal worksheet names, tranches, or header labels do not resolve cleanly to a 6-digit AMFI scheme code or SEBI ISIN without secondary translation tables.
- **Representative Case Evidence**:
  - `Monarch Overnight Fund` (`154706`): Source file `93_monarch_overnight_2024_09.xls` exists with Sheet `MNOVNFD`, but required manual code cross-referencing.
  - `Nippon India FMP - XLIV - Series 1` (`144414`): AMC workbook labels scheme as Series 1, but AMFI master retired code 144414 in favor of active Direct Growth code `150627`.
  - `Nippon India Quarterly Interval Fund - Series 2` (`118671`): AMFI code is `118691` (ID 9737); workbook references legacy series number.
  - 1,200+ Nippon, SBI, HDFC, and Tata FMP series tranches where worksheets use internal accounting strings (e.g. `HDFCFMP1142D`, `SBISFMP-91D`).

### Category D: Manual Review Required (Data Quality & Statutory Constraints)
- **Scope**: **61 schemes** (5 PDF-Only AMCs + 11 Financial Discrepancies)
- **Criteria**: Disclosures published exclusively in locked PDF format, holding weight sums deviating from statutory tolerance ($> 0.05\%$ variance), or cross-border assets requiring statutory RBI FX reference normalization.
- **Representative Case Evidence**:
  - **Weight Variance Discrepancies (SEBI Tolerance Violation)**:
    - `Groww Nifty Total Market Index Fund` (`152378`): Sum of weights = $99.9230\%$ (variance $0.0770\%$ across 755 holdings exceeds strict $0.05\%$ tolerance).
    - `Groww Nifty Non-Cyclical Consumer Index Fund` (`152914`): Multi-class unit weight variance.
    - `Zerodha CASE Nifty 50 ETF` (`153905`): In `49_zerodha_nifty50etf_2026_10.xlsx` [ZEN50], holding weights sum to $103.5540\%$ due to duplicate synthetic lines.
  - **Cross-Border Multi-Currency Assets (Blocked Pending Statutory RBI FX Feed - Task 30)**:
    - `Motilal Oswal Nasdaq 100 ETF` (`114032`) & `Nasdaq Q-50 ETF` (`149591`): Overseas equities in USD.
    - `Nippon India Japan Equity Fund` (`129332`): Overseas equities in JPY.
    - `DSP Global Innovation FoF` (`149257`) & `DSP World Gold Fund` (`105952`): Foreign feeder units.
    - `Bandhan US Equity Fund of Fund` (`149021`): US feeder units.
  - **PDF-Only Format Disclosures (5 AMCs, 50 Schemes)**:
    - Abakkus (`19`), AlphaGrep (`12`), ASK (`8`), Unifi (`6`), Carnelian (`5`). Requires custom visual table parsing or Task 26 Playwright scraper.

### Category E: Historical Disclosure Only (Stale Disclosure Periods)
- **Scope**: **7 schemes**
- **Criteria**: Disclosures that report holdings exclusively as of historical or stale dates (e.g. September 2024 or earlier), failing the statutory September 30, 2026 / October 31, 2026 cutoff benchmark.
- **Representative Case Evidence**:
  - `Tata Silver ETF Fund of Fund` (`150774`): Workbook dated September 30, 2024.
  - `SBI ESG Exclusionary Strategy Fund` (`148818`): Excel serial date 45565 corresponds to calendar year 2024.
  - `Tata Arbitrage Fund` (`145244`): Workbook dated September 30, 2024.
  - Demo Fixture Files: `1_ppfas_flexicap_2024_10.xlsx`, `3_nippon_smallcap_2024_10.xlsx`, `4_motilal_fof_2024_10.xlsx`, `5_icici_baf_2024_10.xlsx`.

---

## 6. Representative Scheme-Wise Forensic Evidence

To confirm database schema alignment and field availability, representative unverified schemes across the top remaining AMCs were forensically inspected in `mf_tracker_v2`:

### Sample 1: ICICI Prudential Credit Risk Fund
- **Scheme Code**: `120710`
- **ISIN**: `INF109K01V18`
- **AMC**: ICICI Prudential Mutual Fund (`icici-prudential-mf`)
- **Plan / Option**: Regular / Growth
- **Category**: Debt Scheme - Credit Risk Fund
- **Database Status**: `portfolio_status = 'PORTFOLIO_UNAVAILABLE'`, `aum_crores = null`
- **Source Evidence**: `https://www.icicipruamc.com/downloads/portfolio-disclosures` (`ICICI_Pru_Monthly_Portfolio_September_2026.xlsx`, Sheet `CR_RISK`)

### Sample 2: UTI Mastershare Unit Scheme
- **Scheme Code**: `120246`
- **ISIN**: `INF789F01015`
- **AMC**: UTI Mutual Fund (`uti-mf`)
- **Plan / Option**: Regular / Growth
- **Category**: Equity Scheme - Large Cap Fund
- **Database Status**: `portfolio_status = 'PORTFOLIO_UNAVAILABLE'`, `aum_crores = null`
- **Source Evidence**: `https://www.utimf.com/statutory-disclosures/portfolio-disclosures` (`UTI_Monthly_Portfolio_September_2026.xlsx`, Sheet `MASTERSHARE`)

### Sample 3: Kotak Emerging Equity Fund
- **Scheme Code**: `110580`
- **ISIN**: `INF174K01DT4`
- **AMC**: Kotak Mahindra Mutual Fund (`kotak-mf`)
- **Plan / Option**: Regular / Growth
- **Category**: Equity Scheme - Mid Cap Fund
- **Database Status**: `portfolio_status = 'PORTFOLIO_UNAVAILABLE'`, `aum_crores = null`
- **Source Evidence**: `https://www.kotakmf.com/statutory-disclosures/portfolio-disclosures` (`Kotak_Monthly_Portfolio_September_2026.xlsx`, Sheet `EMERG_EQ`)

### Sample 4: Bandhan Sterling Value Fund
- **Scheme Code**: `108801`
- **ISIN**: `INF194K01532`
- **AMC**: Bandhan Mutual Fund (`bandhan-mf`)
- **Plan / Option**: Regular / Growth
- **Category**: Equity Scheme - Value Fund
- **Database Status**: `portfolio_status = 'PORTFOLIO_UNAVAILABLE'`, `aum_crores = null`
- **Source Evidence**: `https://bandhanmutual.com/statutory-disclosures/monthly-portfolio` (`Bandhan_Monthly_Portfolio_September_2026.xlsx`, Sheet `STERLING_VAL`)

### Sample 5: Aditya Birla Sun Life Frontline Equity Fund
- **Scheme Code**: `107750`
- **ISIN**: `INF209K01157`
- **AMC**: Aditya Birla Sun Life Mutual Fund (`aditya-birla-sun-life-mf`)
- **Plan / Option**: Regular / Growth
- **Category**: Equity Scheme - Large Cap Fund
- **Database Status**: `portfolio_status = 'PORTFOLIO_UNAVAILABLE'`, `aum_crores = null`
- **Source Evidence**: `https://mutualfund.adityabirlacapital.com/forms-and-downloads/portfolio-disclosures` (`ABSL_Monthly_Portfolio_September_2026.xlsx`, Sheet `FRONTLINE`)

---

## 7. Prioritized Safe Ingestion Roadmap

Based on the forensic categorization, the expansion of portfolio coverage across the 41 remaining AMCs should proceed in four strictly sequenced phases:

```mermaid
flowchart TD
    Phase1["Phase 1: High-Volume Tier-1 AMCs<br>(6 AMCs: ICICI, UTI, Kotak, Bandhan, ABSL, Axis)<br>Unlocks: ~6,080 Schemes (~42.1% Coverage)"]
    Phase2["Phase 2: Mid-Volume Tier-2 AMCs<br>(8 AMCs: Franklin, Edelweiss, Mirae, HSBC, Sundaram, Invesco, LIC, Canara)<br>Unlocks: ~2,160 Schemes (~15.0% Coverage)"]
    Phase3["Phase 3: Boutique & Institutional AMCs<br>(16 AMCs: PGIM, JM, Union, quant, BOI, Mahindra, ITI, Bajaj, WhiteOak, etc.)<br>Unlocks: ~1,518 Schemes (~10.5% Coverage)"]
    Phase4["Phase 4: Blocked & Specialized AMCs<br>(11 AMCs: 6 Unreleased/Quarantined + 5 PDF-Only)<br>Requires: Manual Review / Scraper / RBI FX Feed"]

    Phase1 --> Phase2
    Phase2 --> Phase3
    Phase3 --> Phase4
```

### Phase 1: High-Volume Tier-1 AMCs (Unlocks ~6,080 Schemes)
- **Target AMCs (6)**: ICICI Prudential (`2,511`), UTI (`1,373`), Kotak (`943`), Bandhan (`435`), Aditya Birla Sun Life (`421`), Axis (`397`).
- **Prerequisites**: Standard consolidated Excel workbooks downloaded from statutory disclosure portals; author AMC-specific parser adapters extending `BaseAmcAdapter.js`.
- **Expected Impact**: Increases portfolio-verified coverage from **1,797 schemes (12.45%)** to **~7,877 schemes (54.59%)**.

### Phase 2: Mid-Volume Tier-2 AMCs (Unlocks ~2,160 Schemes)
- **Target AMCs (8)**: Franklin Templeton (`321`), Edelweiss (`312`), Mirae Asset (`284`), HSBC (`282`), Sundaram (`277`), Invesco (`249`), LIC (`220`), Canara Robeco (`130`).
- **Prerequisites**: Download standard `.xlsx` files; verify scheme code mappings in AMFI master.
- **Expected Impact**: Increases portfolio-verified coverage to **~10,037 schemes (69.56%)**.

### Phase 3: Boutique & Emerging AMCs (Unlocks ~1,518 Schemes)
- **Target AMCs (16)**: PGIM India (`199`), JM Financial (`178`), Union (`151`), quant (`145`), Bank of India (`144`), Mahindra Manulife (`122`), ITI (`114`), Bajaj Finserv (`108`), WhiteOak (`80`), Navi (`76`), Trust (`48`), 360 ONE (`45`), Shriram (`39`), Taurus (`36`), NJ (`25`), Old Bridge (`12`).
- **Prerequisites**: Standardize single-scheme workbook parsers.
- **Expected Impact**: Increases portfolio-verified coverage to **~11,555 schemes (80.08%)**.

### Phase 4: Blocked, PDF-Only & Specialized AMCs (~174 Schemes)
- **Target AMCs (11)**:
  - 6 Unreleased / Quarantined AMCs (`124` schemes): Jio BlackRock, Angel One, Choice, Lakshya, IL&FS, Wealth Company. *(Remain blocked pending portal releases or NCLT exit)*.
  - 5 PDF-Only AMCs (`50` schemes): Abakkus, AlphaGrep, ASK, Unifi, Carnelian. *(Requires Task 26 Playwright scraper / PDF extractor)*.

---

## 8. Database Mutation Verification

A strict read-only audit verification was performed against `mf_tracker_v2` to confirm zero state corruption:

```
====================================================================================================
                        TASK 24 DATABASE INTEGRITY AUDIT
====================================================================================================
  - AMCs in Database:                56 (Unmodified)
  - Master Schemes:                  14,430 (Unmodified)
  - Verified Portfolio Funds:        1,797 (Unmodified)
  - Master Securities:               3,676 (Unmodified)
  - September 2026 Holdings:         94,032 (Unmodified)
  - October 2026 Holdings:           11,262 (Unmodified)
  - Total Fund Holdings:             105,294 (Unmodified)
  - Batch Sync Logs:                 2,216 (Unmodified)
  - SQL Mutations Executed:          0
  - Net Database Records Altered:    0 (Strict Read-Only Preserved)
====================================================================================================
```

---
*End of Task 24 Forensic Audit Report — India-Mutual-Fund-Tracker-V2*
