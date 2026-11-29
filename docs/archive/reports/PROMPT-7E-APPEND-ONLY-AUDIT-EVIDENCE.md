# PROMPT 7E: APPEND-ONLY PROVENANCE AUDIT EVIDENCE

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 3 — Append-Only Provenance Audit Evidence  
**Database Target:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Audit Timestamp:** 2026-11-19T14:30:00+05:30  

---

## 1. Executive Summary & Verification Methodology

To establish an immutable, SEBI-compliant administrative audit trail for the Baroda provenance correction, three append-only audit records were inserted into table `metadata_audit_logs` in `mf_tracker_task4_isolated`. 

This implementation:
1. **Preserves Historical Logs:** Batch Sync Logs `2285`, `2286`, and `2287` were retained completely untouched.
2. **References Historical IDs:** Each provenance record explicitly points to the corresponding historical batch log ID within its `old_values` JSON structure.
3. **Captures Full Provenance:** Records the physical file, canonical alias, cryptographic SHA-256, reporting period, companion PDF URL, and source classification without modifying financial holdings.

---

## 2. Table Inspection & Schema Metrics

- **Target Table:** `metadata_audit_logs`
- **Pre-Implementation Record Count:** `31 records`
- **Post-Implementation Record Count:** `34 records` (Exact Delta: **+3**)

---

## 3. Detailed Audit Log Records (IDs 32, 33, and 34)

### 3.1 Record 1: Scheme 153536 (Income Plus Arbitrage Active FoF)
- **Log ID:** `32`
- **Staging Record ID:** `PROMPT7E-PROVENANCE-153536`
- **Scheme Code:** `153536` | **Mutual Fund ID:** `7841`
- **Reviewer ID:** `lead_compliance_auditor` | **Reviewer Role:** `LEAD_AUDITOR`
- **Action:** `PROVENANCE_AMENDMENT`
- **Source URL:** `https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures`
- **Source SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Publication Date:** `2026-10-16` | **Effective Date:** `2026-09-30`
- **Promotion Result:** `SUCCESS` | **Transaction Ref:** `PROMPT7E-TX-BARODA-PROVENANCE`
- **`old_values` (JSONB):**
  ```json
  {
    "referencedBatchSyncLogId": 2285,
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "claimedReportingPeriod": "2024-09-30",
    "priorAuditStatus": "NOT_VERIFIED_FOR_SEP_2024"
  }
  ```
- **`new_values` (JSONB):**
  ```json
  {
    "canonicalReportingIdentity": "69_baroda_bnpparibas_2026_09.xls",
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
    "actualReportingDate": "2026-09-30",
    "officialPortalUrl": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
    "companionPdfUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
    "sourceOriginClassification": "CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED",
    "positionsCount": 4,
    "auditVerdict": "FINANCIALLY_VERIFIED_AUTHENTIC_2026",
    "reconciliationProof": "100.0000% weight match across all positions"
  }
  ```

---

### 3.2 Record 2: Scheme 153552 (Multi Asset Active FoF)
- **Log ID:** `33`
- **Staging Record ID:** `PROMPT7E-PROVENANCE-153552`
- **Scheme Code:** `153552` | **Mutual Fund ID:** `3928`
- **Reviewer ID:** `lead_compliance_auditor` | **Reviewer Role:** `LEAD_AUDITOR`
- **Action:** `PROVENANCE_AMENDMENT`
- **Source URL:** `https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures`
- **Source SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Publication Date:** `2026-10-16` | **Effective Date:** `2026-09-30`
- **Promotion Result:** `SUCCESS` | **Transaction Ref:** `PROMPT7E-TX-BARODA-PROVENANCE`
- **`old_values` (JSONB):**
  ```json
  {
    "referencedBatchSyncLogId": 2286,
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "claimedReportingPeriod": "2024-09-30",
    "priorAuditStatus": "NOT_VERIFIED_FOR_SEP_2024"
  }
  ```
- **`new_values` (JSONB):**
  ```json
  {
    "canonicalReportingIdentity": "69_baroda_bnpparibas_2026_09.xls",
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
    "actualReportingDate": "2026-09-30",
    "officialPortalUrl": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
    "companionPdfUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
    "sourceOriginClassification": "CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED",
    "positionsCount": 6,
    "auditVerdict": "FINANCIALLY_VERIFIED_AUTHENTIC_2026",
    "reconciliationProof": "100.0000% weight match across all positions"
  }
  ```

---

### 3.3 Record 3: Scheme 153171 (Children's Fund)
- **Log ID:** `34`
- **Staging Record ID:** `PROMPT7E-PROVENANCE-153171`
- **Scheme Code:** `153171` | **Mutual Fund ID:** `9577`
- **Reviewer ID:** `lead_compliance_auditor` | **Reviewer Role:** `LEAD_AUDITOR`
- **Action:** `PROVENANCE_AMENDMENT`
- **Source URL:** `https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures`
- **Source SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Publication Date:** `2026-10-16` | **Effective Date:** `2026-09-30`
- **Promotion Result:** `SUCCESS` | **Transaction Ref:** `PROMPT7E-TX-BARODA-PROVENANCE`
- **`old_values` (JSONB):**
  ```json
  {
    "referencedBatchSyncLogId": 2287,
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "claimedReportingPeriod": "2024-09-30",
    "priorAuditStatus": "NOT_VERIFIED_FOR_SEP_2024"
  }
  ```
- **`new_values` (JSONB):**
  ```json
  {
    "canonicalReportingIdentity": "69_baroda_bnpparibas_2026_09.xls",
    "physicalFileName": "69_baroda_bnpparibas_2024_09.xls",
    "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
    "actualReportingDate": "2026-09-30",
    "officialPortalUrl": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures",
    "companionPdfUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
    "sourceOriginClassification": "CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED",
    "positionsCount": 64,
    "auditVerdict": "FINANCIALLY_VERIFIED_AUTHENTIC_2026",
    "reconciliationProof": "100.0000% weight match across all positions"
  }
  ```

---

## 4. Integrity Proof of Historical Ingestion Logs

The three original Batch Sync Logs were queried directly post-insertion:

| Batch Log ID | Mutual Fund ID | Sync Type | Status | Records Processed | Source Origin | Integrity Status |
| :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| `2285` | 7841 | `MONTHLY_HOLDINGS` | `SUCCESS` | 4 | `69_baroda_bnpparibas_2024_09.xls::T0ME43 (SHA256: 831e707bbb35d19c)` | **100% UNTOUCHED** |
| `2286` | 3928 | `MONTHLY_HOLDINGS` | `SUCCESS` | 6 | `69_baroda_bnpparibas_2024_09.xls::T0ME44 (SHA256: 831e707bbb35d19c)` | **100% UNTOUCHED** |
| `2287` | 9577 | `MONTHLY_HOLDINGS` | `SUCCESS` | 64 | `69_baroda_bnpparibas_2024_09.xls::T0ME41 (SHA256: 831e707bbb35d19c)` | **100% UNTOUCHED** |

**Conclusion:** The provenance amendment was recorded in a strictly append-only manner without overwriting or deleting any historical telemetry.
