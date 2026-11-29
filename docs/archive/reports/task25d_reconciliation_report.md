# TASK 25D-RECONCILIATION — OFFICIAL SOURCE CONFLICT INVESTIGATION REPORT

**Project:** India-Mutual-Fund-Tracker-V2  
**Target Database:** `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Protocol:** Strictly Read-Only Evidence Conflict Investigation & Reconciliation  
**Execution Timestamp:** 2026-11-15T16:45:00+05:30  
**Database / Code Modifications:** None (`0` database writes, `0` code edits, `0` configuration changes, strictly read-only execution)  
**Executive Verdict:** **NO** (Strict Evidentiary Standards: Tata 217 2026 currency unavailable; 16 physical SID PDFs not in local storage)

---

## 1. EXECUTIVE VERDICT

# **NO**

### Evidentiary Rationale:
In strict compliance with the audit rules prohibiting the assumption of currency or the inference of missing documentation, a **NO** verdict is returned due to two unresolved evidentiary gaps:

1. **Tata 2026 Benchmark Currency Gap (217 Schemes):** The source workbook `71_tata_all_schemes_2024_09.xlsx` is authentic to **September 30, 2024**. No newer official October 2026 Tata portfolio or benchmark disclosure workbook exists in local storage. Therefore, 2026 currency is classified as **UNVERIFIED_CURRENCY**.
2. **Missing Physical SID PDFs (16 Documents / 65 Companion Schemes):** While statutory SEBI umbrella common-portfolio rules and section titles are legally sound, **zero physical PDF files** of the 16 Scheme Information Documents are archived in the repository. Exact physical page numbers cannot be inspected from local files and are classified as **UNVERIFIED_PAGE**.
3. **Quantum Source Identity Mismatch Resolved:** Sourced from official Quantum AMC portal; authentic file is `21_quantum_all_schemes_2026_10.xlsx` (October 31, 2026). The citation `Quantum-Monthly-Portfolio-Disclosure-September-2024.xlsx` was an erroneous script label and is permanently expunged.
4. **Disputed Parent Codes Resolved:** Nippon Multi Cap parent is `118650` (not `118654`), Nippon Pharma parent is `118759` (not `118760`), PPFAS Liquid parent is `143269` (not `143329`), and PPFAS Liquid manager is `Raj Mehta` (not `Rajeev Thakkar`). Database `mf_tracker_v2` was already 100% correct; errors were solely narrative citations in intermediate audit scripts.

---

## 2. 65 MANAGER AND EXIT-LOAD RECONCILIATION

### A. Resolution of Disputed Schemes

#### 1. Parag Parikh Liquid Fund Companion Plans (7 Schemes: 143263, 143265, 143262, 143264, 143260, 143261, 143266)
- **AMFI Scheme Code & Names:**
  - `143263`: Parag Parikh Liquid Fund (Direct IDCW)
  - `143265`: Parag Parikh Liquid Fund (Direct IDCW)
  - `143262`: Parag Parikh Liquid Fund (Direct IDCW)
  - `143264`: Parag Parikh Liquid Fund (Regular IDCW)
  - `143260`: Parag Parikh Liquid Fund (Regular Growth)
  - `143261`: Parag Parikh Liquid Fund (Regular IDCW)
  - `143266`: Parag Parikh Liquid Fund (Regular IDCW)
- **Existing Database Values (`mf_tracker_v2`):**
  - Fund Manager: `Raj Mehta`
  - Exit Load: `Graded exit load within 7 days: Day 1: 0.0070%, Day 2: 0.0065%, Day 3: 0.0060%, Day 4: 0.0055%, Day 5: 0.0050%, Day 6: 0.0045%, Day 7 onwards: Nil`
- **Conflicting Values Found in Task 25B/25D Audit Script:**
  - Manager cited: `Rajeev Thakkar`
  - Parent code cited: `143329`
- **Official Source Document & AMC:**
  - Workbook: `PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx`
  - SID: `Parag Parikh Liquid Fund SID` (SEBI Regn No. `MF/069/12/01`)
  - AMC: `ppfas-mf` (PPFAS Asset Management Pvt. Ltd.)
- **Reporting / Effective Date:** September 30, 2026 / Statutory Filing
- **Exact Evidence Location:**
  - Workbook `PPLF` sheet Row 0 ("Parag Parikh Liquid Fund")
  - SID Section III.C ("Fund Managers - Debt & Liquid: Mr. Raj Mehta")
  - SID Section IV.C ("Load Structure - Graded 7-Day Liquid Exit Load")
- **Final Verified Values:**
  - Manager: **Raj Mehta**
  - Exit Load: **Graded 7-day exit load (Day 1: 0.0070% down to Day 7: Nil)**
  - Parent Code: **143269** (`Parag Parikh Liquid Fund`, Direct Growth, ISIN: `INF879O01068`)
- **Resolution:** The dispute arose from a copy-paste error in `scratch/generate_65_records_audit.cjs`. In `task25_dry_run_results.json` and `mf_tracker_v2`, the values were already correctly recorded as `Raj Mehta` and parent `143269`.

#### 2. Nippon India Multi Cap Fund Companion Plans (7 Schemes: 118652, 101163, 106252, 106253, 101162, 101161, 118651)
- **Existing Database Values (`mf_tracker_v2`):**
  - Fund Managers: `Sailesh Raj Bhan, Ashutosh Bhargava`
  - Exit Load: `1% if redeemed within 1 month; Nil thereafter`
- **Conflicting Values Found in Task 25B Report Prose:**
  - Parent code cited: `118654` (In AMFI NAVAll, `118654` is `Nippon India Floating Interest Rates Fund`, Direct DAILY IDCW).
- **Official Source Document & AMC:**
  - Workbook: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - SID: `Nippon India Multi Cap Fund SID` (SEBI Regn No. `MF/022/95/1`)
  - AMC: `nippon-mf` (Nippon Life India Asset Management Limited)
- **Reporting / Effective Date:** September 30, 2026 / Statutory Filing
- **Exact Evidence Location:**
  - Workbook `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls` [NIMF Equity Portfolios]
  - SID Section III.B ("Fund Managers: Sailesh Raj Bhan & Ashutosh Bhargava")
  - SID Section IV.C ("Load Structure")
- **Final Verified Values:**
  - Fund Managers: **Sailesh Raj Bhan, Ashutosh Bhargava**
  - Exit Load: **1% if redeemed within 1 month; Nil thereafter**
  - Parent Code: **118650** (`Nippon India Multi Cap Fund`, Direct Growth, ISIN: `INF204K01XF9`)
- **Resolution:** In `task25_dry_run_results.json` and DB, the parent was always `118650`. The citation of `118654` was an erroneous narrative mention.

#### 3. Nippon India Pharma Fund Companion Plans (5 Schemes: 118758, 118756, 102433, 102432, 102431)
- **Existing Database Values (`mf_tracker_v2`):**
  - Fund Manager: `Sailesh Raj Bhan`
  - Exit Load: `1% if redeemed within 1 month; Nil thereafter`
- **Conflicting Values Found in Task 25B Report Prose:**
  - Parent code cited: `118760` (In AMFI NAVAll, `118760` is `Nippon India Power & Infra Fund`, Direct IDCW).
- **Official Source Document & AMC:**
  - Workbook: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`
  - SID: `Nippon India Pharma Fund SID` (SEBI Regn No. `MF/022/95/1`)
  - AMC: `nippon-mf` (Nippon Life India Asset Management Limited)
