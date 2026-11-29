# PROMPT 7A: INDEPENDENT FORENSIC AUDIT OF WAVE 2 INGESTION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Cycle:** Prompt 7A Independent Forensic Verification  
**Audit Timestamp:** 2026-11-19T13:15:00+05:30  
**Mode:** STRICT READ-ONLY FORENSIC AUDIT  
**Production DB (`mf_tracker`):** 100% Untouched (Zero Mutations Verified)  
**Isolated DB (`mf_tracker_task4_isolated`):** Verified State Audited  
**Overall Verdict:** `B. VERIFIED WITH LIMITATIONS`

---

## 1. Executive Summary & Audit Mandate

An independent forensic audit was conducted on the implementation deliverables and claims of **PROMPT 7 (Controlled Multi-AMC Portfolio Ingestion - Wave 2)**. 

The audit evaluated five core dimensions:
1. **Scheme-Date & Statutory Provenance:** Cryptographic hashes, inception dates, and reporting period compatibility.
2. **SBI & Tata Source Authenticity:** Verification of SBI Focused Fund (119834) and Tata Corporate Bond Fund (149361).
3. **Position-Level Financial Reconciliation:** Complete audit of all 161 ingested holdings against original physical Excel workbooks.
4. **Database State & Isolation Safety:** Reconciling exact database metrics in `mf_tracker_task4_isolated` and proving zero leakage into production `mf_tracker`.
5. **Regression & Build Integrity:** Execution and verification of all regression suites (retry safety, retry functionality, API integration, and frontend build).

---

## 2. Forensic Audit Roster & Scheme-Level Status

| Scheme AMFI Code | Scheme Name | Plan / Option | Claimed Source File | Inception Date | Actual Workbook Date | Verification Status | Key Audit Finding |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | Direct Growth | `69_baroda_bnpparibas_2024_09.xls` | 23-May-2025 | 30-Sep-2026 | **NOT VERIFIED** | Scheme did not exist on 2024-09-30; internal workbook date is 2026-09-30. |
| `153552` | Baroda BNP Paribas Multi Asset FoF | Direct Growth | `69_baroda_bnpparibas_2024_09.xls` | 30-May-2025 | 30-Sep-2026 | **NOT VERIFIED** | Scheme did not exist on 2024-09-30; internal workbook date is 2026-09-30. |
| `153171` | Baroda BNP Paribas Children's Fund | Direct Growth | `69_baroda_bnpparibas_2024_09.xls` | 27-Dec-2024 | 30-Sep-2026 | **NOT VERIFIED** | Scheme did not exist on 2024-09-30; internal workbook date is 2026-09-30. |
| `119834` | SBI Focused Fund | Direct IDCW | `sbi-focused-fund...september-2026.xlsx` | 16-Sep-2004 | 30-Sep-2026 | **VERIFIED** | Authentic 30-Sep-2026 disclosure; NAV 106.8664 matches Row 113. |
| `149361` | Tata Corporate Bond Fund | Direct Growth | `tata_all_schemes_2026_10.xlsx` | 18-Sep-2018 | 31-Oct-2026 | **VERIFIED** | Authentic 31-Oct-2026 disclosure; NAV 13.4048; resolves Wave 1 Limitation 1. |

---

## 3. Core Findings Summary

### 3.1 Critical Finding: Baroda Scheme-Date Incompatibility
In Prompt 7, the implementation summary attributed the Baroda disclosures to **September 30, 2024**, relying on the filename `69_baroda_bnpparibas_2024_09.xls`. Forensic inspection of the physical workbook revealed:
- Header Row 2 of sheets `T0ME41`, `T0ME43`, and `T0ME44` explicitly reads: `"Monthly Portfolio Statement as on September 30, 2026"`.
- Official regulatory records confirm:
  - Baroda Children's Fund was launched on **December 27, 2024** (NFO: Dec 6–20, 2024).
  - Baroda Income Plus Arbitrage Active FoF was launched on **May 23, 2025** (NFO: May 9–21, 2025).
  - Baroda Multi Asset Active FoF was launched on **May 30, 2025** (NFO: May 15–26, 2025).
- **Rule Enforcement:** Because none of the three schemes existed on September 30, 2024, the workbook cannot be accepted as their September 2024 portfolio disclosure. In strict adherence to Prompt 7A guidelines, these three schemes are marked **`NOT VERIFIED`** for September 2024 provenance. No database mutations or deletions were made.

### 3.2 SBI Focused Fund (119834) Authenticity Verified
- File SHA-256: `9698fa9ab610f431c3e0eec102bb92a8ef4763d8dccf12e1cda27bbc562b8468`.
- Reporting Date: September 30, 2026.
- Direct IDCW NAV of `106.8664` was forensically verified from Row 113 of sheet `SFEF`.
- All 31 holdings reconcile exactly to 100.0000% weight with zero variance.

### 3.3 Tata Corporate Bond Fund (149361) Authenticity Verified
- File SHA-256: `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0`.
- Reporting Date: October 31, 2026.
- Scheme 149361 (Direct Growth) correctly populates 56 holdings from worksheet `TCORPBF`, resolving Wave 1 Limitation 1.
- Historical September 2024 snapshot (88 holdings for 149355) remains safely preserved.

### 3.4 Production Database Zero-Mutation Proof
The production database (`mf_tracker`) was verified completely untouched:
- Total Holdings: `105,511` (0 delta)
- Portfolio-Verified Schemes: `1,798` (0 delta)
- Max Holding ID: `117795` (created 2026-11-18)
- Max Sync Log ID: `2249` (created 2026-11-18)
- Recently modified records: **0**.

---

## 4. AMC Coverage Terminology Correction

Wave 2 reporting terminology is formally corrected as follows:
- **Newly Added AMCs in Wave 2:** **2 AMCs** (Baroda BNP Paribas Mutual Fund, AMC ID `34`; SBI Funds Management Limited, AMC ID `4`).
- **Previously Covered AMC Receiving Additional Scheme:** **1 AMC** (Tata Mutual Fund, AMC ID `16`).
- **Total AMCs Represented in Wave 2:** **3 AMCs**.
- **Newly Added Schemes in Wave 2:** **5 schemes**.

---

## 5. Audit Deliverables Index

Detailed forensic evidence is presented in the following dedicated audit reports:
1. [PROMPT-7A-BARODA-SCHEME-DATE-VERIFICATION.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/PROMPT-7A-BARODA-SCHEME-DATE-VERIFICATION.md)
2. [PROMPT-7A-SBI-AND-TATA-SOURCE-VERIFICATION.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/PROMPT-7A-SBI-AND-TATA-SOURCE-VERIFICATION.md)
3. [PROMPT-7A-POSITION-LEVEL-RECONCILIATION.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/PROMPT-7A-POSITION-LEVEL-RECONCILIATION.md)
4. [PROMPT-7A-DATABASE-AND-TEST-VERIFICATION.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/PROMPT-7A-DATABASE-AND-TEST-VERIFICATION.md)
5. [PROMPT-7A-FINAL-VERDICT.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/PROMPT-7A-FINAL-VERDICT.md)
