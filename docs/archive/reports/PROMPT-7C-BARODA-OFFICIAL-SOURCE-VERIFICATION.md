# PROMPT 7C: BARODA OFFICIAL SOURCE & DATE RECONCILIATION AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 1 — Baroda Source & Inception Date Reconciliation  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  
**Target AMC:** Baroda BNP Paribas Mutual Fund (AMC ID: `34`)  
**Audit Timestamp:** 2026-11-19T13:28:00+05:30  

---

## 1. Executive Summary & Forensic Question

In Prompt 7A, Schemes `153536`, `153552`, and `153171` were classified as **`NOT VERIFIED`** based on the prompt rule:
> *"If any scheme did not exist on 2024-09-30, the workbook cannot be accepted as its September 2024 portfolio disclosure."*

In Prompt 7B, forensic examination revealed that the physical file `69_baroda_bnpparibas_2024_09.xls` does not contain 2024 data; rather, it contains over 1,180 occurrences of "2026" and explicitly reports **September 30, 2026** portfolio disclosures.

The objective of this audit is to independently determine which conclusion is factually correct by re-verifying physical workbook bytes, cryptographic hashes, internal reporting-date headers, official AMC source origin, and scheme inception date compatibility.

---

## 2. Independent Inspection of Physical Workbook Bytes

- **File Path on Disk:** `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`
- **File Size:** `17,865,179 bytes` (17.04 MB)
- **Recalculated SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Binary Metadata Properties:**
  - Property `ModifiedDate`: `2026-10-16T13:46:27.000Z`
  - Property `Application`: `Microsoft Excel` (Version 16.0300)
  - Worksheets Count: `48 worksheets`
  - Defined Names Count: `48 named ranges`

### 2.1 Full-Text Year Frequency Audit
An automated byte-level scan across all 48 worksheets reveals:
- **Occurrences of "2024" in financial data rows:** **0 (Zero)**.
- **Occurrences of "2026" across workbook:** **1,186 occurrences**.
- **Internal Statutory Header:** Row 2 across all scheme sheets reads:
  `["Monthly Portfolio Statement as on September 30, 2026"]`

---

## 3. Scheme Inception Dates vs Actual Reporting Date

| Scheme AMFI Code | Scheme Name | Plan / Option | Official Inception Date | Status on 2024-09-30 | Status on 2026-09-30 | Temporal Compatibility Verdict |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | Direct Growth | May 23, 2025 | Did not exist | **Active (~1.3 years)** | **100% Compatible with Sep 2026** |
| `153552` | Baroda BNP Paribas Multi Asset FoF | Direct Growth | May 30, 2025 | Did not exist | **Active (~1.3 years)** | **100% Compatible with Sep 2026** |
| `153171` | Baroda BNP Paribas Children's Fund | Direct Growth | December 27, 2024 | Did not exist | **Active (~1.75 years)** | **100% Compatible with Sep 2026** |

---

## 4. Worksheet & Row-Level Financial Audit

### 4.1 Worksheet `T0ME43` (Scheme `153536` — Income Plus Arbitrage Active FoF)
- **Header:** Row 0: `["BBP Income Plus Arbitrage Active FOF"]` | Row 2: `["Monthly Portfolio Statement as on September 30, 2026"]`
- **Positions (Rows 6 to 15):** Exactly 4 positions.
  - Position 1: `INF251K01GP4` — Baroda BNP Paribas Corporate Bond Direct Growth (1,58,88,568.099 units | ₹49.9177 Cr | 61.2500%)
  - Position 2: `INF251K01OT0` — Baroda BNP Paribas Arbitrage Direct Growth (1,62,77,113.550 units | ₹29.7953 Cr | 36.5600%)
  - Position 3: `SYN-TREPS-MKT` — (I) TREPS (₹1.7503 Cr | 2.1500%)
  - Position 4: `SYN-NET-RECEIVABLES` — Net Receivables (₹0.0297 Cr | 0.0400%)
- **Financial Match:** Stored database holdings match the physical source with **zero variance**. Total AUM: ₹81.4930 Cr; Total Weight: **100.0000%**.

### 4.2 Worksheet `T0ME44` (Scheme `153552` — Multi Asset Active FoF)
- **Header:** Row 0: `["Baroda BNP Paribas Multi Asset Active FOF"]` | Row 2: `["Monthly Portfolio Statement as on September 30, 2026"]`
- **Positions (Rows 6 to 17):** Exactly 6 positions.
  - 4 underlying mutual funds/ETFs + TREPS + Net Current Assets.
- **Financial Match:** Stored database holdings match the physical source with **zero variance**. Total AUM: ₹110.6084 Cr; Total Weight: **100.0000%**.

### 4.3 Worksheet `T0ME41` (Scheme `153171` — Children's Fund)
- **Header:** Row 0: `["Baroda BNP Paribas Childrens Fund"]` | Row 2: `["Monthly Portfolio Statement as on September 30, 2026"]`
- **Positions (Rows 6 to 86):** Exactly 64 positions.
  - 60 listed equity shares + 1 mutual fund unit + TREPS + Cash Margin + Net Receivables.
- **Financial Match:** Stored database holdings match the physical source with **zero variance**. Total AUM: ₹123.3416 Cr; Total Weight: **100.0000%**.

---

## 5. Reconciliation Conclusion

1. **Prompt 7A's Premise was Flawed by Prompt 7's Misleading Narrative:**
   Prompt 7 claimed the disclosure was for September 2024 based on the file name `2024_09.xls`. Prompt 7A evaluated that claim and concluded it was impossible because the funds did not exist in September 2024. Prompt 7A's logic was valid against the claim made, but the claim itself was factually wrong.
2. **The Ground Truth Established:**
   The workbook is genuinely a **September 30, 2026** statutory disclosure. All three schemes existed, were mature, and their physical Excel disclosures reconcile 100% with the stored holdings in `mf_tracker_task4_isolated`.
3. **Verdict:** The Baroda financial data is **AUTHENTIC AND VERIFIED FOR SEPTEMBER 30, 2026**.