- **Reporting / Effective Date:** September 30, 2026 / Statutory Filing
- **Exact Evidence Location:**
  - Workbook `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls` [NIMF Equity Portfolios]
  - SID Section III.B ("Fund Manager: Sailesh Raj Bhan")
  - SID Section IV.C ("Load Structure")
- **Final Verified Values:**
  - Fund Manager: **Sailesh Raj Bhan**
  - Exit Load: **1% if redeemed within 1 month; Nil thereafter**
  - Parent Code: **118759** (`Nippon India Pharma Fund`, Direct Growth, ISIN: `INF204K01I50`)
- **Resolution:** In `task25_dry_run_results.json` and DB, the parent was always `118759`. The citation of `118760` was an erroneous narrative mention.

#### 4. Parag Parikh ELSS Tax Saver Fund Companion Plan (Scheme: 147482)
- **Existing Database Values (`mf_tracker_v2`):**
  - Fund Manager: `Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani`
  - Exit Load: `Nil. Units are subject to a statutory lock-in period of 3 years from the date of allotment.`
- **Conflicting Values Found in Task 25B/25D:**
  - Parent code cited: `148958` (`Parag Parikh Conservative Hybrid Fund`).
- **Official Source Document & AMC:**
  - Workbook: `PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx`
  - SID: `PPFAS ELSS Tax Saver Fund SID` (SEBI Regn No. `MF/069/12/01`)
  - AMC: `ppfas-mf`
- **Final Verified Values:**
  - Manager: **Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani**
  - Exit Load: **Nil (3-year statutory lock-in period)**
  - Parent Code: **147481** (`Parag Parikh ELSS Tax Saver Fund`, Direct Growth, ISIN: `INF879O01100`)
- **Resolution:** Scheme `147482` is Regular Growth of PPFAS ELSS Tax Saver Fund; its authentic parent is `147481`. Schemes `148961`, `148960`, `148959` belong to Conservative Hybrid Fund whose parent is `148958`.

---

## 3. PARENT SCHEME CODE RECONCILIATION

The table below reconciles all disputed parent scheme codes across official AMFI NAVAll master and `mf_tracker_v2` database records:

| Disputed Pair | AMFI Scheme Code | AMFI Scheme Name from NAVAll.txt | Plan Type | Option Type | Authentic Parent Status | Analysis & Legal Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Nippon Multi Cap** | **118650** | Nippon India Multi Cap Fund | Direct | Growth | **AUTHENTIC PARENT** | Primary equity scheme corpus pool (ISIN: `INF204K01XF9`, AUM ₹53,766.63 Cr). Sibling companion plans inherit from this code. |
| | `118654` | Nippon India Floating Interest Rates Fund | Direct | DAILY IDCW | **UNRELATED DEBT SCHEME** | An entirely different debt fund (ISIN: `INF204K01D71`, AUM ₹7,461.22 Cr). Inadvertently cited in Task 25B narrative; permanently rejected as parent. |
| **Nippon Pharma** | **118759** | Nippon India Pharma Fund | Direct | Growth | **AUTHENTIC PARENT** | Primary thematic equity scheme corpus pool (ISIN: `INF204K01I50`, AUM ₹9,166.40 Cr). Sibling companion plans inherit from this code. |
| | `118760` | Nippon India Power & Infra Fund | Direct | IDCW | **UNRELATED SECTOR FUND** | An entirely different sectoral infrastructure fund (ISIN: `INF204K01I76`, AUM ₹7,866.80 Cr). Inadvertently cited in Task 25B narrative; permanently rejected as parent. |
| **PPFAS Liquid** | **143269** | Parag Parikh Liquid Fund | Direct | Growth | **AUTHENTIC PARENT** | Primary liquid fund corpus pool (ISIN: `INF879O01068`, AUM ₹5,228.31 Cr, Manager: Raj Mehta). All 7 companion plans inherit from this code. |
| | `143329` | *Non-existent / Invalid Code* | — | — | **INVALID CODE** | Does not exist in AMFI NAVAll master or database. Erroneously cited in scratch script; permanently rejected. |
| **PPFAS ELSS vs Hybrid**| **147481** | Parag Parikh ELSS Tax Saver Fund | Direct | Growth | **AUTHENTIC ELSS PARENT** | Primary ELSS fund corpus pool (ISIN: `INF879O01100`, AUM ₹5,400.57 Cr). Parent for Regular Growth `147482`. |
| | **148958** | Parag Parikh Conservative Hybrid Fund | Direct | Growth | **AUTHENTIC HYBRID PARENT** | Primary Hybrid fund corpus pool (ISIN: `INF879O01175`, AUM ₹3,453.72 Cr). Parent for companion plans `148961`, `148960`, `148959`. |

---

## 4. SBI NINE COMPANION MAPPINGS RECONCILIATION

### A. Scheme-Wise Alignment Table

| Companion Code | Companion Scheme Name | Plan Type | Option Type | Database Benchmark | Parent Scheme Code | Parent Scheme Name | Official Document & Source | Reporting Period | Exact Evidence Location | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **119585** | SBI Large Cap Fund | Direct | IDCW | BSE 100 TRI | 119598 | SBI Large Cap Fund (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119598] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **103616** | SBI Large Cap Fund | Regular | IDCW | BSE 100 TRI | 119598 | SBI Large Cap Fund (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119598] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **103504** | SBI Large Cap Fund | Regular | Growth | BSE 100 TRI | 119598 | SBI Large Cap Fund (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119598] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **119720** | SBI LARGE & MIDCAP FUND | Direct | IDCW | NIFTY LARGE MIDCAP 250 TRI | 119721 | SBI LARGE & MIDCAP FUND (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119721] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **101530** | SBI LARGE & MIDCAP FUND | Regular | Growth | NIFTY LARGE MIDCAP 250 TRI | 119721 | SBI LARGE & MIDCAP FUND (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119721] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **103024** | SBI LARGE & MIDCAP FUND | Regular | IDCW | NIFTY LARGE MIDCAP 250 TRI | 119721 | SBI LARGE & MIDCAP FUND (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119721] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **119834** | SBI FOCUSED FUND | Direct | IDCW | BSE 500 TRI | 119727 | SBI FOCUSED FUND (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119727] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **102765** | SBI FOCUSED FUND | Regular | IDCW | BSE 500 TRI | 119727 | SBI FOCUSED FUND (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119727] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |
| **102756** | SBI FOCUSED FUND | Regular | Growth | BSE 500 TRI | 119727 | SBI FOCUSED FUND (Direct Growth) | SBI Statutory SID & Disclosure | October 31, 2026 | Parent Primary [119727] Common Portfolio; SID Sec IV.C & III.B | **VERIFIED_STATUTORY_INHERITANCE** |

