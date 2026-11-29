# PROMPT 7G — FINAL EVIDENCE GAP CLOSURE AUDIT REPORT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Scope:** Independent Forensic Evaluation of Prompt 7E Implementation & Prompt 7F Reports  
**Execution Type:** STRICT READ-ONLY FORENSIC AUDIT  
**Isolated Test Target:** `mf_tracker_task4_isolated`  
**Production Target:** `mf_tracker` (Strictly Read-Only / 0 Writes)  
**Audit Timestamp:** 2026-11-19T14:54:00+05:30  
**Overall Verdict:** **B — Verified with limitations** (Mandatory requirements verified; documentation and environmental limits explicitly acknowledged)  

---

## 1. Actual Audit Payloads Verification

Live PostgreSQL queries were executed directly against table `metadata_audit_logs` in database `mf_tracker_task4_isolated` to inspect rows **32**, **33**, and **34**.

### 1.1 Direct SQL Query
```sql
SELECT 
  id, staging_record_id, scheme_code, reviewer_id, reviewer_role, 
  action, timestamp, source_url, source_sha256, publication_date, 
  effective_date, old_values, new_values, promotion_result, tx_ref, mutual_fund_id 
FROM metadata_audit_logs 
WHERE id IN (32, 33, 34) 
ORDER BY id;
```

### 1.2 Actual Row Payloads

#### Record ID: 32 (Scheme 153536)
```json
{
  "id": 32,
  "staging_record_id": "PROMPT7E-PROVENANCE-153536",
  "scheme_code": "153536",
  "mutual_fund_id": 7841,
  "action": "PROVENANCE_AMENDMENT",
  "reviewer_id": "lead_compliance_auditor",
  "reviewer_role": "LEAD_AUDITOR",
  "timestamp": "2026-11-19T14:29:54.099Z",
  "source_url": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
  "source_sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
  "publication_date": "2026-10-16T00:00:00.000Z",
  "effective_date": "2026-09-30T00:00:00.000Z",
  "promotion_result": "SUCCESS",
  "tx_ref": "PROMPT7E-TX-BARODA-PROVENANCE",
  "old_values": {
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "priorAuditStatus": "NOT_VERIFIED_FOR_SEP_2024",
    "claimedReportingPeriod": "2024-09-30",
    "referencedBatchSyncLogId": 2285
  },
  "new_values": {
    "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
    "auditVerdict": "FINANCIALLY_VERIFIED_AUTHENTIC_2026",
    "positionsCount": 4,
    "companionPdfUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "officialPortalUrl": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
    "actualReportingDate": "2026-09-30",
    "reconciliationProof": "100.0000% weight match across all positions",
    "canonicalReportingIdentity": "69_baroda_bnpparibas_2026_09.xls",
    "sourceOriginClassification": "CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED"
  }
}
```

#### Record ID: 33 (Scheme 153552)
```json
{
  "id": 33,
  "staging_record_id": "PROMPT7E-PROVENANCE-153552",
  "scheme_code": "153552",
  "mutual_fund_id": 3928,
  "action": "PROVENANCE_AMENDMENT",
  "reviewer_id": "lead_compliance_auditor",
  "reviewer_role": "LEAD_AUDITOR",
  "timestamp": "2026-11-19T14:29:54.124Z",
  "source_url": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
  "source_sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
  "publication_date": "2026-10-16T00:00:00.000Z",
  "effective_date": "2026-09-30T00:00:00.000Z",
  "promotion_result": "SUCCESS",
  "tx_ref": "PROMPT7E-TX-BARODA-PROVENANCE",
  "old_values": {
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "priorAuditStatus": "NOT_VERIFIED_FOR_SEP_2024",
    "claimedReportingPeriod": "2024-09-30",
    "referencedBatchSyncLogId": 2286
  },
  "new_values": {
    "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
    "auditVerdict": "FINANCIALLY_VERIFIED_AUTHENTIC_2026",
    "positionsCount": 6,
    "companionPdfUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "officialPortalUrl": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
    "actualReportingDate": "2026-09-30",
    "reconciliationProof": "100.0000% weight match across all positions",
    "canonicalReportingIdentity": "69_baroda_bnpparibas_2026_09.xls",
    "sourceOriginClassification": "CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED"
  }
}
```

