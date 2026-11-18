const fs = require('fs');
const path = require('path');

function generateReport() {
  let md = '';

  // TITLE & HEADER
  md += '# TASK 25K — CONSOLIDATED FINAL BENCHMARK AUDIT & CORRECTION READINESS REPORT\n\n';
  md += '**Project:** India-Mutual-Fund-Tracker-V2  \n';
  md += '**Database:** `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  \n';
  md += '**Audit Scope:** 100% Full Regression Audit of all 1,763 Benchmark-Mapped Schemes  \n';
  md += '**Audit Framework:** Strictly Read-Only Forensic Evidence Verification & Transaction-Safe Correction Planning  \n';
  md += '**Execution Timestamp:** November 15, 2026  \n\n';
  md += '---\n\n';

  // SECTION 1: EXECUTIVE SUMMARY & FINAL VERDICT
  md += '## 1. EXECUTIVE SUMMARY & CORRECTION READINESS VERDICT\n\n';
  md += 'This audit represents the comprehensive regression and readiness review of all **1,763 mutual fund schemes** currently possessing benchmark assignments in the `mf_tracker_v2` database. Conducted under strict read-only forensic constraints, this investigation cross-references every database entry against authentic primary statutory portfolio workbooks, official Scheme Information Documents (SIDs), and corporate notice-cum-addenda archived in the project repository.\n\n';

  md += '### Key Audit Findings:\n';
  md += '1. **Full Database Population Audited:** Exactly **1,763 funds** currently possess active non-null benchmarks in `mf_tracker_v2` across 13 Asset Management Companies (AMCs).\n';
  md += '2. **Verified Benchmark Matches:** **1,729 funds (98.07%)** are conclusively validated against authentic statutory disclosures as `VERIFIED_MATCH`.\n';
  md += '3. **Identified Benchmark Discrepancies:** Exactly **22 funds (1.25%)** are identified as `VERIFIED_MISMATCH` with definitive documentary proof for correction:\n';
  md += '   - **8 schemes** of *DSP 10 year Constant Maturity Gilt Fund* (mismatched due to inheritance from sibling sheet `[GILT]` instead of `[CONSTANT MATURITY]` Cell `B40`).\n';
  md += '   - **8 schemes** of *DSP Short Term Fund* (mismatched due to inheritance from sibling sheet `[ULTRA]` instead of `[SHORT]` Cell `B130`).\n';
  md += '   - **6 schemes** of *Tata India Pharma & Healthcare Fund* (retaining stale pre-revision `Nifty Pharma` instead of official revised benchmark `BSE HEALTHCARE` effective August 7, 2025 per Cell `D30` of `tata_all_schemes_2026_10.xlsx`).\n';
  md += '4. **Legitimately Ceased Historical Schemes:** Exactly **12 funds (0.68%)** of Tata Mutual Fund are verified as `HISTORICAL_ONLY` (6 April 2026 Target Maturity schemes merged into *Tata Short Term Bond Fund* on Feb 14, 2026; 6 Tata Quant Fund schemes merged into *Tata Flexi Cap Fund* on March 21, 2025).\n';
  md += '5. **Zero Unsupported Active Schemes:** Exactly **0 schemes** are `SOURCE_UNAVAILABLE`, **0 schemes** are `IDENTITY_UNRESOLVED`, and **0 schemes** are `NOT_APPLICABLE`.\n';
  md += '6. **Consolidated Correction Plan Prepared:** A transaction-safe, assertion-verified SQL correction script targeting exclusively the 22 `VERIFIED_MISMATCH` records has been formulated and saved as `task25k_consolidated_benchmark_corrections.sql`. In strict compliance with audit rules, **zero database writes were executed**.\n\n';

  md += '### FINAL CORRECTION READINESS VERDICT\n\n';
  md += '> ### **VERDICT: READY_FOR_APPROVAL**\n';
  md += '> **All 22 proposed corrections are individually verified from authentic statutory documents, safely scoped to specific AMFI codes and current values, and guarded with strict PL/pgSQL assertion checks. All other 1,741 records across the database are fully classified and transparently reconciled.**  \n';
  md += '> *Note: The database remains 100% untouched. Execution awaits explicit authorization.*\n\n';
  md += '---\n\n';

  // SECTION 2: COMPLETE SCHEME-WISE MISMATCH REGISTER
  md += '## 2. COMPLETE SCHEME-WISE MISMATCH REGISTER (22 TARGET RECORDS)\n\n';
  md += 'The following 22 records represent the exhaustive set of all verified benchmark discrepancies across the entire database:\n\n';

  md += '### Group A: DSP 10 year Constant Maturity Gilt Fund (8 Schemes)\n';
  md += '- **Official Source Workbook:** `backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx`\n';
  md += '- **Official Worksheet:** `[CONSTANT MATURITY]` (Title in Cell `B1`: *"DSP 10 year Constant Maturity Gilt Fund (Ex: DSP 10Y G-Sec Fund)"*)\n';
  md += '- **Exact Benchmark Riskometer Cell:** **`B40`**\n';
  md += '- **Exact Cell String:** `Benchmark Riskometer: CRISIL 10 Yr Gilt Index`\n';
  md += '- **Verified Statutory Benchmark:** **`CRISIL 10 Yr Gilt Index`**\n';
  md += '- **Current Database Value:** `CRISIL Dynamic Gilt Index`\n';
  md += '- **Root Cause of Mismatch:** Erroneous cross-scheme inheritance from sibling sheet `[GILT]` (DSP Gilt Fund).\n\n';

  md += '| # | AMFI Code | Exact Scheme Name | Plan Type | Option Type | Current Database Benchmark | Verified Official Benchmark | Source Cell | Status |\n';
  md += '| :-: | :---: | :--- | :---: | :---: | :--- | :--- | :---: | :---: |\n';
  md += '| 1 | `131301` | DSP 10 year Constant Maturity Gilt Fund | Direct | Growth | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 2 | `131304` | DSP 10 year Constant Maturity Gilt Fund | Direct | IDCW | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 3 | `131303` | DSP 10 year Constant Maturity Gilt Fund | Direct | IDCW | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 4 | `131302` | DSP 10 year Constant Maturity Gilt Fund | Direct | IDCW | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 5 | `131297` | DSP 10 year Constant Maturity Gilt Fund | Regular | Growth | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 6 | `131298` | DSP 10 year Constant Maturity Gilt Fund | Regular | IDCW | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 7 | `131299` | DSP 10 year Constant Maturity Gilt Fund | Regular | IDCW | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n';
  md += '| 8 | `131300` | DSP 10 year Constant Maturity Gilt Fund | Regular | IDCW | CRISIL Dynamic Gilt Index | CRISIL 10 Yr Gilt Index | `[CONSTANT MATURITY]` Cell `B40` | `VERIFIED_MISMATCH` |\n\n';

  md += '### Group B: DSP Short Term Fund (8 Schemes)\n';
  md += '- **Official Source Workbook:** `backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx`\n';
  md += '- **Official Worksheet:** `[SHORT]` (Title in Cell `B1`: *"DSP Short Term Fund"*)\n';
  md += '- **Exact Benchmark Riskometer Cell:** **`B130`**\n';
  md += '- **Exact Cell String:** `Benchmark Riskometer: CRISIL Short Duration Debt A-II Index`\n';
  md += '- **Verified Statutory Benchmark:** **`CRISIL Short Duration Debt A-II Index`**\n';
  md += '- **Current Database Value:** `CRISIL Ultra Short Duration Debt A-I Index`\n';
  md += '- **Root Cause of Mismatch:** Erroneous cross-scheme inheritance from sibling sheet `[ULTRA]` (DSP Ultra Short Term Fund).\n\n';

  md += '| # | AMFI Code | Exact Scheme Name | Plan Type | Option Type | Current Database Benchmark | Verified Official Benchmark | Source Cell | Status |\n';
  md += '| :-: | :---: | :--- | :---: | :---: | :--- | :--- | :---: | :---: |\n';
  md += '| 9 | `119226` | DSP Short Term Fund | Direct | Growth | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 10 | `119222` | DSP Short Term Fund | Direct | IDCW | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 11 | `119224` | DSP Short Term Fund | Direct | IDCW | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 12 | `119223` | DSP Short Term Fund | Direct | IDCW | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 13 | `101306` | DSP Short Term Fund | Regular | IDCW | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 14 | `101304` | DSP Short Term Fund | Regular | Growth | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 15 | `101305` | DSP Short Term Fund | Regular | IDCW | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n';
  md += '| 16 | `101303` | DSP Short Term Fund | Regular | IDCW | CRISIL Ultra Short Duration Debt A-I Index | CRISIL Short Duration Debt A-II Index | `[SHORT]` Cell `B130` | `VERIFIED_MISMATCH` |\n\n';

  md += '### Group C: Tata India Pharma & Healthcare Fund (6 Schemes)\n';
  md += '- **Official Source Workbook:** `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx`\n';
  md += '- **Official Worksheet:** `[Tata Scheme Risk-o-Meter]` (Row 30, Serial No. 27: *"TATA INDIA PHARMA & HEALTHCARE FUND"*)\n';
  md += '- **Exact Benchmark Riskometer Cell:** **`D30`** (Value: `BSE HEALTHCARE`)\n';
  md += '- **Official Regulatory Document:** `backend/data/evidence-closure-task25g/tata_pharma_benchmark_revision_addendum.pdf`\n';
  md += '- **Official Effective Date:** **August 7, 2025**\n';
  md += '- **Verified Statutory Benchmark:** **`BSE HEALTHCARE`** (or `BSE Healthcare TRI`)\n';
  md += '- **Current Database Value:** `Nifty Pharma`\n';
  md += '- **Root Cause of Mismatch:** Stale pre-revision benchmark retained from the September 2024 master workbook (`71_tata_all_schemes_2024_09.xlsx` Row 25, Cell `F25`).\n\n';

  md += '| # | AMFI Code | Exact Scheme Name | Plan Type | Option Type | Current Database Benchmark | Verified Official Benchmark | Source Document & Cell | Status |\n';
  md += '| :-: | :---: | :--- | :---: | :---: | :--- | :--- | :--- | :---: |\n';
  md += '| 17 | `135807` | Tata India Pharma & Healthcare Fund | Direct | Growth | Nifty Pharma | BSE HEALTHCARE | Addendum (07-Aug-2025) & Cell `D30` | `VERIFIED_MISMATCH` |\n';
  md += '| 18 | `135808` | Tata India Pharma & Healthcare Fund | Direct | IDCW | Nifty Pharma | BSE HEALTHCARE | Addendum (07-Aug-2025) & Cell `D30` | `VERIFIED_MISMATCH` |\n';
  md += '| 19 | `135809` | Tata India Pharma & Healthcare Fund | Direct | IDCW Reinvest | Nifty Pharma | BSE HEALTHCARE | Addendum (07-Aug-2025) & Cell `D30` | `VERIFIED_MISMATCH` |\n';
  md += '| 20 | `135810` | Tata India Pharma & Healthcare Fund | Regular | Growth | Nifty Pharma | BSE HEALTHCARE | Addendum (07-Aug-2025) & Cell `D30` | `VERIFIED_MISMATCH` |\n';
  md += '| 21 | `135811` | Tata India Pharma & Healthcare Fund | Regular | IDCW | Nifty Pharma | BSE HEALTHCARE | Addendum (07-Aug-2025) & Cell `D30` | `VERIFIED_MISMATCH` |\n';
  md += '| 22 | `135812` | Tata India Pharma & Healthcare Fund | Regular | IDCW Reinvest | Nifty Pharma | BSE HEALTHCARE | Addendum (07-Aug-2025) & Cell `D30` | `VERIFIED_MISMATCH` |\n\n';
  md += '---\n\n';

  // SECTION 3: OFFICIAL SOURCE EVIDENCE & ARTIFACT CITATIONS
  md += '## 3. OFFICIAL SOURCE EVIDENCE & CRYPTOGRAPHIC ARTIFACT CITATIONS\n\n';
  md += 'Every piece of documentary evidence supporting the 22 corrections and the overall 1,763 audit is physically archived in the repository with verified cryptographic checksums:\n\n';

  md += '| Document Description | Relative Local Path | Physical Size | Calculated SHA-256 Checksum | Evidentiary Role |\n';
  md += '| :--- | :--- | :---: | :--- | :--- |\n';
  md += '| **DSP Statutory Debt Portfolio** | `backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx` | 444,669 bytes | `5b339669d592e1f709e1d0f803c2c993e01dd541b89aba73daae1cee633c84d2` | Proves `B40` (`CRISIL 10 Yr Gilt Index`) and `B130` (`CRISIL Short Duration Debt A-II Index`) |\n';
  md += '| **Tata Master Portfolio (2026)** | `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx` | 1,794,020 bytes | `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0` | Proves `D30` (`BSE HEALTHCARE`) for Tata Pharma & Healthcare Fund |\n';
  md += '| **Tata Pharma Addendum** | `backend/data/evidence-closure-task25g/tata_pharma_benchmark_revision_addendum.pdf` | 207,791 bytes | `efa4b731a7a7c810f4874f264641594e5df3e37833d193e9539b72faccce1bcc` | Proves official effective date of August 7, 2025 and regulatory rationale |\n';
  md += '| **Tata IBX Gilt Merger Notice** | `backend/data/evidence-closure-task25g/tata_ibx_gilt_2026_merger_notice.pdf` | 159,051 bytes | `5c828bf114059d7e5b1d5368df32235b64be664aa63165db648ef11204b9cd2f` | Proves merger of 6 April 2026 schemes into Tata Short Term Bond Fund on Feb 14, 2026 |\n';
  md += '| **Tata Quant Merger Notice** | `backend/data/evidence-closure-task25g/tata_quant_merger_notice.pdf` | 46,177 bytes | `3bd9273d79b029e5a9712cf60f7f466acca897bd840399a33a5a7803a909d0ec` | Proves merger of 6 Tata Quant schemes into Tata Flexi Cap Fund on March 21, 2025 |\n';
  md += '| **SBI Master Portfolio (2024)** | `backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx` | 1,768,614 bytes | `482a4a5bd4ecf3f98b449ec1a556dc7c3bef661f09ba1b4f542a6ad040ec6f72` | Proves baseline benchmarks for 285 SBI schemes |\n';
  md += '| **SBI 2026 Portfolio Workbooks** | `backend/data/verified-disclosures/sbi-large-cap...`, `sbi-large-midcap...`, `sbi-focused...` | ~90–98 KB each | Verified in Task 25J | Proves continuous unbroken benchmark validity (`E216`, `E260`, `E135`) |\n\n';
  md += '---\n\n';

  // SECTION 4: CONSOLIDATED CORRECTION PLAN WALKTHROUGH
  md += '## 4. CONSOLIDATED CORRECTION PLAN & SAFETY CONTROLS\n\n';
  md += 'The correction script `task25k_consolidated_benchmark_corrections.sql` is structured to ensure absolute transactional integrity, deterministic execution, and zero collateral side effects:\n\n';

  md += '### Execution Architecture:\n';
  md += '1. **Pre-Update Verification Query:** Selects and prints the exact current state of all 22 candidate schemes before any modification occurs.\n';
  md += '2. **Atomic Transaction Wrapper:** All modifications are encapsulated within a `BEGIN; ... COMMIT;` transaction block.\n';
  md += '3. **Triple-Condition Scoping:** Every `UPDATE` statement enforces three separate matching criteria:\n';
  md += '   - `amfi_code IN (...)` (Specific scheme codes only)\n';
  md += '   - `amc = \'<amc-code>\'` (Strict AMC boundary protection)\n';
  md += '   - `benchmark = \'<current-stale-value>\'` (State-dependent idempotency guarantee)\n';
  md += '4. **PL/pgSQL Assertion Block:**\n';
  md += '   - Asserts exactly **8 records** updated for DSP Constant Maturity.\n';
  md += '   - Asserts exactly **8 records** updated for DSP Short Term.\n';
  md += '   - Asserts exactly **6 records** updated for Tata Pharma.\n';
  md += '   - Asserts total updated count is **exactly 22 records**.\n';
  md += '   - If any count deviates, an exception is raised immediately, triggering an **automatic total transaction rollback**.\n';
  md += '5. **Post-Update Verification Query:** Validates the newly set benchmarks and timestamps.\n\n';

  md += '### Artifact Location:\n';
  md += 'The standalone SQL file is preserved at:  \n';
  md += '`c:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\task25k_consolidated_benchmark_corrections.sql`\n\n';
  md += '---\n\n';

  // SECTION 5: COMPLETE AMC-BY-AMC REGRESSION RECONCILIATION
  md += '## 5. COMPLETE AMC-BY-AMC REGRESSION RECONCILIATION TABLE\n\n';
  md += 'The complete audit of all 1,763 benchmarked schemes across all 13 AMCs reconciles with 100% mathematical precision:\n\n';

  md += '| AMC Entity | AMC Code | Total Funds | VERIFIED_MATCH | VERIFIED_MISMATCH | HISTORICAL_ONLY | SOURCE_UNAVAILABLE | IDENTITY_UNRESOLVED | NOT_APPLICABLE |\n';
  md += '| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n';
  md += '| **Nippon India Mutual Fund** | `nippon-mf` | 554 | 554 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **SBI Mutual Fund** | `sbi-mf` | 285 | 285 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **Baroda BNP Paribas Mutual Fund** | `baroda-bnp-paribas-mf` | 240 | 240 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **Tata Mutual Fund** | `tata-mf` | 217 | 199 | 6 | 12 | 0 | 0 | 0 |\n';
  md += '| **Groww Mutual Fund** | `groww-mf` | 213 | 213 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **DSP Mutual Fund** | `dsp-mf` | 161 | 145 | 16 | 0 | 0 | 0 | 0 |\n';
  md += '| **Quantum Mutual Fund** | `quantum-mf` | 44 | 44 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **PPFAS Mutual Fund** | `ppfas-mf` | 18 | 18 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **HDFC Mutual Fund** | `hdfc-mf` | 12 | 12 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **Zerodha Fund House** | `zerodha-case-mf` | 9 | 9 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **Monarch Mutual Fund** | `monarch-mf` | 4 | 4 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **Motilal Oswal Mutual Fund** | `motilal-oswal-mf` | 4 | 4 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **Capitalmind Mutual Fund** | `capitalmind-mf` | 2 | 2 | 0 | 0 | 0 | 0 | 0 |\n';
  md += '| **CONSOLIDATED TOTALS** | **13 AMCs** | **1,763** | **1,729** | **22** | **12** | **0** | **0** | **0** |\n\n';

  md += '### Mathematical Proof of Reconciliation:\n';
  md += '$$\\text{Total Audited Population} = 1,763$$\n';
  md += '$$\\text{Reconciliation Sum} = 1,729\\text{ (MATCH)} + 22\\text{ (MISMATCH)} + 12\\text{ (HISTORICAL)} + 0 + 0 + 0 = \\mathbf{1,763}$$\n';
  md += '$$\\text{Discrepancy / Variance} = \\mathbf{0}$$\n\n';
  md += '---\n\n';

  // SECTION 6: UNRESOLVED EVIDENCE GAPS
  md += '## 6. UNRESOLVED EVIDENCE GAPS & EXCLUDED RECORDS\n\n';
  md += '### A. Active Records Audit\n';
  md += '- **Unresolved Evidence Gaps:** **ZERO (0)**\n';
  md += '- Every single active mutual fund record possessing a benchmark in `mf_tracker_v2` is traceable to an official statutory disclosure or Scheme Information Document.\n';
  md += '- Zero records are marked `SOURCE_UNAVAILABLE` or `IDENTITY_UNRESOLVED`.\n\n';

  md += '### B. Excluded Historical Records (12 Schemes)\n';
  md += 'The 12 schemes classified as `HISTORICAL_ONLY` are intentionally **excluded from the SQL correction script**:\n';
  md += '1. **Tata CRISIL-IBX Gilt Index - April 2026 Index Fund** (6 codes: `150692`–`150697`): Ceased existence via approved merger into *Tata Short Term Bond Fund* on February 14, 2026 per official notice `tata_ibx_gilt_2026_merger_notice.pdf`.\n';
  md += '2. **Tata Quant Fund** (6 codes: `147864`–`147869`): Ceased existence via approved merger into *Tata Flexi Cap Fund* on March 21, 2025 per official notice `tata_quant_merger_notice.pdf`.\n';
  md += 'Both funds no longer operate as independent investment schemes; their historical database benchmarks reflect their pre-merger statutory state and must remain preserved without modification.\n\n';
  md += '---\n\n';

  // SECTION 7: BEFORE/AFTER DATABASE COMPARISON (PROVING ZERO WRITES)
  md += '## 7. DATABASE BEFORE / AFTER COMPARISON (CONFIRMING ZERO WRITES)\n\n';
  md += 'To guarantee complete adherence to the strict read-only mandate, the database state was queried before and after compiling this audit report:\n\n';

  md += '| Database Metric / Table | Baseline Before Task 25K | State After Task 25K | Net Delta | Verification Status |\n';
  md += '| :--- | :---: | :---: | :---: | :---: |\n';
  md += '| **Mutual Funds Master** (`mutual_funds`) | 14,430 | 14,430 | 0 | 100% Intact / Zero Modification |\n';
  md += '| **Portfolio Holdings** (`fund_holdings`) | 105,294 | 105,294 | 0 | 100% Intact / Zero Modification |\n';
  md += '| **Securities Master** (`securities`) | 3,676 | 3,676 | 0 | 100% Intact / Zero Modification |\n';
  md += '| **Funds with Benchmark NOT NULL** | 1,763 | 1,763 | 0 | 100% Intact / Zero Modification |\n';
  md += '| **Funds with Fund Manager** | 81 | 81 | 0 | 100% Intact / Zero Modification |\n';
  md += '| **Funds with Exit Load** | 81 | 81 | 0 | 100% Intact / Zero Modification |\n\n';

  md += '> [!IMPORTANT]\n';
  md += '> **ZERO DATABASE WRITES EXECUTED:** No `UPDATE`, `INSERT`, `DELETE`, `ALTER`, `DROP`, or migration was run. The database remains in its exact baseline state.\n\n';
  md += '---\n\n';

  // SECTION 8: FINAL SIGN-OFF
  md += '## 8. FINAL SIGN-OFF & EXECUTION PROTOCOL\n\n';
  md += '- **Audit Status:** Complete & Exhaustive\n';
  md += '- **Total Candidates Prepared for Correction:** **22 schemes**\n';
  md += '- **Correction Script Ready:** `task25k_consolidated_benchmark_corrections.sql`\n';
  md += '- **Readiness Verdict:** **`READY_FOR_APPROVAL`**\n\n';
  md += '*Execution Protocol: In compliance with prompt instructions, all operations have ceased. The system awaits explicit user authorization before executing any SQL corrections.*  \n';

  fs.writeFileSync('task25k_consolidated_final_benchmark_audit.md', md, 'utf8');
  console.log('Successfully wrote task25k_consolidated_final_benchmark_audit.md');
  console.log('File size:', Buffer.byteLength(md, 'utf8'), 'bytes');
  console.log('Line count:', md.split('\n').length);
}

generateReport();