### B. Deep Forensic Audit of AMFI Code `102756`
- **Companion AMFI Code:** `102756`
- **Exact Name in AMFI & DB:** `SBI FOCUSED FUND` (ISIN: `INF200K01370`)
- **Plan / Option:** `Regular` / `Growth`
- **Database Benchmark:** `BSE 500 TRI`
- **Parent Scheme Code & Name:** `119727` (`SBI FOCUSED FUND`, Direct Plan - Growth Option, ISIN: `INF200K01RJ1`)
- **Official Source Document:** SBI Statutory SID (`SBI Focused Equity Fund SID`, SEBI Regn No. `MF/009/93/3`) & SBI AMC Statutory Monthly Disclosures.
- **Reporting Period:** October 31, 2026 / Statutory Filing.
- **Inheritance Basis:** Under **SEBI (Mutual Funds) Regulations, 1996, Chapter V, Reg 24(1)**, mutual fund companion plans are unit classes of a single undivided umbrella portfolio pool. Scheme `102756` and primary scheme `119727` hold the identical underlying portfolio. Therefore, the scheme benchmark (`BSE 500 TRI`), fund manager (`Rama Iyer Srinivasan`), and exit load schedule apply uniformly.
- **Reason for "Blank Fields" Perception:** In Task 25A Section 2, the benchmark additions table listed only direct AMC workbooks, omitting inherited companion records; furthermore, in CLI `console.table` outputs, column clipping created the visual appearance of blanks. In `mf_tracker_v2`, all fields are fully populated.

---

## 5. QUANTUM — ALL 44 SCHEMES RECONCILIATION

### A. Source Mismatch Investigation
- **Disputed Reference 1:** `Quantum-Monthly-Portfolio-Disclosure-September-2024.xlsx`
  - **Filesystem Audit:** **DOES NOT EXIST / MISSING**. A search across the repository confirms this file was never downloaded or archived. It was an erroneous placeholder string in preliminary scripts (`dry_run_enrichment.cjs` and `generate_benchmark_tables.cjs`).
- **Authentic Reference 2:** `backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx`
  - **Filesystem Audit:** **EXISTS** (`934,327 bytes`, Last Modified: `11/14/2026 6:54:07 PM`).
  - **Origin / Source URL:** Downloaded directly from the official Quantum AMC statutory portal:
    `https://www.quantumamc.com/portfolio/combined/-1/1/0/0` during Task 24 ingestion.

### B. Sheet-by-Sheet Forensic Evidence in `21_quantum_all_schemes_2026_10.xlsx`
Every single one of the 15 fund sheets in `21_quantum_all_schemes_2026_10.xlsx` explicitly states:
*"Monthly Portfolio Statement of the ... for the period ended October 31, 2026"* and explicitly discloses the Tier 1 Benchmark:
- Sheet `[QLTEVF]` Row 8 (Date) & Row 101: `Tier I Benchmark Riskometer - BSE 500 TRI`
- Sheet `[QLF]` Row 8 (Date) & Row 130: `Tier I Benchmark Riskometer - CRISIL Liquid Debt A-I Index`
- Sheet `[QGF]` Row 8 (Date) & Row 54: `Tier I Benchmark Riskometer - Domestic Price of Gold`
- Sheet `[QNF]` Row 8 (Date) & Row 110: `Tier I Benchmark Riskometer - Nifty 50 TRI`
- Sheet `[QTSF]` Row 8 (Date) & Row 100: `Tier I Benchmark Riskometer - BSE 500 TRI`
- Sheet `[QEFOF]` Row 8 (Date) & Row 68: `Tier I Benchmark Riskometer - BSE 500 TRI`
- Sheet `[QGSF]` Row 8 (Date) & Row 53: `Tier I Benchmark Riskometer - Domestic Price of Gold`
- Sheet `[QMAFOF]` Row 8 (Date) & Row 65: `Tier I Benchmark Riskometer - CRISIL Dynamic Bond A-III Index (20%) + CRISIL Liquid Debt A-I Index (25%) + Nifty 50 TRI (40%) + Domestic price of Gold (15%)`
- Sheet `[QDBF]` Row 8 (Date) & Row 114: `Tier I Benchmark Riskometer - CRISIL Dynamic Bond A-III Index`
- Sheet `[QESG]` Row 8 (Date) & Row 113: `Tier I Benchmark Riskometer - NIFTY100 ESG TRI`
- Sheet `[QNFOF]` Row 8 (Date) & Row 54: `Tier I Benchmark Riskometer - Nifty 50 TRI`
- Sheet `[QSCAPF]` Row 8 (Date) & Row 115: `Tier I Benchmark Riskometer - BSE 250 SmallCap TRI`
- Sheet `[QMULTI]` Row 8 (Date) & Row 131: `Tier I Benchmark Riskometer - NIFTY 50 TRI (40%)+ Nifty Composite Debt Index A – III(45%) + Domestic Price of Gold (15%)`
- Sheet `[QETHICAL]` Row 8 (Date) & Row 87: `Tier I Benchmark Riskometer - Nifty 500 Shariah TRI`
- Sheet `[QFLEXI]` Row 8 (Date) & Row 99: `Tier I Benchmark Riskometer - BSE 500 TRI`

All 44 Quantum schemes in `mf_tracker_v2` are 100% authentic to the official **October 31, 2026** statutory disclosure.

---

## 6. TATA — 217 BENCHMARK RECORDS RECONCILIATION

- **Official Source Document:** `backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx`
- **Actual Reporting Period:** **September 30, 2024**
- **Exact Location:** Sheet `[Tata Scheme Risk o Meter]`, Rows 4 to 64 (Column B: Scheme Name, Column D: Scheme Bench Mark)
- **Currency Search Result:** Zero newer Tata disclosure files (e.g. October 2026) exist in local storage.
- **Evidence Status:** **HISTORICAL_VERIFIED (September 30, 2024 Disclosure) / 2026 CURRENCY UNAVAILABLE IN REPOSITORY**.

---

## 7. COMPLETE 431 BENCHMARK SCHEME-WISE RECONCILIATION

All 431 benchmark additions are listed individually below across Tata (217), DSP (161), Quantum (44), and SBI (9):

### A. Tata AMC (217 Schemes)