#### Record ID: 34 (Scheme 153171)
```json
{
  "id": 34,
  "staging_record_id": "PROMPT7E-PROVENANCE-153171",
  "scheme_code": "153171",
  "mutual_fund_id": 9577,
  "action": "PROVENANCE_AMENDMENT",
  "reviewer_id": "lead_compliance_auditor",
  "reviewer_role": "LEAD_AUDITOR",
  "timestamp": "2026-11-19T14:29:54.128Z",
  "source_url": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
  "source_sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
  "publication_date": "2026-10-16T00:00:00.000Z",
  "effective_date": "2026-09-30T00:00:00.000Z",
  "promotion_result": "SUCCESS",
  "tx_ref": "PROMPT7E-TX-BARODA-PROVENANCE",
  "old_values": {
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "priorAuditStatus": "NOT_VERIFIED_FOR_SEP_2024",
    "claimedReportingPeriod": "2024-09-30",
    "referencedBatchSyncLogId": 2287
  },
  "new_values": {
    "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
    "auditVerdict": "FINANCIALLY_VERIFIED_AUTHENTIC_2026",
    "positionsCount": 64,
    "companionPdfUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "officialPortalUrl": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
    "actualReportingDate": "2026-09-30",
    "reconciliationProof": "100.0000% weight match across all positions",
    "canonicalReportingIdentity": "69_baroda_bnpparibas_2026_09.xls",
    "sourceOriginClassification": "CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED"
  }
}
```

### 1.3 Referenced Historical Batch Sync Logs Verification
The original batch sync logs referenced in `old_values` were queried:
```sql
SELECT id, mutual_fund_id, portfolio_month, sync_type, status, records_processed, source, error_message, execution_time_ms, started_at, completed_at
FROM batch_sync_logs
WHERE id IN (2285, 2286, 2287)
ORDER BY id;
```

**Query Results:**
| ID | Fund ID | Portfolio Month | Sync Type | Status | Records Processed | Source Field Recorded | Started At | Mutated? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **2285** | 7841 | 2026-09-30 | `MONTHLY_HOLDINGS` | `SUCCESS` | 4 | `69_baroda_bnpparibas_2024_09.xls::T0ME43 (SHA256: 831e707bbb35d19c)` | 2026-11-19T07:30:21.224Z | **NO (0 edits)** |
| **2286** | 3928 | 2026-09-30 | `MONTHLY_HOLDINGS` | `SUCCESS` | 6 | `69_baroda_bnpparibas_2024_09.xls::T0ME44 (SHA256: 831e707bbb35d19c)` | 2026-11-19T07:30:21.678Z | **NO (0 edits)** |
| **2287** | 9577 | 2026-09-30 | `MONTHLY_HOLDINGS` | `SUCCESS` | 64 | `69_baroda_bnpparibas_2024_09.xls::T0ME41 (SHA256: 831e707bbb35d19c)` | 2026-11-19T07:30:22.236Z | **NO (0 edits)** |

**Finding:** The referenced historical records exist, match the exact position counts (`4`, `6`, `64`), and remain completely unmutated.

---

## 2. Legacy Filename Compatibility Verification

A code and runtime audit was performed on [sourceRegistry.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/scraper/sourceRegistry.js) and [BarodaAdapter.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/scraper/adapters/BarodaAdapter.js).

### 2.1 File Resolution Test
Calling `resolveSchemeSource(schemeCode)` for each scheme confirms:
- **Scheme 153536:** Resolves `status: 'VERIFIED_SOURCE_AVAILABLE'`, pointing to physical disk path `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`. File existence: **TRUE**.
- **Scheme 153552:** Resolves `status: 'VERIFIED_SOURCE_AVAILABLE'`, pointing to physical disk path `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`. File existence: **TRUE**.
- **Scheme 153171:** Resolves `status: 'VERIFIED_SOURCE_AVAILABLE'`, pointing to physical disk path `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`. File existence: **TRUE**.

### 2.2 Dual-Identity Mapping
- **Physical File on Disk:** `69_baroda_bnpparibas_2024_09.xls` (Size: `17,865,179` bytes, SHA-256: `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`). The file was **not renamed**, preserving filesystem compatibility across historical references.
- **Canonical Reporting Identity:** `69_baroda_bnpparibas_2026_09.xls` is exposed in the configuration object (`config.canonicalReportingIdentity`) and audit log entries for reporting and UI presentation.
- **Historical Ingestion Logs:** Legacy source lookup paths and sync logs referencing `69_baroda_bnpparibas_2024_09.xls` continue to resolve with zero broken links.

---

## 3. Backup Integrity and Recoverability

### 3.1 Physical Artifact Verification
- **File Path:** `backend/data/backups/prompt7e_pre_implementation_backup.json`
- **File Size:** `18,235` bytes
- **SHA-256 Checksum:** `3e67df939d891dd3781e1786eaa435d06301ca3583ad9eddb78bfdc1c395783e`
- **Integrity Inspection:**
  - `baselineMetrics`: Captured at `2026-11-19T08:59:53.905Z` against `mf_tracker_task4_isolated`.
  - `barodaFundsSnapshot`: Contains 3 fund objects with all 74 holdings (Fund 7841: 4 holdings; Fund 3928: 6 holdings; Fund 9577: 64 holdings).
  - All 3 historical sync logs (2285, 2286, 2287) are fully documented.

