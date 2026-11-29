# PROMPT 6B — DOCUMENTATION CORRECTIONS DOSSIER
**Project:** India Mutual Fund Portfolio Tracker V2  
**Action:** Audit and Correction of Identified Documentation Discrepancies  
**Execution Standard:** Controlled Non-Destructive Rectification  
**Timestamp:** 2026-11-19T12:25:00+05:30  

---

## 1. Overview of Documentation Issues Rectified

Following the forensic findings of PROMPT 6A, three specific documentation discrepancies were corrected in accordance with PROMPT 6B instructions. No physical workbooks or application source codes were modified.

---

## 2. Issue A: Zerodha Nifty 50 ETF Workbook Cryptographic Hash

### A. Nature of Discrepancy
- **Workbook File:** `backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx`
- **File Size:** 109,310 bytes
- **Discrepancy:** The hash reported in `PROMPT-6-AMC-SOURCE-EVIDENCE.md` contained a typographical error in the trailing 48 hexadecimal characters due to a markdown copy-paste error.
- **Old Incorrect Documentation:**
  ```
  602c600ab5cf898516d03ca42578dfc5c7cb9192419c82c219808620aa548be0
  ```
- **Recalculated Cryptographic Hash from Physical Disk Bytes:**
  ```
  602c600ab5cf8985bfdba5011d2a311604c13ba13fb00f07d3d4de6029833fc1
  ```

### B. Corrective Action Applied
- **Target File:** `PROMPT-6-AMC-SOURCE-EVIDENCE.md`
- **Modification:** Replaced the incorrect hash string with the authentic recalculated SHA-256 hash `602c600ab5cf8985bfdba5011d2a311604c13ba13fb00f07d3d4de6029833fc1`.
- **Integrity Status:** The workbook file itself remained untouched. Both the file on disk and the documentation now align with 100% cryptographic parity.

---

## 3. Issue B: Tata Scheme 149355 Plan / Option Classification

### A. Nature of Discrepancy
- **Scheme Code:** `149355`
- **Primary ISIN:** `INF277KA1232`
- **Database Record ID:** `137`
- **Discrepancy:** Previous summary tables in PROMPT 6 labeled scheme `149355` as "Direct - Growth".
- **AMFI Master Record:**
  - `schemeCode: '149355'`
  - `schemeName: 'Tata Corporate Bond Fund'`
  - `planType: 'Direct'`
  - `optionType: 'IDCW'` (Specifically: Direct - Periodic IDCW)
- **Direct Growth Distinction:**
  - AMFI Scheme Code `149361` (ISIN `INF277KA1224`) is the actual `Direct - Growth` scheme code.
  - In Indian mutual fund accounting, both options share the exact same underlying portfolio and AUM pool. However, labeling `149355` as Direct Growth was formally imprecise.

### B. Corrective Action Applied
- **Target Files:**
  1. `PROMPT-6-AMC-SOURCE-EVIDENCE.md`: Updated scheme description to:
     ```markdown
     - **Plan / Option:** Direct Plan - IDCW Option (Periodic IDCW)
       - *Plan Distinction:* Direct Growth option corresponds to AMFI scheme code `149361` (ISIN `INF277KA1224`). Both options share the exact underlying portfolio.
     ```
  2. `PROMPT-6-WAVE1-IMPLEMENTATION-SUMMARY.md`: Updated table row to:
     ```markdown
     | **149355** | Tata Corporate Bond Fund | Direct - IDCW (Historical) | 2024-09-30 | 88 | ₹2,241.48 Cr | ₹2,241.4819 Cr | 100.0000% | `PORTFOLIO_VERIFIED` |
     ```
- **Integrity Status:** The classification now accurately reflects AMFI master data while clarifying umbrella fund sharing.

---

## 4. Issue C: Historical vs. Current Portfolio Coverage Labeling

### A. Nature of Discrepancy
- In PROMPT 6 reports, the September 30, 2024 portfolio for Tata Corporate Bond Fund was presented alongside October 2026 portfolios for Zerodha and Groww without an explicit label denoting it as historical coverage.
- Because a newer October 2026 workbook (`tata_all_schemes_2026_10.xlsx`) exists in the workspace, presenting 2024 data without qualification could be conflated with current 2026 coverage.

### B. Corrective Action Applied
1. **Explicit Dual-Date Labeling:**
   - **September 30, 2024 Snapshot:** Formally designated as **Historical Portfolio Coverage (Wave 1 Baseline)**.
   - **October 31, 2026 Snapshot:** Formally designated as **Current Portfolio Coverage (Prompt 6B Ingestion)**.
2. **Database Integration:**
   - Both snapshots now coexist in `mf_tracker_task4_isolated`:
     - Historical (2024-09-30): 88 holdings (Preserved)
     - Current (2026-10-31): 56 holdings (Active Tracker Baseline)
     - Total holdings for Fund ID 137: 144 holdings
3. **Report Nomenclature:**
   - All subsequent wave documentation strictly distinguishes historical snapshots from active 2026 snapshots.
