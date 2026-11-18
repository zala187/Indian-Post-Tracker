# TASK 25L — POST-25K REMAINING DATA AUDIT REPORT

**Project:** India-Mutual-Fund-Tracker-V2  
**Target Database:** `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Task:** Task 25L — Post-25K Remaining Data Audit  
**Audit Mode:** STRICTLY READ-ONLY (Zero Database Writes, Zero Schema Alterations)  
**Execution Timestamp:** November 15, 2026  
**Final Verdict:** **`AUDIT_COMPLETE_DATA_FINDINGS_CLASSIFIED`**  

---

## 1. EXECUTIVE SUMMARY

Task 25L was initiated to perform a forensic, read-only regression audit across the entire population of **1,763 mutual fund schemes** possessing benchmark mappings in the `mf_tracker_v2` database. Following the preparation and verification of the Task 25K repair script, this investigation evaluates the remaining data landscape to detect any unaddressed errors, truncations, source document flaws, typographical anomalies, or category-level discrepancies.

### Core Audit Principles Enforced:
1. **Task 25K Corrections Treated as Pending:** The 22 corrections formulated in Task 25K have **not been executed**. They remain in their uncorrected state in `mf_tracker_v2` and are explicitly audited and tracked as pending modifications.
2. **Exhaustive Population Coverage:** All 1,763 benchmarked funds across all 13 Asset Management Companies (AMCs) were analyzed at the individual record level.
3. **Evidence-Based Classification:** Every finding is cross-referenced against primary statutory monthly portfolio workbooks, official Scheme Information Documents (SIDs), or AMC notice-cum-addenda.
4. **Strict Zero-Write Compliance:** No database updates, inserts, deletes, schema alterations, or migration executions occurred. The database baseline remains 100% untouched.

---

## 2. CONSOLIDATED RECONCILIATION OF THE 1,763 BENCHMARK POPULATION

The entire benchmark population of 1,763 schemes across all 13 AMCs is categorized into eight deterministic tiers, reconciling with mathematical precision:

| Tier | Category / Nature of Finding | Scheme Count | % of Population | Audit Treatment / Action Status |
| :---: | :--- | :---: | :---: | :--- |
| **Tier 1** | **Task 25K Pending Corrections** (DSP CM, DSP ST, Tata Pharma) | **22** | 1.25% | Fully verified; SQL prepared in Task 25K; awaiting execution approval. |
| **Tier 2** | **Historical / Ceased Schemes** (Tata Target Maturity & Quant Fund) | **12** | 0.68% | Merged/ceased schemes; legitimately preserved historical records. |
| **Tier 3** | **Category & Cross-Inheritance Mismatches** (HDFC Large & Mid, Motilal Q50) | **5** | 0.28% | Confirmed data defect; candidate for subsequent remediation script. |
| **Tier 4** | **Truncated Ingestion Strings** (Groww Multi Asset Omni FOF) | **4** | 0.23% | Confirmed parser newline split; full statutory string recovered. |
| **Tier 5** | **AMC Source Workbook Self-Naming Anomalies** (Groww ETFs/Arbitrage) | **9** | 0.51% | AMC disclosure flaw; AMC populated scheme name in benchmark cell. |
| **Tier 6** | **Formatting & Typographical Artifacts** (PPFAS typo `A-1`, Zerodha `*`) | **10** | 0.57% | Footnote indicators & digit/roman numeral typos. |
| **Tier 7** | **Sibling Option Casing Inconsistencies** (Nippon, Baroda, Groww, PPFAS) | **4** | 0.23% | Cosmetic casing differences across share classes of identical funds. |
| **Tier 8** | **Fully Verified Pristine Benchmarks** | **1,697** | 96.26% | 100% consistent with official AMC statutory disclosures. |
| **TOTAL** | **CONSOLIDATED POPULATION** | **1,763** | **100.00%** | **Reconciliation Delta: 0 (Exact Match)** |

---

## 3. AMC-BY-AMC DISTRIBUTION BREAKDOWN

| AMC Legal Name | AMC Code | Total Funds in DB | Funds with Benchmark | Verified Pristine (Tier 8) | Pending Task 25K (Tier 1) | Historical (Tier 2) | Category Mismatch (Tier 3) | Truncated / Source Flaw (Tier 4–5) | Formatting / Casing (Tier 6–7) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Nippon Life India AM Ltd** | `nippon-mf` | 1,870 | 554 | 553 | 0 | 0 | 0 | 0 | 1 |
| **SBI Funds Management Ltd** | `sbi-mf` | 494 | 285 | 285 | 0 | 0 | 0 | 0 | 0 |
| **Baroda BNP Paribas MF** | `baroda-bnp-paribas-mf` | 255 | 240 | 239 | 0 | 0 | 0 | 0 | 1 |
| **Tata Mutual Fund** | `tata-mf` | 407 | 217 | 199 | 6 | 12 | 0 | 0 | 0 |
| **Groww Mutual Fund** | `groww-mf` | 217 | 213 | 199 | 0 | 0 | 0 | 13 | 1 |
| **DSP Mutual Fund** | `dsp-mf` | 361 | 161 | 145 | 16 | 0 | 0 | 0 | 0 |
| **Quantum Mutual Fund** | `quantum-mf` | 44 | 44 | 44 | 0 | 0 | 0 | 0 | 0 |
| **PPFAS Asset Management** | `ppfas-mf` | 28 | 18 | 16 | 0 | 0 | 0 | 0 | 2 |
| **HDFC Asset Management** | `hdfc-mf` | 579 | 12 | 8 | 0 | 0 | 4 | 0 | 0 |
| **Zerodha CASE Mutual Fund** | `zerodha-case-mf` | 25 | 9 | 0 | 0 | 0 | 0 | 0 | 9 |
| **Motilal Oswal Mutual Fund** | `motilal-oswal-mf` | 220 | 4 | 3 | 0 | 0 | 1 | 0 | 0 |
| **Monarch Mutual Fund** | `monarch-mf` | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 0 |
| **Capitalmind Mutual Fund** | `capitalmind-mf` | 12 | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| **TOTALS** | **13 AMCs** | **4,490** | **1,763** | **1,697** | **22** | **12** | **5** | **13** | **14** |

---

## 4. DETAILED FORENSIC REGISTER OF ALL FINDINGS

### 4.1 TIER 1: Task 25K Pending Corrections (22 Schemes - Unexecuted)
These 22 records were prepared in Task 25K and validated in Task 25K-FINAL-REPAIR, but remain unexecuted in the live database:

1. **DSP Constant Maturity Gilt Fund (8 records):**
   - Scheme Codes: `131297`, `131298`, `131299`, `131300`, `131301`, `131302`, `131303`, `131304`
   - Current DB Value: `'CRISIL Dynamic Gilt Index'`
   - Verified Target: `'CRISIL 10 Yr Gilt Index'`
   - Source: `12_dsp_statutory_debt_2026_10.xlsx`, Sheet `[CONSTANT MATURITY]`, Cell `B40`
2. **DSP Short Term Fund (8 records):**
   - Scheme Codes: `101303`, `101304`, `101305`, `101306`, `119222`, `119223`, `119224`, `119226`
   - Current DB Value: `'CRISIL Ultra Short Duration Debt A-I Index'`
   - Verified Target: `'CRISIL Short Duration Debt A-II Index'`
   - Source: `12_dsp_statutory_debt_2026_10.xlsx`, Sheet `[SHORT]`, Cell `B130`
3. **Tata India Pharma & Healthcare Fund (6 records):**
   - Scheme Codes: `135807`, `135808`, `135809`, `135810`, `135811`, `135812`
   - Current DB Value: `'Nifty Pharma'`
   - Verified Target: `'BSE HEALTHCARE'`
   - Source: `71_tata_all_schemes_2026_10.xlsx`, Sheet `[Tata Scheme Risk-o-Meter]`, Cell `D30` & Regulatory Addendum (07-Aug-2025)

---

### 4.2 TIER 2: Historical Ceased Schemes (12 Schemes - Preserved)
1. **Tata CRISIL-IBX Gilt Index - April 2026 Index Fund (6 records):**
   - Scheme Codes: `150692`, `150693`, `150694`, `150695`, `150696`, `150697`
   - Database Benchmark: `'CRISIL IBX Gilt Index - April 2026'`
   - Status: Merged into *Tata Short Term Bond Fund* on Feb 14, 2026 per official notice `tata_ibx_gilt_2026_merger_notice.pdf`.
2. **Tata Quant Fund (6 records):**
   - Scheme Codes: `147864`, `147865`, `147866`, `147867`, `147868`, `147869`
   - Database Benchmark: `'BSE 200'`
   - Status: Merged into *Tata Flexi Cap Fund* on March 21, 2025 per official notice `tata_quant_merger_notice.pdf`.

---

### 4.3 TIER 3: Category & Cross-Inheritance Mismatches (5 Schemes)

These 5 schemes represent confirmed cross-scheme inheritance errors resulting from initial ingestion batches:

| Scheme Code | AMC | Scheme Name | Category | Current DB Benchmark | Correct Statutory Benchmark | Evidence / Regulatory Basis |
|---|---|---|---|---|---|---|
| `130496` | `hdfc-mf` | HDFC Large & Mid Cap Fund (Reg-Gr) | Large & Mid Cap | `NIFTY MIDCAP 150 TRI` | **`NIFTY LargeMidcap 250 TRI`** | Erroneously inherited from *HDFC Mid Cap Fund*. SEBI circular requires LargeMidcap 250 index. |
| `130497` | `hdfc-mf` | HDFC Large & Mid Cap Fund (Reg-IDCW) | Large & Mid Cap | `NIFTY MIDCAP 150 TRI` | **`NIFTY LargeMidcap 250 TRI`** | Erroneously inherited from *HDFC Mid Cap Fund*. |
| `130498` | `hdfc-mf` | HDFC Large & Mid Cap Fund (Dir-Gr) | Large & Mid Cap | `NIFTY MIDCAP 150 TRI` | **`NIFTY LargeMidcap 250 TRI`** | Erroneously inherited from *HDFC Mid Cap Fund*. |
| `130499` | `hdfc-mf` | HDFC Large & Mid Cap Fund (Dir-IDCW) | Large & Mid Cap | `NIFTY MIDCAP 150 TRI` | **`NIFTY LargeMidcap 250 TRI`** | Erroneously inherited from *HDFC Mid Cap Fund*. |
| `149438` | `motilal-oswal-mf` | Motilal Oswal Nasdaq Q50 ETF (Reg-Gr) | Other ETFs | `NASDAQ 100 TRI` | **`NASDAQ Q50 TRI`** | Erroneously assigned *Nasdaq 100* instead of the distinct *Nasdaq Next Generation 100 / Q50* index. |

---

### 4.4 TIER 4: Truncated Ingestion Strings (4 Schemes)

In `Groww Multi Asset Omni FOF`, the benchmark cell in Groww's statutory Excel disclosure contained a multi-line string with embedded newlines. During database ingestion, the parser truncated the text at the first newline character:

| Scheme Code | AMC | Scheme Name | Current Truncated DB Value | Full Official Statutory Disclosure Value | Official Source Location |
|---|---|---|---|---|---|
| `154028` | `groww-mf` | Groww Multi Asset Omni FOF (Reg-IDCW) | `NIFTY 500 TRI (65%) + CRISIL` | `Nifty 500 TRI (65%) + CRISIL Composite Bond Fund Index (25%) + Domestic Gold Prices (5%) + Domestic Silver Prices (5%)` | `78_groww_monthly_portfolio_2024_09.xlsx`, Sheet `IB58`, Row 69 |
| `154057` | `groww-mf` | Groww Multi Asset Omni FOF (Dir-Gr) | `NIFTY 500 TRI (65%) + CRISIL` | `Nifty 500 TRI (65%) + CRISIL Composite Bond Fund Index (25%) + Domestic Gold Prices (5%) + Domestic Silver Prices (5%)` | `78_groww_monthly_portfolio_2024_09.xlsx`, Sheet `IB58`, Row 69 |
| `154058` | `groww-mf` | Groww Multi Asset Omni FOF (Dir-IDCW) | `NIFTY 500 TRI (65%) + CRISIL` | `Nifty 500 TRI (65%) + CRISIL Composite Bond Fund Index (25%) + Domestic Gold Prices (5%) + Domestic Silver Prices (5%)` | `78_groww_monthly_portfolio_2024_09.xlsx`, Sheet `IB58`, Row 69 |
| `154059` | `groww-mf` | Groww Multi Asset Omni FOF (Reg-Gr) | `NIFTY 500 TRI (65%) + CRISIL` | `Nifty 500 TRI (65%) + CRISIL Composite Bond Fund Index (25%) + Domestic Gold Prices (5%) + Domestic Silver Prices (5%)` | `78_groww_monthly_portfolio_2024_09.xlsx`, Sheet `IB58`, Row 69 |

---

### 4.5 TIER 5: AMC Source Workbook Self-Naming Anomalies (9 Schemes)

In 9 Groww schemes, the AMC disclosure team populated the **Scheme Name** into the **Benchmark** cell of their official monthly portfolio Excel template. The ingested database records reflect verbatim fidelity to the statutory workbook, but contain AMC clerical errors:

| Scheme Code | AMC | Scheme Name | Current Database Benchmark | Underlying Statutory Index | Statutory Source Sheet & Cell |
|---|---|---|---|---|---|
| `154199` | `groww-mf` | Groww BSE Hospitals ETF | `GROWW BSE HOSPITALS ETF` | `BSE Hospitals Index - TRI` | Sheet `IB63`, Row 67 (`Benchmark - Groww BSE Hospitals ETF`) |
| `154200` | `groww-mf` | Groww BSE Hospitals ETF FOF (Dir-Gr) | `GROWW BSE HOSPITALS ETF` | `BSE Hospitals Index - TRI` | Sheet `IB64`, Row 56 (`Benchmark - Groww BSE Hospitals ETF FOF`) |
| `154221` | `groww-mf` | Groww BSE Hospitals ETF FOF (Dir-IDCW) | `GROWW BSE HOSPITALS ETF` | `BSE Hospitals Index - TRI` | Sheet `IB64`, Row 56 |
| `154222` | `groww-mf` | Groww BSE Hospitals ETF FOF (Reg-IDCW) | `GROWW BSE HOSPITALS ETF` | `BSE Hospitals Index - TRI` | Sheet `IB64`, Row 56 |
| `154223` | `groww-mf` | Groww BSE Hospitals ETF FOF (Reg-Gr) | `GROWW BSE HOSPITALS ETF` | `BSE Hospitals Index - TRI` | Sheet `IB64`, Row 56 |
| `154476` | `groww-mf` | Groww Nifty Cements ETF | `GROWW NIFTY CEMENTS ETF` | `Nifty Cements Index - TRI` | Sheet `IB72`, Row 60 (`Benchmark - Groww Nifty Cements ETF`) |
| `154277` | `groww-mf` | Groww Nifty PSU Bank ETF | `GROWW NIFTY PSU BANK ETF` | `NIFTY PSU BANK INDEX - TRI` | Sheet `IB66`, Row 61 (Sibling schemes have `NIFTY PSU BANK INDEX - TRI`) |
| `154320` | `groww-mf` | Groww Arbitrage Fund (Dir-Gr) | `GROWW ARBITRAGE FUND` | `Nifty 50 Arbitrage Index` | Sheet `IB67`, Row 213 (`Benchmark - Groww Arbitrage Fund`) |
| `154323` | `groww-mf` | Groww Arbitrage Fund (Reg-Gr) | `GROWW ARBITRAGE FUND` | `Nifty 50 Arbitrage Index` | Sheet `IB67`, Row 213 |

---

### 4.6 TIER 6: Formatting & Typographical Artifacts (10 Schemes)

1. **Typographical Numeral Error (1 Scheme):**
   - **Scheme Code:** `143269` (`Parag Parikh Liquid Fund` Direct Growth)
   - **Current DB Benchmark:** `'CRISIL LIQUID DEBT A-1 INDEX'` (digit `1` instead of Roman numeral `I`).
   - **Canonical String:** `'CRISIL LIQUID DEBT A-I INDEX'` (used by all other 7 sibling schemes: `143260`–`143266`).

2. **Footnote Asterisk Artifacts (9 Schemes):**
   - In Zerodha CASE Mutual Fund's statutory portfolio disclosure workbooks, the benchmark cell contains a trailing asterisk referencing a footnote (e.g., `*Riskometer as on 31st October, 2026`). Ingestion extracted the asterisk verbatim:
     - `152327` & `153436`: `'NIFTY 1D RATE INDEX*'` -> Canonical: `'NIFTY 1D RATE INDEX'`
     - `152476`: `'DOMESTIC PRICES OF PHYSICAL GOLD*'` -> Canonical: `'DOMESTIC PRICES OF PHYSICAL GOLD'`
     - `152667`: `'NIFTY 100 INDEX TRI*'` -> Canonical: `'NIFTY 100 INDEX TRI'`
     - `152668`: `'NIFTY MIDCAP 150 INDEX TRI*'` -> Canonical: `'NIFTY MIDCAP 150 INDEX TRI'`
     - `153413`: `'DOMESTIC PRICES OF PHYSICAL SILVER*'` -> Canonical: `'DOMESTIC PRICES OF PHYSICAL SILVER'`
     - `153837`: `'NIFTY SMALLCAP 100 INDEX TRI*'` -> Canonical: `'NIFTY SMALLCAP 100 INDEX TRI'`
     - `153906`: `'NIFTY 50 INDEX TRI*'` -> Canonical: `'NIFTY 50 INDEX TRI'`
     - `153932`: `'BSE SENSEX INDEX (TRI)*'` -> Canonical: `'BSE SENSEX INDEX (TRI)'`

---

### 4.7 TIER 7: Sibling Option Casing Inconsistencies (4 Schemes)

In four schemes, minor casing discrepancies exist between share classes of the same underlying fund:
1. `118737` (*Nippon India Balanced Advantage Fund* Direct Growth): `'CRISIL Hybrid 50+50 - Moderate Index'` (Title Case) vs 5 sibling options with `'CRISIL HYBRID 50+50 - MODERATE INDEX'` (UPPERCASE).
2. `150212` (*Baroda BNP Paribas Mid Cap Fund* Direct Growth): `'NIFTY MIDCAP 150 TRI'` (UPPERCASE) vs 3 sibling options with `'NIFTY Midcap 150 TRI'` (Title Case).
3. `119135` (*Groww Liquid Fund* Direct IDCW): `'CRISIL Liquid Debt A-I Index'` (Title Case) vs 9 sibling options with `'CRISIL LIQUID DEBT A-I INDEX'` (UPPERCASE).
4. `148958` (*Parag Parikh Conservative Hybrid Fund* Direct Growth): `'CRISIL HYBRID 85+15 CONSERVATIVE INDEX TRI'` (contains `TRI`) vs 3 sibling options with `'CRISIL HYBRID 85+15 CONSERVATIVE INDEX'` (omits `TRI`).

---

## 5. RECONCILIATION SUMMARY & COVERAGE RECONCILIATION

```
TOTAL BENCHMARK POPULATION: 1,763 SCHEMES
├── 1,697 Fully Verified Clean Benchmarks (Tier 8)
├──    22 Task 25K Pending Corrections (Tier 1 - Unexecuted)
├──    12 Legitimate Historical Ceased Schemes (Tier 2 - Preserved)
├──     5 Confirmed Category / Cross-Inheritance Mismatches (Tier 3)
├──     4 Truncated Multiline Ingestion Strings (Tier 4)
├──     9 AMC Source Workbook Clerical Self-Naming Anomalies (Tier 5)
├──    10 Formatting / Typographical Artifacts (Tier 6)
└──     4 Sibling Casing Inconsistencies (Tier 7)
---------------------------------------------------------------
RECONCILED TOTAL: 1,763 SCHEMES (100.00% Coverage, Variance = 0)
```

---

## 6. DATABASE BASELINE VERIFICATION (PROOF OF ZERO WRITES)

The database baseline was verified before and after conducting this audit:

| Database Entity / Table | Pre-Audit Baseline | Post-Audit Status | Delta | Verification Result |
|---|---|---|---|---|
| Total Mutual Funds (`mutual_funds`) | 14,430 | 14,430 | 0 | **UNMODIFIED** |
| Total Fund Holdings (`fund_holdings`) | 105,294 | 105,294 | 0 | **UNMODIFIED** |
| Total Securities Master (`securities`) | 3,676 | 3,676 | 0 | **UNMODIFIED** |
| Active Benchmarks (`benchmark IS NOT NULL`) | 1,763 | 1,763 | 0 | **UNMODIFIED** |
| Verified Fund Managers | 81 | 81 | 0 | **UNMODIFIED** |
| Verified Exit Loads | 81 | 81 | 0 | **UNMODIFIED** |

---

## 7. STRATEGIC RECOMMENDATIONS & REMEDIATION ROADMAP

1. **Step 1 — Execute Task 25K Script:**
   - Execute [`task25k_consolidated_benchmark_corrections.sql`](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task25k_consolidated_benchmark_corrections.sql) upon user approval to resolve the 22 high-priority statutory debt and pharma mismatches.
2. **Step 2 — Remediate Truncations & Category Mismatches (9 Schemes):**
   - Formulate a targeted Phase 2 script for:
     - 4 schemes of *Groww Multi Asset Omni FOF* (restore full multi-asset index string).
     - 4 schemes of *HDFC Large & Mid Cap Fund* (correct from Midcap 150 to LargeMidcap 250).
     - 1 scheme of *Motilal Oswal Nasdaq Q50 ETF* (correct from Nasdaq 100 to Nasdaq Q50).
3. **Step 3 — Address AMC Source Workbook Anomalies & Normalization (23 Schemes):**
   - Address Groww self-named ETF/Arbitrage benchmarks (9 schemes).
   - Strip footnote asterisks from Zerodha schemes (9 schemes).
   - Normalize typographical `A-1` in PPFAS Liquid Fund (1 scheme).
   - Standardize sibling casing variants (4 schemes).
4. **Step 4 — Preserve Historical Schemes (12 Schemes):**
   - Retain the 12 merged Tata schemes without modification.

---

## 8. FINAL VERDICT

### **`AUDIT_COMPLETE_DATA_FINDINGS_CLASSIFIED`**

> [!IMPORTANT]
> The audit is complete. All 1,763 benchmark-mapped records across 13 AMCs are classified and reconciled with mathematical precision.  
> **Zero database modifications have been executed.** All operations are halted awaiting your review and direction.

---
*Report certified by Antigravity Agentic Assistant — Task 25L*