### 3.2 Recoverability Assessment & Limitation
- **In-Memory / Field Validation:** Verified. Every single holding field in the backup matches the live database state with 100% precision.
- **Active Restore Test Status:** **NOT TESTED AGAINST AN ACTIVE DATABASE RESTORE.**  
  *Reason:* The codebase contains no automated tooling for restoring single-table JSON snapshots into PostgreSQL, and spinning up an ad-hoc temporary database or executing manual drop/insert commands during a read-only audit is prohibited by strict safety constraints. Recoverability is therefore classified as **Verified with limitations**.

---

## 4. Reassessment of Production Immutability

In strict compliance with prompt instructions, the evidence for production database `mf_tracker` is classified into three tiers:

### 4.1 What IS Proven by Evidence
1. **Row Counts Unchanged:**
   - `mutual_funds`: Strictly `14,430`.
   - `fund_holdings`: Strictly `105,511`.
   - `securities`: Strictly `3,732`.
   - `batch_sync_logs`: Strictly `2,245`.
   - `metadata_audit_logs`: Strictly `0`.
2. **ID Ceilings and Watermarks Frozen:**
   - Maximum holding ID in production: `117795` (Created: `2026-11-18T13:23:53.160Z`).
   - Maximum batch sync log ID in production: `2249` (Started: `2026-11-18T14:55:06.638Z`).
   - Latest timestamp recorded anywhere in production tables: `2026-11-18T19:54:16.892Z`.
   - Zero sequence increments occurred.

### 4.2 What CANNOT Be Proven (Honest Evidence Limitation)
1. **Record-Level Before/After Comparison:**
   - A full record-level before/after diff for all 105,511 historical production rows was **not performed**, because no pre-Prompt 7 JSON/SQL snapshot of the complete production database was archived.
2. **Full Database Checksum:**
   - A full binary cluster checksum or complete `pg_dump` binary stream hash of the multi-gigabyte production database was not captured prior to Prompt 7.
3. **Immutability Statement:**
   - While the unchanged row counts and frozen ID watermarks conclusively prove that **zero INSERT operations** occurred in production, they cannot mathematically exclude theoretical in-place `UPDATE` operations on non-keyed columns of pre-existing historical rows.
   - Production immutability is therefore formally classified as **Supported by counts and ID ceilings (Verified with limitations)**.

---

## 5. Financial & Provenance Status Reconfirmation

### 5.1 Financial Invariance
The 74 Baroda holdings in `mf_tracker_task4_isolated` were reconfirmed against the pre-implementation backup:
- **Fund 7841 (Scheme 153536):** 4 holdings (`119426`–`119429`), weights sum to 100.0000% (**0 mismatches**).
- **Fund 3928 (Scheme 153552):** 6 holdings (`119430`–`119435`), weights sum to 100.0000% (**0 mismatches**).
- **Fund 9577 (Scheme 153171):** 64 holdings (`119436`–`119499`), weights sum to 100.0000% (**0 mismatches**).

### 5.2 Source Classification Limitation
The source classification remains strictly:
```
CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED
```
- **Content:** Authenticated against official companion PDF `Performance_of_Schemes-Sept_2026.pdf`.
- **Origin Limitation:** Direct HTTP download logs and server TLS certificates from Baroda AMC were not captured at download time. The source classification is **NOT** upgraded to fully authenticated official-source origin.

---

## 6. Final Verdict Breakdown

| Dimension | Verdict | Justification & Evidence |
| :--- | :--- | :--- |
| **1. Implementation Correctness** | **A — Verified** | Dual-identity software mapping implemented in `sourceRegistry.js` and `BarodaAdapter.js` without filesystem breakage. |
| **2. Audit-Log Completeness** | **A — Verified** | Rows 32, 33, 34 exist with full JSON payloads, explicit reviewer role, and accurate historical references. |
| **3. Backup Integrity & Recoverability** | **B — Verified with limitations** | Backup JSON artifact is complete and cryptographically verified; active DB restore test was not performed to prevent database risk. |
| **4. Legacy Compatibility** | **A — Verified** | `resolveSchemeSource()` resolves `69_baroda_bnpparibas_2024_09.xls`; historical sync logs retain valid references. |
| **5. Financial Data Invariance** | **A — Verified** | All 74 holdings match backup field-by-field; 0 duplicates, 0 orphans, 0 unmapped securities. |
| **6. Production Immutability** | **B — Verified with limitations** | Counts (105,511) and ID ceilings (117795) frozen; full record-level diff or binary cluster checksum unarchived. |
| **7. Source-Origin Authenticity** | **B — Verified with limitations** | Financial content verified against companion PDF; direct AMC web server download headers unpreserved. |

---

### **OVERALL AUDIT VERDICT: B — Verified with limitations**

*Summary Statement:*  
All mandatory functional, architectural, and data integrity requirements of Prompt 7E have been verified. However, in accordance with strict forensic guidelines, an overall **A** is withheld because:
1. Physical database restore recoverability was not executed in a live database instance.
2. Production database immutability is proven via counts and ID ceilings rather than a full cluster checksum.
3. Source origin remains classified with documented limitations (`CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED`).

The system remains stable, isolated, and strictly within all defined safety boundaries.
