# PROMPT 7B: DATABASE VERIFICATION STATUS & METADATA MISMATCH AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 2 — Database Verification-Status Audit  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  
**Target Environment:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Audit Timestamp:** 2026-11-19T13:22:00+05:30  

---

## 1. Executive Summary & Critical Anomaly Identification

The Prompt 7A independent forensic verification reached the following formal verdict:
> *Schemes `153536`, `153552`, and `153171` are individually marked **NOT VERIFIED** for September 2024 provenance because none of the three existed on September 30, 2024.*

However, an inspection of the actual isolated test database (`mf_tracker_task4_isolated`) reveals that:
1. All three Baroda schemes are currently stored with `portfolioStatus = 'PORTFOLIO_VERIFIED'`.
2. The count of `PORTFOLIO_VERIFIED` funds in `mf_tracker_task4_isolated` increased from `1,804` to `1,809` (+5).
3. The database batch sync logs recorded `status = 'SUCCESS'` for all three Baroda ingestions.
4. A structural contradiction exists: **The database treats all three Baroda schemes as verified, directly conflicting with the Prompt 7A audit verdict of NOT VERIFIED.**

---

## 2. In-Depth Scheme Status Comparison

| AMFI Code | Scheme Name | Database ID | Stored `portfolioStatus` | Stored `navDate` | Stored `portfolioMonth` in Holdings | BatchSyncLog ID & Status | BatchSyncLog Source Origin | Prompt 7A Audit Verdict | Status Alignment |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :---: | :---: |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | `7841` | `PORTFOLIO_VERIFIED` | 2026-09-30 | 2026-09-30 | `2285` (SUCCESS) | `69_baroda_bnpparibas_2024_09.xls::T0ME43 (SHA256: 831e707bbb35d19c)` | **NOT VERIFIED** | **MISMATCH** |
| `153552` | Baroda BNP Paribas Multi Asset FoF | `3928` | `PORTFOLIO_VERIFIED` | 2026-09-30 | 2026-09-30 | `2286` (SUCCESS) | `69_baroda_bnpparibas_2024_09.xls::T0ME44 (SHA256: 831e707bbb35d19c)` | **NOT VERIFIED** | **MISMATCH** |
| `153171` | Baroda BNP Paribas Children's Fund | `9577` | `PORTFOLIO_VERIFIED` | 2026-09-30 | 2026-09-30 | `2287` (SUCCESS) | `69_baroda_bnpparibas_2024_09.xls::T0ME41 (SHA256: 831e707bbb35d19c)` | **NOT VERIFIED** | **MISMATCH** |
| `119834` | SBI Focused Fund | `1653` | `PORTFOLIO_VERIFIED` | 2026-09-30 | 2026-09-30 | `2288` (SUCCESS) | `sbi-focused-fund...september-2026.xlsx::SFEF (SHA256: 9698fa9ab610f431)` | **VERIFIED** | **ALIGNED** |
| `149361` | Tata Corporate Bond Fund | `134` | `PORTFOLIO_VERIFIED` | 2026-10-31 | 2026-10-31 | `2289` (SUCCESS) | `tata_all_schemes_2026_10.xlsx::TCORPBF (SHA256: 895df20f157f6e0e)` | **VERIFIED** | **ALIGNED** |

---

## 3. Forensic Analysis of the Mismatch

### 3.1 The Root Cause of the Contradiction
1. **Parser Execution Behavior (Prompt 7):**
   The ingestion script `execute_wave2_ingestion.cjs` extracted the date from the internal Excel sheet header (`September 30, 2026`), correctly inserting `portfolioMonth = 2026-09-30` into `fund_holdings` and `batch_sync_logs`.
2. **Metadata Contradiction:**
   However, the script recorded the source string as `69_baroda_bnpparibas_2024_09.xls`. Prompt 7's accompanying narrative claimed that the ingestion represented a **September 2024 statutory disclosure**.
3. **Prompt 7A Forensic Disqualification:**
   Prompt 7A investigated the September 2024 claim and proved that the schemes did not exist on September 30, 2024. Prompt 7A adhered strictly to the rule: *"If any scheme did not exist on 2024-09-30, the workbook cannot be accepted as its September 2024 portfolio disclosure... mark that scheme NOT VERIFIED. Do not change its database records."*
4. **Current Database Reality:**
   As a direct consequence of the instruction *"Do not change its database records"*, the database was left with `PORTFOLIO_VERIFIED` flags on all three schemes.

---

## 4. Affected Records in Database

The following database entities are affected by this status mismatch:

1. **Table `mutual_funds` (3 records):**
   - Record `id: 7841` (`153536`): Stored as `PORTFOLIO_VERIFIED`; audit status is `NOT VERIFIED`.
   - Record `id: 3928` (`153552`): Stored as `PORTFOLIO_VERIFIED`; audit status is `NOT VERIFIED`.
   - Record `id: 9577` (`153171`): Stored as `PORTFOLIO_VERIFIED`; audit status is `NOT VERIFIED`.

2. **Table `batch_sync_logs` (3 records):**
   - Log `id: 2285`: Status `SUCCESS`, source contains misleading `2024_09` filename.
   - Log `id: 2286`: Status `SUCCESS`, source contains misleading `2024_09` filename.
   - Log `id: 2287`: Status `SUCCESS`, source contains misleading `2024_09` filename.

3. **Table `fund_holdings` (74 records):**
   - 4 holdings for Fund `7841`
   - 6 holdings for Fund `3928`
   - 64 holdings for Fund `9577`
   - All 74 holdings are stored with `portfolio_month = 2026-09-30`, reflecting genuine September 2026 positions, but linked to an ingestion run that was audited as `NOT VERIFIED` for September 2024.

---

## 5. Audit Conclusion

The database currently maintains an unaligned state:
- The total verified fund count of `1,809` includes **3 Baroda schemes** that were audited as `NOT VERIFIED`.
- If Baroda's official source is recognized as September 30, 2026 (per Report 7B-1), the financial data is authentic, but the statutory logging string and previous audit narrative require formal administrative harmonization.
- In strict adherence to prompt safety rules, **no database records were modified during this audit**.
