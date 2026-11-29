# PROMPT 7C: SOURCE FILENAME & PROVENANCE RECONCILIATION STRATEGY

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 4 — Filename & Provenance Correction Strategy  
**Audit Mode:** STRICT READ-ONLY ARCHITECTURAL DESIGN  
**Audit Timestamp:** 2026-11-19T13:28:00+05:30  

---

## 1. The Filename / Provenance Contradiction

A documented contradiction exists in the ingestion audit trail:
- **Historical Log Reference:** Batch Sync Logs `2285`, `2286`, and `2287` record:  
  `source: "69_baroda_bnpparibas_2024_09.xls::T0ME4[1|3|4] (SHA256: 831e707bbb35d19c)"`
- **Underlying File Content:** The physical workbook contains **September 30, 2026** statutory disclosures (over 1,180 occurrences of "2026", 0 occurrences of "2024" in financial rows).
- **Database Portfolio Month:** The holdings and funds are correctly timestamped **`2026-09-30`**.
- **Audit Requirement:** The system must resolve the naming contradiction without deleting historical records or altering financial holdings.

---

## 2. Auditable Multi-Step Correction Strategy

In accordance with strict SEBI and financial audit principles, historical audit logs must never be rewritten or deleted. The following non-destructive, auditable strategy is specified for future implementation:

```
+---------------------------------------------------------------------------------------------------+
|                        AUDITABLE PROVENANCE RECONCILIATION STRATEGY                               |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  STEP 1: CANONICAL DISCLOSURE ALIASING                                                            |
|  - Retain the original physical file `69_baroda_bnpparibas_2024_09.xls` on disk.                  |
|  - Create a canonical hard link or copy named `69_baroda_bnpparibas_2026_09.xls` with             |
|    identical cryptographic SHA-256: `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`. |
|                                                                                                   |
|  STEP 2: PRESERVE HISTORICAL LOGS AS IMMUTABLE EVIDENCE                                           |
|  - Retain Batch Sync Logs 2285, 2286, and 2287 exactly as written (Status: SUCCESS).              |
|  - Never execute an UPDATE or DELETE against historical sync log primary keys.                    |
|                                                                                                   |
|  STEP 3: APPEND AUDITABLE PROVENANCE CORRECTION LOG                                               |
|  - Insert a new administrative audit log in `batch_sync_logs`:                                    |
|      * `sync_type`: "PROVENANCE_AMENDMENT"                                                        |
|      * `status`: "SUCCESS"                                                                        |
|      * `source`: "69_baroda_bnpparibas_2026_09.xls [Harmonized from 69_baroda_bnpparibas_2024_09.xls]" |
|      * `error_message`: "Administrative alias applied. Confirmed authentic Sep 30, 2026 data"    |
|      * `portfolio_month`: "2026-09-30"                                                            |
|                                                                                                   |
|  STEP 4: ZERO HOLDINGS MUTATION                                                                   |
|  - The 74 existing holding records in `fund_holdings` remain completely untouched,                |
|    as their `portfolio_month` already accurately reflects `2026-09-30`.                           |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

## 3. Preservation of Cryptographic & Regulatory Guarantees

Under this strategy:
1. **Zero Data Loss:** Every original file byte, log entry, and holding is preserved.
2. **Cryptographic Traceability:** The SHA-256 hash `831e707bbb35d19c...` remains identical across both filenames, proving they represent the exact same immutable binary workbook.
3. **Audit Trail Integrity:** Future auditors can trace the transition from the legacy scraper filename (`2024_09`) to the canonical statutory identity (`2026_09`) through explicit, append-only database logs.
4. **Current Audit Status:** This correction is **designed but not implemented** in this audit, ensuring 100% read-only compliance.