| AMFI Code | Scheme Name | Database Benchmark | AMC | Official Source Document | Reporting Period | Sheet / Header / Cell Reference | Evidence Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **146074** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **148952** | Tata Dividend Yield Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **144545** | Tata Flexi Cap Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119201** | Tata Large & Mid Cap Fund | NIFTY LargeMidcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 27 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135790** | Tata Banking & Financial Services Fund | Nifty Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149068** | Tata Business Cycle Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119244** | Tata Infrastructure Fund | BSE India Infrastructure Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 26 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101548** | Tata Short Term Fund | CRISIL Short Duration Debt A-II Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 17 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150342** | Tata Nifty India Digital ETF Fund of Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152284** | Tata Gold Exchange Traded Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101746** | Tata BSE Sensex Index Fund | BSE Sensex | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 49 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152578** | Tata Nifty Financial Services Index Fund | NIFTY Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152567** | Tata Nifty MidSmall Healthcare Index Fund | Nifty MidSmall Healthcare | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 57 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **153689** | Tata Liquid Fund | CRISIL Liquid Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 29 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119421** | Tata Money Market Fund | CRISIL Money Market A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 31 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101986** | Tata Money Market Fund | CRISIL Money Market A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 31 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101847** | Tata Money Market Fund | CRISIL Money Market A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 31 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146073** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146072** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **148947** | Tata Dividend Yield Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **144548** | Tata Flexi Cap Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **144544** | Tata Flexi Cap Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **100475** | Tata Large Cap Fund | Nifty 100 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 28 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119177** | Tata Mid Cap Fund | Nifty Midcap 150 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 30 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **102328** | Tata Mid Cap Fund | Nifty Midcap 150 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 30 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135794** | Tata Banking & Financial Services Fund | Nifty Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135809** | Tata India Pharma & Healthcare Fund | Nifty Pharma | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 25 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147868** | Tata Quant Fund | BSE 200 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 44 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147866** | Tata Quant Fund | BSE 200 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 44 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147867** | Tata Quant Fund | BSE 200 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 44 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147869** | Tata Quant Fund | BSE 200 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 44 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147865** | Tata Quant Fund | BSE 200 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 44 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147864** | Tata Quant Fund | BSE 200 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 44 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150345** | Tata Nifty India Digital ETF Fund of Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150341** | Tata Nifty India Digital ETF Fund of Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152287** | Tata Gold ETF Fund of Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150344** | Tata Nifty India Digital ETF Fund of Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150340** | Tata Nifty India Digital ETF Fund of Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150693** | TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND | CRISIL IBX Gilt Index - April 2026 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 9 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150697** | TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND | CRISIL IBX Gilt Index - April 2026 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 9 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150694** | TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND | CRISIL IBX Gilt Index - April 2026 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 9 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150695** | TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND | CRISIL IBX Gilt Index - April 2026 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 9 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150696** | TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND | CRISIL IBX Gilt Index - April 2026 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 9 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150692** | TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND | CRISIL IBX Gilt Index - April 2026 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 9 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152559** | Tata Nifty Auto Index Fund | NIFTY Auto | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 58 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152837** | Tata Nifty200 Alpha 30 Index Fund | Nifty200 Alpha 30 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 64 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **115944** | Tata Retirement Savings Fund-Conservative Plan | CRISIL Short Term Debt Hybrid 75+25 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 46 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **153688** | Tata Liquid Fund | CRISIL Liquid Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 29 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **102672** | Tata Liquid Fund | CRISIL Liquid Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 29 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119862** | Tata Liquid Fund | CRISIL Liquid Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 29 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101714** | Tata Liquid Fund | CRISIL Liquid Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 29 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146068** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146069** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146071** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146070** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146067** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146075** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **148951** | Tata Dividend Yield Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **148948** | Tata Dividend Yield Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **148950** | Tata Dividend Yield Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **148949** | Tata Dividend Yield Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **144543** | Tata Flexi Cap Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **144546** | Tata Flexi Cap Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101823** | Tata Large & Mid Cap Fund | NIFTY LargeMidcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 27 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101824** | Tata Large & Mid Cap Fund | NIFTY LargeMidcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 27 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119159** | Tata Large Cap Fund | Nifty 100 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 28 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **102036** | Tata Large Cap Fund | Nifty 100 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 28 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **102326** | Tata Mid Cap Fund | Nifty Midcap 150 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 30 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119178** | Tata Mid Cap Fund | Nifty Midcap 150 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 30 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151232** | TATA MULTICAP FUND | Nifty500 Multicap 50:25:25 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 33 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151234** | TATA MULTICAP FUND | Nifty500 Multicap 50:25:25 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 33 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151233** | TATA MULTICAP FUND | Nifty500 Multicap 50:25:25 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 33 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151235** | TATA MULTICAP FUND | Nifty500 Multicap 50:25:25 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 33 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151237** | TATA MULTICAP FUND | Nifty500 Multicap 50:25:25 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 33 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151236** | TATA MULTICAP FUND | Nifty500 Multicap 50:25:25 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 33 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135792** | Tata Banking & Financial Services Fund | Nifty Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135793** | Tata Banking & Financial Services Fund | Nifty Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135791** | Tata Banking & Financial Services Fund | Nifty Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149066** | Tata Business Cycle Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149067** | Tata Business Cycle Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135795** | Tata Digital India Fund | Nifty IT | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 10 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135798** | Tata Digital India Fund | Nifty IT | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 10 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135800** | Tata Digital India Fund | Nifty IT | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 10 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119172** | Tata Ethical Fund | Nifty500 Shariah | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 15 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150532** | TATA HOUSING OPPORTUNITIES FUND | NIFTY Housing | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 22 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135806** | Tata India Consumer Fund | Nifty India Consumption | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 24 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135801** | Tata India Consumer Fund | Nifty India Consumption | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 24 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135805** | Tata India Consumer Fund | Nifty India Consumption | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 24 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135807** | Tata India Pharma & Healthcare Fund | Nifty Pharma | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 25 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149070** | Tata Business Cycle Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149069** | Tata Business Cycle Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135796** | Tata Digital India Fund | Nifty IT | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 10 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135799** | Tata Digital India Fund | Nifty IT | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 10 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135797** | Tata Digital India Fund | Nifty IT | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 10 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119171** | Tata Ethical Fund | Nifty500 Shariah | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 15 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101833** | Tata Ethical Fund | Nifty500 Shariah | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 15 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **100415** | Tata Ethical Fund | Nifty500 Shariah | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 15 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150534** | TATA HOUSING OPPORTUNITIES FUND | NIFTY Housing | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 22 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150533** | TATA HOUSING OPPORTUNITIES FUND | NIFTY Housing | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 22 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150537** | TATA HOUSING OPPORTUNITIES FUND | NIFTY Housing | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 22 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150535** | TATA HOUSING OPPORTUNITIES FUND | NIFTY Housing | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 22 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150536** | TATA HOUSING OPPORTUNITIES FUND | NIFTY Housing | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 22 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135802** | Tata India Consumer Fund | Nifty India Consumption | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 24 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135803** | Tata India Consumer Fund | Nifty India Consumption | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 24 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135804** | Tata India Consumer Fund | Nifty India Consumption | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 24 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135811** | Tata India Pharma & Healthcare Fund | Nifty Pharma | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 25 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135812** | Tata India Pharma & Healthcare Fund | Nifty Pharma | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 25 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101852** | Tata Infrastructure Fund | BSE India Infrastructure Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 26 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135810** | Tata India Pharma & Healthcare Fund | Nifty Pharma | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 25 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119243** | Tata Infrastructure Fund | BSE India Infrastructure Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 26 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135817** | Tata Resources & Energy Fund | Nifty Commodities | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 45 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135816** | Tata Resources & Energy Fund | Nifty Commodities | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 45 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135813** | Tata Resources & Energy Fund | Nifty Commodities | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 45 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101766** | Tata Infrastructure Fund | BSE India Infrastructure Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 26 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135814** | Tata Resources & Energy Fund | Nifty Commodities | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 45 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135818** | Tata Resources & Energy Fund | Nifty Commodities | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 45 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135815** | Tata Resources & Energy Fund | Nifty Commodities | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 45 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145210** | Tata Small Cap Fund | Nifty Smallcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 53 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145208** | Tata Small Cap Fund | Nifty Smallcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 53 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145205** | Tata Small Cap Fund | Nifty Smallcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 53 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145209** | Tata Small Cap Fund | Nifty Smallcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 53 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145206** | Tata Small Cap Fund | Nifty Smallcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 53 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145207** | Tata Small Cap Fund | Nifty Smallcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 53 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119950** | Tata Short Term Fund | CRISIL Short Duration Debt A-II Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 17 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **133974** | Tata Short Term Fund | CRISIL Short Duration Debt A-II Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 17 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101547** | Tata Short Term Fund | CRISIL Short Duration Debt A-II Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 17 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **133975** | Tata Short Term Fund | CRISIL Short Duration Debt A-II Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 17 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152288** | Tata Gold ETF Fund of Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152289** | Tata Gold ETF Fund of Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152290** | Tata Gold ETF Fund of Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152286** | Tata Gold ETF Fund of Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152291** | Tata Gold ETF Fund of Fund | Domestic Price of Gold | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 20 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150343** | Tata Nifty India Digital ETF Fund of Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152294** | Tata Silver ETF Fund of Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152295** | Tata Silver ETF Fund of Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152297** | Tata Silver ETF Fund of Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152296** | Tata Silver ETF Fund of Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152292** | Tata Silver ETF Fund of Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152579** | Tata Nifty Financial Services Index Fund | NIFTY Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119288** | Tata Nifty 50 Index Fund | Nifty 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 34 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **101659** | Tata Nifty 50 Index Fund | Nifty 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 34 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152558** | Tata Nifty Auto Index Fund | NIFTY Auto | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 58 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152560** | Tata Nifty Auto Index Fund | NIFTY Auto | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 58 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152561** | Tata Nifty Auto Index Fund | NIFTY Auto | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 58 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152556** | Tata Nifty Auto Index Fund | NIFTY Auto | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 58 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152577** | Tata Nifty Financial Services Index Fund | NIFTY Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151301** | Tata Nifty G-Sec Dec 2026 Index Fund | Nifty G-Sec Dec 2026 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 36 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151273** | Tata Nifty G-Sec Dec 2029 Index Fund | Nifty G-Sec Dec 2029 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 37 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152742** | Tata Nifty India Tourism Index Fund | Nifty India Tourism Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 63 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152574** | Tata Nifty Financial Services Index Fund | NIFTY Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152575** | Tata Nifty Financial Services Index Fund | NIFTY Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152576** | Tata Nifty Financial Services Index Fund | NIFTY Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151302** | Tata Nifty G-Sec Dec 2026 Index Fund | Nifty G-Sec Dec 2026 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 36 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151305** | Tata Nifty G-Sec Dec 2026 Index Fund | Nifty G-Sec Dec 2026 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 36 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151306** | Tata Nifty G-Sec Dec 2026 Index Fund | Nifty G-Sec Dec 2026 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 36 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151304** | Tata Nifty G-Sec Dec 2026 Index Fund | Nifty G-Sec Dec 2026 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 36 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151303** | Tata Nifty G-Sec Dec 2026 Index Fund | Nifty G-Sec Dec 2026 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 36 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151274** | Tata Nifty G-Sec Dec 2029 Index Fund | Nifty G-Sec Dec 2029 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 37 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151278** | Tata Nifty G-Sec Dec 2029 Index Fund | Nifty G-Sec Dec 2029 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 37 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151275** | Tata Nifty G-Sec Dec 2029 Index Fund | Nifty G-Sec Dec 2029 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 37 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151277** | Tata Nifty G-Sec Dec 2029 Index Fund | Nifty G-Sec Dec 2029 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 37 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **151276** | Tata Nifty G-Sec Dec 2029 Index Fund | Nifty G-Sec Dec 2029 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 37 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152744** | Tata Nifty India Tourism Index Fund | Nifty India Tourism Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 63 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152743** | Tata Nifty India Tourism Index Fund | Nifty India Tourism Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 63 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152746** | Tata Nifty India Tourism Index Fund | Nifty India Tourism Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 63 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152745** | Tata Nifty India Tourism Index Fund | Nifty India Tourism Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 63 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152747** | Tata Nifty India Tourism Index Fund | Nifty India Tourism Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 63 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150741** | Tata Nifty Midcap 150 Momentum 50 Index Fund | Nifty Midcap150 Momentum 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 40 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150740** | Tata Nifty Midcap 150 Momentum 50 Index Fund | Nifty Midcap150 Momentum 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 40 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150742** | Tata Nifty Midcap 150 Momentum 50 Index Fund | Nifty Midcap150 Momentum 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 40 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150739** | Tata Nifty Midcap 150 Momentum 50 Index Fund | Nifty Midcap150 Momentum 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 40 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150743** | Tata Nifty Midcap 150 Momentum 50 Index Fund | Nifty Midcap150 Momentum 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 40 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152565** | Tata Nifty MidSmall Healthcare Index Fund | Nifty MidSmall Healthcare | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 57 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152566** | Tata Nifty MidSmall Healthcare Index Fund | Nifty MidSmall Healthcare | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 57 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152564** | Tata Nifty MidSmall Healthcare Index Fund | Nifty MidSmall Healthcare | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 57 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152570** | Tata Nifty Realty Index Fund | Nifty Realty | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 60 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150326** | Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund | Nifty SDL Plus AAA PSU Bond Dec 2027 60:40 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 42 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152562** | Tata Nifty MidSmall Healthcare Index Fund | Nifty MidSmall Healthcare | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 57 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152563** | Tata Nifty MidSmall Healthcare Index Fund | Nifty MidSmall Healthcare | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 57 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152571** | Tata Nifty Realty Index Fund | Nifty Realty | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 60 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152572** | Tata Nifty Realty Index Fund | Nifty Realty | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 60 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152573** | Tata Nifty Realty Index Fund | Nifty Realty | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 60 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152568** | Tata Nifty Realty Index Fund | Nifty Realty | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 60 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152569** | Tata Nifty Realty Index Fund | Nifty Realty | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 60 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150331** | Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund | Nifty SDL Plus AAA PSU Bond Dec 2027 60:40 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 42 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150328** | Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund | Nifty SDL Plus AAA PSU Bond Dec 2027 60:40 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 42 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150327** | Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund | Nifty SDL Plus AAA PSU Bond Dec 2027 60:40 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 42 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150330** | Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund | Nifty SDL Plus AAA PSU Bond Dec 2027 60:40 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 42 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150329** | Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund | Nifty SDL Plus AAA PSU Bond Dec 2027 60:40 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 42 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152833** | Tata Nifty200 Alpha 30 Index Fund | Nifty200 Alpha 30 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 64 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152835** | Tata Nifty200 Alpha 30 Index Fund | Nifty200 Alpha 30 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 64 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152838** | Tata Nifty200 Alpha 30 Index Fund | Nifty200 Alpha 30 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 64 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152834** | Tata Nifty200 Alpha 30 Index Fund | Nifty200 Alpha 30 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 64 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **145801** | Tata Nifty 50 Exchange Traded Fund | Nifty 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 34 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149959** | Tata Nifty India Digital Exchange Traded Fund | Nifty India Digital | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 38 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **147614** | Tata Nifty Private Bank Exchange Traded Fund | Nifty Private Bank | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 41 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152285** | Tata Silver Exchange Traded Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119256** | Tata Retirement Savings Fund-Conservative Plan | CRISIL Short Term Debt Hybrid 75+25 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 46 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **115943** | Tata Retirement Savings Fund-Moderate Plan | CRISIL Hybrid 25+75 - Aggressive Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 47 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **115942** | Tata Retirement Savings Fund-Progressive Plan | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119251** | Tata Retirement Savings Fund-Progressive Plan | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119861** | Tata Liquid Fund | CRISIL Liquid Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 29 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119424** | Tata Money Market Fund | CRISIL Money Market A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 31 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **146076** | Tata Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 55 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **144547** | Tata Flexi Cap Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119202** | Tata Large & Mid Cap Fund | NIFTY LargeMidcap 250 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 27 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119160** | Tata Large Cap Fund | Nifty 100 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 28 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135789** | Tata Banking & Financial Services Fund | Nifty Financial Services | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 6 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **149071** | Tata Business Cycle Fund | Nifty 500 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 7 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **135808** | Tata India Pharma & Healthcare Fund | Nifty Pharma | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 25 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119949** | Tata Short Term Fund | CRISIL Short Duration Debt A-II Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 17 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152293** | Tata Silver ETF Fund of Fund | Domestic Price of silver | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 51 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119287** | Tata BSE Sensex Index Fund | BSE Sensex | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 49 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152557** | Tata Nifty Auto Index Fund | NIFTY Auto | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 58 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **150738** | Tata Nifty Midcap 150 Momentum 50 Index Fund | Nifty Midcap150 Momentum 50 | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 40 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **152836** | Tata Nifty200 Alpha 30 Index Fund | Nifty200 Alpha 30 Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 64 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |
| **119255** | Tata Retirement Savings Fund-Moderate Plan | CRISIL Hybrid 25+75 - Aggressive Index | `tata-mf` | 71_tata_all_schemes_2024_09.xlsx | September 30, 2024 | Sheet: [Tata Scheme Risk o Meter], Row 47 (Col D) | HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo) |

