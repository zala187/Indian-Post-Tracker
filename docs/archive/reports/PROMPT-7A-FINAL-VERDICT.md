# PROMPT 7A: FINAL INDEPENDENT FORENSIC VERDICT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Cycle:** Prompt 7A Independent Forensic Verification  
**Audit Timestamp:** 2026-11-19T13:15:00+05:30  
**Audit Mode:** STRICT READ-ONLY FORENSIC AUDIT  

---

## 1. Final Verdict Selection

**Chosen Verdict:** **`B. VERIFIED WITH LIMITATIONS`**

### Summary of Verdict Basis:
1. **Verified Core Assets:**
   - **SBI Focused Fund (`119834`):** Fully **VERIFIED**. Provenance from official September 30, 2026 disclosure (`sbi-focused-fund-monthly-portfolio---september-2026.xlsx`, SHA-256 `9698fa9ab610f431c3e0eec102bb92a8ef4763d8dccf12e1cda27bbc562b8468`) confirmed with NAV `106.8664` from Row 113 and exact 100.0000% weight sum across 31 positions.
   - **Tata Corporate Bond Fund (`149361`):** Fully **VERIFIED**. Provenance from official October 31, 2026 disclosure (`tata_all_schemes_2026_10.xlsx`, SHA-256 `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0`) confirmed with NAV `13.4048` and exact 100.0000% weight sum across 56 positions. **Prompt 6A Limitation 1 is fully resolved.**
2. **Documented Limitations (Baroda BNP Paribas Schemes):**
   - Schemes `153536`, `153552`, and `153171` are individually marked **`NOT VERIFIED`** for September 2024 provenance due to statutory date and inception incompatibility.
   - The workbook `69_baroda_bnpparibas_2024_09.xls` physically contains September 30, 2026 disclosures (not September 2024).
   - Official regulatory records confirm that all three schemes were launched after September 30, 2024 (Children's Fund on December 27, 2024; Income Plus Arbitrage FoF on May 23, 2025; Multi Asset FoF on May 30, 2025). Therefore, the workbook cannot be accepted as their September 2024 portfolio disclosure.
3. **Database & Production Safety:**
   - Isolated database `mf_tracker_task4_isolated` holds the audited state without orphan rows or duplicate tuples.
   - Production database `mf_tracker` remains 100% untouched (0 holdings written, 0 logs written, 0 scheme updates).
4. **Automated Verification:**
   - Retry Safety Regression: **31 / 31 passed (100.0%)**.
   - Retry Functionality Suite: **65 / 65 passed (100.0%)**.
   - Backend API Regression: **95 / 95 passed (100.0%)**.
   - Frontend Production Build: **Vite build passed with 0 errors in 11.03s**.

---

## 2. Scheme-by-Scheme Verdict Ledger

| AMFI Code | Scheme Name | Plan / Option | Verified Positions | Valuation (₹ Cr) | NAV | Verification Status | Limitation / Finding |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | Direct Growth | 4 | ₹81.4930 | 10.7848 | **NOT VERIFIED** | Inception 23-May-2025; did not exist on 2024-09-30. |
| `153552` | Baroda BNP Paribas Multi Asset FoF | Direct Growth | 6 | ₹110.6084 | 11.3134 | **NOT VERIFIED** | Inception 30-May-2025; did not exist on 2024-09-30. |
| `153171` | Baroda BNP Paribas Children's Fund | Direct Growth | 64 | ₹123.3416 | 11.0197 | **NOT VERIFIED** | Inception 27-Dec-2024; did not exist on 2024-09-30. |
| `119834` | SBI Focused Fund | Direct IDCW | 31 | ₹50,180.3244 | 106.8664 | **VERIFIED** | Authentic 30-Sep-2026 disclosure; NAV Row 113. |
| `149361` | Tata Corporate Bond Fund | Direct Growth | 56 | ₹2,628.8005 | 13.4048 | **VERIFIED** | Authentic 31-Oct-2026 disclosure; resolves Limitation 1. |

---

## 3. Mandatory Stopping Rules Compliance

- **No Data Correction or Deletion:** No database records were altered in `mf_tracker_task4_isolated` or `mf_tracker`.
- **No Wave 3 Ingestion:** Wave 3 has not been started.
- **No Production Promotion:** Zero changes have been promoted to `mf_tracker`.
- **Execution Complete:** Execution ends with the generation of the six Prompt 7A forensic audit reports.
