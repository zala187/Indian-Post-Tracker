# PROMPT 7A: BARODA SCHEME-DATE COMPATIBILITY FORENSIC AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 1 — Baroda Scheme-Date Compatibility Audit  
**Audit Timestamp:** 2026-11-19T13:15:00+05:30  
**Target AMC:** Baroda BNP Paribas Mutual Fund (AMC ID: `34`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  

---

## 1. Physical Workbook Provenance & Metadata Inspection

- **File Path:** `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`
- **File Format:** Microsoft Excel 97-2004 Workbook (BIFF8)
- **Recalculated SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **File Name on Disk:** Implies a reporting date of September 2024 (`2024_09`).
- **Actual Internal Statutory Header:**
  - Row 2 of Worksheet `T0ME41`: `["Monthly Portfolio Statement as on September 30, 2026"]`
  - Row 2 of Worksheet `T0ME43`: `["Monthly Portfolio Statement as on September 30, 2026"]`
  - Row 2 of Worksheet `T0ME44`: `["Monthly Portfolio Statement as on September 30, 2026"]`
  - Row 2 of Worksheet `T0MD09`: `["Monthly Portfolio Statement as on September 30, 2026"]`
  - Row 144 of Worksheet `T0ME41`: `"https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf"`

**Forensic Finding:** The file name `69_baroda_bnpparibas_2024_09.xls` contradicts the statutory text inside the workbook, which universally declares `September 30, 2026`.

---

## 2. Scheme-Level Date Compatibility Audit

The audit independently verified the official AMFI master, regulatory launch notices, and scheme inception dates for all three Baroda schemes.

### 2.1 Scheme 1: Baroda BNP Paribas Children's Fund (`153171`)
- **AMFI Scheme Code:** `153171`
- **Database Fund ID:** `9577`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF251K01UE9`)
- **Regulatory NFO Period:** December 6, 2024 to December 20, 2024
- **Official Inception / Allotment Date:** **December 27, 2024**
- **Status on September 30, 2024:** **NON-EXISTENT**. The scheme had not yet been launched or approved for allotment.
- **Source Worksheet:** `T0ME41` (Rows 6 to 86)
- **Reporting Period Contained in Sheet:** September 30, 2026
- **Date Compatibility Assessment:** **INCOMPATIBLE / INVALID as a September 2024 disclosure.**

---

### 2.2 Scheme 2: Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds (`153536`)
- **AMFI Scheme Code:** `153536`
- **Database Fund ID:** `7841`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF251K01UT7`)
- **Regulatory NFO Period:** May 9, 2025 to May 21, 2025
- **Official Inception / Allotment Date:** **May 23, 2025**
- **Status on September 30, 2024:** **NON-EXISTENT**. The scheme was launched ~8 months after September 2024.
- **Source Worksheet:** `T0ME43` (Rows 6 to 7)
- **Reporting Period Contained in Sheet:** September 30, 2026
- **Date Compatibility Assessment:** **INCOMPATIBLE / INVALID as a September 2024 disclosure.**

---

### 2.3 Scheme 3: Baroda BNP Paribas Multi Asset Active Fund of Funds (`153552`)
- **AMFI Scheme Code:** `153552`
- **Database Fund ID:** `3928`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF251K01UO8`)
- **Regulatory NFO Period:** May 15, 2025 to May 26, 2025
- **Official Inception / Allotment Date:** **May 30, 2025**
- **Status on September 30, 2024:** **NON-EXISTENT**. The scheme was launched ~8 months after September 2024.
- **Source Worksheet:** `T0ME44` (Rows 6 to 10)
- **Reporting Period Contained in Sheet:** September 30, 2026
- **Date Compatibility Assessment:** **INCOMPATIBLE / INVALID as a September 2024 disclosure.**

---

## 3. Mandatory Regulatory & Audit Evaluation

The Prompt 7A specification explicitly mandates:
> *"IMPORTANT: If any scheme did not exist on 2024-09-30, the workbook cannot be accepted as its September 2024 portfolio disclosure. Do not infer identity from similar scheme names. Do not silently relabel the reporting date. If source evidence is invalid or ambiguous, mark that scheme NOT VERIFIED. Do not change its database records."*

### Key Conclusions:
1. **Misattributed Reporting Period:** In Prompt 7, the implementation summary accepted the filename `69_baroda_bnpparibas_2024_09.xls` as proof of a September 2024 disclosure. This was factually incorrect. The workbook physically contains September 30, 2026 disclosures.
2. **Non-Existence on Claimed Date:** Because Schemes `153171`, `153536`, and `153552` were allotted on December 27, 2024, May 23, 2025, and May 30, 2025 respectively, they could not have possessed an authentic statutory portfolio on September 30, 2024.
3. **Audit Status:**
   - Scheme `153536`: **`NOT VERIFIED`**
   - Scheme `153552`: **`NOT VERIFIED`**
   - Scheme `153171`: **`NOT VERIFIED`**
4. **Preservation of Database Records:** As instructed, database records in `mf_tracker_task4_isolated` remain untouched. No rows were deleted or modified during this audit.