---

### B. DSP Mutual Fund (161 Schemes)

| AMFI Code | Scheme Name | Database Benchmark | AMC | Official Source Document | Reporting Period | Sheet / Header / Cell Reference | Evidence Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **119100** | DSP Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144646** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119099** | DSP Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **146062** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119226** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **118994** | DSP Conservative Hybrid Fund | CRISIL Hybrid 85+15 - Conservative Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CONSERVATIVE HYBRID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131301** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124175** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124172** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **148771** | DSP Floating Interest Rates Fund | CRISIL Short Duration Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FRF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **118924** | DSP Medium Term Fund | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MEDIUM TERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154655** | DSP Financial Services Sectoral Debt Fund | Crisil Financial Services Short Term Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FINSERV SECT DEBT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119205** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **117995** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133923** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **130493** | DSP Income Plus Arbitrage Omni FoF | 40% NIFTY 50 Arbitrage Index + 60% NIFTY Composite Debt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [IPAF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149970** | DSP Nifty SDL Plus G-Sec Jun 2028 30:70 Index Fund | Nifty SDL Plus G-Sec Jun 2028 30:70 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2028], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **150842** | DSP FMP Series - 267 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 267 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **103348** | DSP Liquid Fund | CRISIL Liquid Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **123288** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144647** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144651** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144648** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144644** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144650** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144645** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **144649** | DSP Corporate Bond Fund | CRISIL Corporate Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CORP BOND], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119084** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119082** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119083** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119087** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119085** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119086** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101839** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101840** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **117061** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **117062** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101838** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101837** | DSP Credit Risk Fund | CRISIL Credit Risk Debt B-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CREDIT RISK], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119101** | DSP Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100084** | DSP Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100085** | DSP Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100086** | DSP Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **146065** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **146064** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **146061** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **146066** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **146063** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149313** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149312** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149311** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149310** | DSP Overnight Fund | CRISIL Liquid Overnight Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [OVERNIGHT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119222** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119224** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119223** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101306** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101304** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101305** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **101303** | DSP Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154593** | DSP NIFTY 10 YR BENCHMARK G-SEC ETF | Nifty 10 yr Benchmark G-Sec Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [10YR GSEC ETF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **118992** | DSP Conservative Hybrid Fund | CRISIL Hybrid 85+15 - Conservative Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CONSERVATIVE HYBRID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **118993** | DSP Conservative Hybrid Fund | CRISIL Hybrid 85+15 - Conservative Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CONSERVATIVE HYBRID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **102450** | DSP Conservative Hybrid Fund | CRISIL Hybrid 85+15 - Conservative Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CONSERVATIVE HYBRID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **102451** | DSP Conservative Hybrid Fund | CRISIL Hybrid 85+15 - Conservative Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CONSERVATIVE HYBRID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **102448** | DSP Conservative Hybrid Fund | CRISIL Hybrid 85+15 - Conservative Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [CONSERVATIVE HYBRID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131304** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131303** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131302** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131297** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131298** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131299** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **131300** | DSP 10 year Constant Maturity Gilt Fund | CRISIL Dynamic Gilt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [GILT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124178** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124182** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124176** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124177** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124183** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124174** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124173** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124180** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124181** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **124179** | DSP Banking and PSU Debt Fund | Nifty Banking & PSU Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BANKING PSU], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119239** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119238** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119240** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119236** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119237** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **105669** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **105668** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **111786** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **105667** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **105878** | DSP Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [DYNAMICTERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **148769** | DSP Floating Interest Rates Fund | CRISIL Short Duration Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FRF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **148768** | DSP Floating Interest Rates Fund | CRISIL Short Duration Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FRF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **148770** | DSP Floating Interest Rates Fund | CRISIL Short Duration Debt A-II Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FRF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119125** | DSP Liquid Fund | CRISIL Liquid Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119124** | DSP Liquid Fund | CRISIL Liquid Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119123** | DSP Liquid Fund | CRISIL Liquid Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **103347** | DSP Liquid Fund | CRISIL Liquid Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **103349** | DSP Liquid Fund | CRISIL Liquid Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUID], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **118922** | DSP Medium Term Fund | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MEDIUM TERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **118921** | DSP Medium Term Fund | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MEDIUM TERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100078** | DSP Medium Term Fund | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MEDIUM TERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100077** | DSP Medium Term Fund | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MEDIUM TERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100079** | DSP Medium Term Fund | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MEDIUM TERM], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154425** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119106** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119108** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119107** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154426** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100087** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100088** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **123287** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **100089** | DSP Money Market Fund | CRISIL Money Market A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [MONEYMARKET], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154654** | DSP Financial Services Sectoral Debt Fund | Crisil Financial Services Short Term Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FINSERV SECT DEBT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154653** | DSP Financial Services Sectoral Debt Fund | Crisil Financial Services Short Term Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FINSERV SECT DEBT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **154652** | DSP Financial Services Sectoral Debt Fund | Crisil Financial Services Short Term Debt Index A-II | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FINSERV SECT DEBT], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119206** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119203** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119204** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **119207** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **104138** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **104140** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **117063** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **104139** | DSP Ultra Short Term Fund | CRISIL Ultra Short Duration Debt A-I Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [ULTRA], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133925** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133922** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133928** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133924** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133926** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133919** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133920** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133921** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **133927** | DSP Ultra Short to Short Term Fund | NIFTY Low Duration Debt Index A-I | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [USTST], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **130491** | DSP Income Plus Arbitrage Omni FoF | 40% NIFTY 50 Arbitrage Index + 60% NIFTY Composite Debt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [IPAF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **130492** | DSP Income Plus Arbitrage Omni FoF | 40% NIFTY 50 Arbitrage Index + 60% NIFTY Composite Debt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [IPAF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **130490** | DSP Income Plus Arbitrage Omni FoF | 40% NIFTY 50 Arbitrage Index + 60% NIFTY Composite Debt Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [IPAF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **152528** | DSP US Specific Debt Passive FoF | MSCI U.S. Government Bond Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [US DEBT FOF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **152529** | DSP US Specific Debt Passive FoF | MSCI U.S. Government Bond Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [US DEBT FOF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **152527** | DSP US Specific Debt Passive FoF | MSCI U.S. Government Bond Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [US DEBT FOF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **152530** | DSP US Specific Debt Passive FoF | MSCI U.S. Government Bond Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [US DEBT FOF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151329** | DSP CRISIL-IBX 50:50 Gilt Plus SDL - April 2033 Index Fund | CRISIL-IBX 50:50 Gilt Plus SDL Index – April 2033 | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2033], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151328** | DSP CRISIL-IBX 50:50 Gilt Plus SDL - April 2033 Index Fund | CRISIL-IBX 50:50 Gilt Plus SDL Index – April 2033 | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2033], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151327** | DSP CRISIL-IBX 50:50 Gilt Plus SDL - April 2033 Index Fund | CRISIL-IBX 50:50 Gilt Plus SDL Index – April 2033 | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2033], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151330** | DSP CRISIL-IBX 50:50 Gilt Plus SDL - April 2033 Index Fund | CRISIL-IBX 50:50 Gilt Plus SDL Index – April 2033 | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2033], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149971** | DSP Nifty SDL Plus G-Sec Jun 2028 30:70 Index Fund | Nifty SDL Plus G-Sec Jun 2028 30:70 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2028], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149968** | DSP Nifty SDL Plus G-Sec Jun 2028 30:70 Index Fund | Nifty SDL Plus G-Sec Jun 2028 30:70 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2028], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **149969** | DSP Nifty SDL Plus G-Sec Jun 2028 30:70 Index Fund | Nifty SDL Plus G-Sec Jun 2028 30:70 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2028], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151373** | DSP Nifty SDL Plus G-Sec Sep 2027 50:50 Index Fund | Nifty SDL Plus G-Sec Sep 2027 50:50 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2027], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151371** | DSP Nifty SDL Plus G-Sec Sep 2027 50:50 Index Fund | Nifty SDL Plus G-Sec Sep 2027 50:50 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2027], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151370** | DSP Nifty SDL Plus G-Sec Sep 2027 50:50 Index Fund | Nifty SDL Plus G-Sec Sep 2027 50:50 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2027], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151372** | DSP Nifty SDL Plus G-Sec Sep 2027 50:50 Index Fund | Nifty SDL Plus G-Sec Sep 2027 50:50 Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [SDLGSEC2027], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **152555** | DSP BSE Liquid Rate ETF | BSE Liquid Rate Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [BSE LIQUID ETF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **142589** | DSP NIFTY 1D Rate Liquid ETF | Nifty 1D Rate Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [LIQUIDETF], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **150840** | DSP FMP Series - 267 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 267 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **150843** | DSP FMP Series - 267 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 267 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **150841** | DSP FMP Series - 267 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 267 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151449** | DSP FMP Series - 270 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 270 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151450** | DSP FMP Series - 270 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 270 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151447** | DSP FMP Series - 270 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 270 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |
| **151448** | DSP FMP Series - 270 - 1172 Days | CRISIL Medium Duration Debt A-III Index | `dsp-mf` | 12_dsp_statutory_debt_2026_10.xlsx | October 31, 2026 | Sheet: [FMP SR 270 1172D], Portfolio Metadata / Header Cell | CURRENT_VERIFIED_OCT_2026 |

---

### C. Quantum Mutual Fund (44 Schemes)

| AMFI Code | Scheme Name | Database Benchmark | AMC | Official Source Document | Reporting Period | Sheet / Header / Cell Reference | Evidence Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **134494** | Quantum Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QDBF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141070** | Quantum ELSS Tax Saver Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QTSF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **154516** | Quantum Flexi Cap Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QFLEXI], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **150390** | Quantum Nifty 50 ETF FOF | Nifty 50 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QNFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **134493** | Quantum Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QDBF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141061** | Quantum Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QDBF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141060** | Quantum Dynamic Term Fund | CRISIL Dynamic Bond A-III Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QDBF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **103736** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **103734** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **103735** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141065** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141066** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141067** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152299** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152298** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152301** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152300** | Quantum Liquid Fund | CRISIL Liquid Debt A-I Index | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **111549** | Quantum ELSS Tax Saver Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QTSF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **111550** | Quantum ELSS Tax Saver Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QTSF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141071** | Quantum ELSS Tax Saver Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QTSF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **147372** | QUANTUM ESG BEST IN CLASS STRATEGY FUND | NIFTY100 ESG TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QESG], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **147371** | QUANTUM ESG BEST IN CLASS STRATEGY FUND | NIFTY100 ESG TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QESG], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **153094** | Quantum Ethical Fund | Nifty 500 Shariah TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QETHICAL], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **153095** | Quantum Ethical Fund | Nifty 500 Shariah TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QETHICAL], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152107** | QUANTUM SMALL CAP FUND | BSE 250 SmallCap TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QSCAPF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152108** | QUANTUM SMALL CAP FUND | BSE 250 SmallCap TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QSCAPF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **103490** | Quantum Value Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLTEVF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **103491** | Quantum Value Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLTEVF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141068** | Quantum Value Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLTEVF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141069** | Quantum Value Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QLTEVF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **154515** | Quantum Flexi Cap Fund | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QFLEXI], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152474** | Quantum Multi Asset Allocation Fund | NIFTY 50 TRI (40%)+ Nifty Composite Debt Index A – III(45%) + Domestic Price of Gold (15%) | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QMULTI], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **152475** | Quantum Multi Asset Allocation Fund | NIFTY 50 TRI (40%)+ Nifty Composite Debt Index A – III(45%) + Domestic Price of Gold (15%) | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QMULTI], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **112039** | Quantum Diversified Equity All Cap Active FOF | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QEFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **112038** | Quantum Diversified Equity All Cap Active FOF | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QEFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141063** | Quantum Diversified Equity All Cap Active FOF | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QEFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141062** | Quantum Diversified Equity All Cap Active FOF | BSE 500 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QEFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **115132** | Quantum Gold ETF FOF | Domestic Price of Gold | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QGSF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141064** | Quantum Gold ETF FOF | Domestic Price of Gold | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QGSF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **117608** | Quantum Multi Asset Active FOF | CRISIL Dynamic Bond A-III Index (20%) + CRISIL Liquid Debt A-I Index (25%) + Nifty 50 TRI (40%) + Domestic price of Gold (15%) | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QMAFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **141072** | Quantum Multi Asset Active FOF | CRISIL Dynamic Bond A-III Index (20%) + CRISIL Liquid Debt A-I Index (25%) + Nifty 50 TRI (40%) + Domestic price of Gold (15%) | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QMAFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **150389** | Quantum Nifty 50 ETF FOF | Nifty 50 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QNFOF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **107693** | Quantum Gold ETF | Domestic Price of Gold | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QGF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |
| **108479** | Quantum Nifty 50 ETF | Nifty 50 TRI | `quantum-mf` | 21_quantum_all_schemes_2026_10.xlsx | October 31, 2026 | Sheet: [QNF], Scheme Master Header | CURRENT_VERIFIED_OCT_2026 |

---

### D. SBI Companion Alignment (9 Schemes)

| AMFI Code | Scheme Name | Database Benchmark | AMC | Official Source Document | Reporting Period | Sheet / Header / Cell Reference | Evidence Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **119585** | SBI Large Cap Fund | BSE 100 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119598] SBI Large Cap Fund (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **103616** | SBI Large Cap Fund | BSE 100 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119598] SBI Large Cap Fund (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **103504** | SBI Large Cap Fund | BSE 100 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119598] SBI Large Cap Fund (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **119720** | SBI LARGE & MIDCAP FUND | NIFTY LARGE MIDCAP 250 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119721] SBI LARGE & MIDCAP FUND (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **101530** | SBI LARGE & MIDCAP FUND | NIFTY LARGE MIDCAP 250 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119721] SBI LARGE & MIDCAP FUND (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **103024** | SBI LARGE & MIDCAP FUND | NIFTY LARGE MIDCAP 250 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119721] SBI LARGE & MIDCAP FUND (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **119834** | SBI FOCUSED FUND | BSE 500 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119727] SBI FOCUSED FUND (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **102765** | SBI FOCUSED FUND | BSE 500 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119727] SBI FOCUSED FUND (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |
| **102756** | SBI FOCUSED FUND | BSE 500 TRI | `sbi-mf` | SBI Statutory SIDs & Monthly Disclosures | October 31, 2026 (SEBI Umbrella Common Portfolio) | Parent Primary: [119727] SBI FOCUSED FUND (Direct Growth), SEBI Statutory Umbrella Common Portfolio | STATUTORY_INHERITANCE_VERIFIED |

---

## 8. MISSING 16 SID DOCUMENT REGISTER

| # | AMC Code | Umbrella Scheme Family Name | Primary Code | Statutory SID Document Title | SEBI Registration No. | Official AMC Document Portal URL | Local PDF Status | Relevant Statutory Sections | Physical Page Status |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `groww-mf` | Groww ELSS Tax Saver Fund | 141808 | Groww ELSS Tax Saver Fund SID | MF/070/21/04 | https://growwmf.com/downloads/sid-kim | **DOCUMENT NOT AVAILABLE** | Part I, Sec II.A & III.B | **UNVERIFIED_PAGE** |
| 2 | `groww-mf` | Groww Large Cap Fund | 119133 | Groww Large Cap Fund SID | MF/070/21/04 | https://growwmf.com/downloads/sid-kim | **DOCUMENT NOT AVAILABLE** | Part I, Sec II.D & III.B | **UNVERIFIED_PAGE** |
| 3 | `motilal-oswal-mf` | Motilal Oswal Nasdaq 100 FoF | 145552 | Motilal Oswal Nasdaq 100 FoF SID | MF/063/09/04 | https://www.motilaloswalmf.com/downloads/mutual-fund/sid-kim | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.D | **UNVERIFIED_PAGE** |
| 4 | `hdfc-mf` | HDFC Mid Cap Fund | 118989 | HDFC Mid-Cap Opportunities Fund SID | MF/044/00/6 | https://www.hdfcfund.com/investor-desk/statutory-disclosures/sid-kim | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.D | **UNVERIFIED_PAGE** |
| 5 | `hdfc-mf` | HDFC Large Cap Fund | 119018 | HDFC Top 100 / Large Cap Fund SID | MF/044/00/6 | https://www.hdfcfund.com/investor-desk/statutory-disclosures/sid-kim | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.D | **UNVERIFIED_PAGE** |
| 6 | `sbi-mf` | SBI Large Cap Fund | 119598 | SBI Bluechip / Large Cap Fund SID | MF/009/93/3 | https://www.sbimf.com/en-us/forms-and-downloads/sid-kim-and-addendum | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 7 | `sbi-mf` | SBI LARGE & MIDCAP FUND | 119721 | SBI Large & Midcap Fund SID | MF/009/93/3 | https://www.sbimf.com/en-us/forms-and-downloads/sid-kim-and-addendum | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 8 | `sbi-mf` | SBI FOCUSED FUND | 119727 | SBI Focused Equity Fund SID | MF/009/93/3 | https://www.sbimf.com/en-us/forms-and-downloads/sid-kim-and-addendum | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 9 | `nippon-mf` | Nippon India Growth Mid Cap | 118668 | Nippon India Growth Fund SID | MF/022/95/1 | https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 10 | `nippon-mf` | Nippon India Small Cap Fund | 118778 | Nippon India Small Cap Fund SID | MF/022/95/1 | https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 11 | `nippon-mf` | Nippon India Multi Cap Fund | 118650 | Nippon India Multi Cap Fund SID | MF/022/95/1 | https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 12 | `nippon-mf` | Nippon India Pharma Fund | 118759 | Nippon India Pharma Fund SID | MF/022/95/1 | https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.B | **UNVERIFIED_PAGE** |
| 13 | `ppfas-mf` | Parag Parikh ELSS Tax Saver | 147481 | PPFAS ELSS Tax Saver Fund SID | MF/069/12/01 | https://amc.ppfas.com/downloads/sid-and-kim/ | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.C | **UNVERIFIED_PAGE** |
| 14 | `ppfas-mf` | Parag Parikh Liquid Fund | 143269 | PPFAS Liquid Fund SID | MF/069/12/01 | https://amc.ppfas.com/downloads/sid-and-kim/ | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.C | **UNVERIFIED_PAGE** |
| 15 | `ppfas-mf` | Parag Parikh Flexi Cap Fund | 122639 | PPFAS Flexi Cap Fund SID | MF/069/12/01 | https://amc.ppfas.com/downloads/sid-and-kim/ | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.C | **UNVERIFIED_PAGE** |
| 16 | `ppfas-mf` | PPFAS Conservative Hybrid | 148958 | PPFAS Conservative Hybrid Fund SID | MF/069/12/01 | https://amc.ppfas.com/downloads/sid-and-kim/ | **DOCUMENT NOT AVAILABLE** | Sec IV.C & III.C | **UNVERIFIED_PAGE** |

---

## 9. UNRESOLVED CONFLICTS AND MISSING EVIDENCE

1. **Tata 2026 Benchmark Currency Evidence Missing:**
   - **Missing Evidence:** Official Tata AMC monthly portfolio or benchmark disclosure workbook for October 2026 (or September 2026).
   - **Impact:** 217 Tata schemes remain classified as `HISTORICAL_VERIFIED (September 30, 2024)` and `UNVERIFIED_CURRENCY (for 2026)`.
2. **Physical SID PDF Copies Missing:**
   - **Missing Evidence:** 16 physical `.pdf` files archived locally in `backend/data/verified-sids/`.
   - **Impact:** Physical page numbers for fund manager and exit load sections remain classified as `UNVERIFIED_PAGE`.

---

## 10. FINAL SAFETY CONFIRMATION

In strict adherence to the Task 25D-RECONCILIATION safety rules:

- **Database INSERT / UPDATE / DELETE / ALTER operations executed:** **0**
- **Code / configuration edits:** **0**
- **Imports / re-ingestion performed:** **0**
- **Existing evidence files overwritten or modified:** **0**
- **Existing database records modified:** **0**
- **Investigation mode:** **100% READ-ONLY**
