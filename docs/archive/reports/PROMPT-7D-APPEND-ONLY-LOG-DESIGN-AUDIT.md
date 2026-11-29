# PROMPT 7D: APPEND-ONLY PROVENANCE LOGGING DESIGN AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 4 — Append-Only Provenance Logging Feasibility  
**Audit Mode:** STRICT READ-ONLY ARCHITECTURAL & SCHEMA AUDIT  
**Audit Timestamp:** 2026-11-19T13:32:00+05:30  

---

## 1. Executive Summary & Objective

In Prompt 7C, an append-only provenance amendment logging strategy was proposed to document the administrative harmonization of the Baroda disclosure filename from `69_baroda_bnpparibas_2024_09.xls` to canonical `69_baroda_bnpparibas_2026_09.xls`.

The objective of **Prompt 7D Section 4** is to audit the active Prisma schema, database column constraints, existing audit log models, and application services to evaluate:
- Whether the proposed `syncType = "PROVENANCE_AMENDMENT"` is database-valid.
- Whether `batch_sync_logs` is technically suitable or if a dedicated table already exists.
- How an amendment can reference historical Batch Sync Logs `2285`, `2286`, and `2287` without modifying them.
- How to record actors, timestamps, source hashes, URLs, and JSON old/new values in an auditable manner.

---

## 2. Prisma Schema & Database Constraint Inspection

### 2.1 Inspection of `model BatchSyncLog`
```prisma
model BatchSyncLog {
  id               Int       @id @default(autoincrement())
  mutualFundId     Int?      @map("mutual_fund_id")
  portfolioMonth   DateTime? @map("portfolio_month") @db.Date
  syncType         String    @map("sync_type") @db.VarChar(50) // "MONTHLY_HOLDINGS", "DAILY_NAV", etc.
  status           String    @db.VarChar(50) // "SUCCESS", "FAILED", "PARTIAL", "SKIPPED"
  recordsProcessed Int       @default(0) @map("records_processed")
  source           String?   @db.VarChar(255) // Data source origin
  errorMessage     String?   @map("error_message") @db.Text
  executionTimeMs  Int?      @map("execution_time_ms")
  startedAt        DateTime  @default(now()) @map("started_at")
  completedAt      DateTime? @map("completed_at")
  ...
}
```

#### Technical Findings for `BatchSyncLog`:
1. **`syncType` Constraint:** `sync_type` is defined as `VARCHAR(50)`, not a PostgreSQL `ENUM`. Therefore, `"PROVENANCE_AMENDMENT"` (20 characters) is completely valid at the database level and will not cause a constraint violation.
2. **Column Limitations of `BatchSyncLog`:**
   - The `source` column is constrained to `VARCHAR(255)`.
   - It lacks structured columns for recording `reviewerId`, `reviewerRole`, cryptographic `sourceSha256`, `oldValues` JSON, and `newValues` JSON.
   - Storing full audit details (original file, canonical file, 64-character hash, referenced log IDs `[2285, 2286, 2287]`, URL, and reasoning) within a single 255-character string creates severe truncation hazards.

---

### 2.2 Inspection of Existing Dedicated Audit Table: `model MetadataAuditLog`
The audit examined `backend/prisma/schema.prisma` lines 135–161:
```prisma
model MetadataAuditLog {
  id              Int       @id @default(autoincrement())
  stagingRecordId String    @map("staging_record_id") @db.VarChar(50)
  schemeCode      String    @map("scheme_code") @db.VarChar(20)
  reviewerId      String    @map("reviewer_id") @db.VarChar(100)
  reviewerRole    String    @map("reviewer_role") @db.VarChar(50)
  action          String    @map("action") @db.VarChar(50)
  timestamp       DateTime  @default(now()) @map("timestamp")
  sourceUrl       String    @map("source_url") @db.Text
  sourceSha256    String    @map("source_sha256") @db.VarChar(64)
  publicationDate DateTime? @map("publication_date") @db.Date
  effectiveDate   DateTime? @map("effective_date") @db.Date
  oldValues       Json      @map("old_values")
  newValues       Json      @map("new_values")
  promotionResult String    @map("promotion_result") @db.VarChar(50)
  txRef           String?   @map("tx_ref") @db.VarChar(100)
  mutualFundId    Int?      @map("mutual_fund_id")
  ...
}
```

#### Technical Findings for `MetadataAuditLog`:
- **Purpose-Built Architecture:** `MetadataAuditLog` is already present in the schema and database specifically for administrative governance and audit trails.
- **Dedicated Structured Fields:**
  - `action`: Can store `"PROVENANCE_AMENDMENT"`.
  - `sourceUrl`: Stores full un-truncated statutory portal URLs (`TEXT`).
  - `sourceSha256`: Stores the exact 64-character hash (`VARCHAR(64)`).
  - `reviewerId` & `reviewerRole`: Stores actor identity (e.g. `"compliance_auditor"`, `"system_administrator"`).
  - `oldValues` (`JSONB`): Can explicitly reference historical logs without mutating them:
    ```json
    {
      "referencedBatchSyncLogIds": [2285, 2286, 2287],
      "originalFilename": "69_baroda_bnpparibas_2024_09.xls",
      "claimedReportingPeriod": "2024-09-30"
    }
    ```
  - `newValues` (`JSONB`):
    ```json
    {
      "canonicalAlias": "69_baroda_bnpparibas_2026_09.xls",
      "verifiedReportingPeriod": "2026-09-30",
      "corroboratingUrl": "https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf",
      "justification": "Internal workbook text and 1186 occurrences confirm authentic Sep 30, 2026 disclosures"
    }
    ```

---

## 3. Comparative Architecture Assessment

| Evaluation Dimension | `batch_sync_logs` Option | `metadata_audit_logs` Option |
| :--- | :--- | :--- |
| **Schema Readiness** | Ready (`syncType` is VARCHAR 50) | **Ready (Table exists in production/isolated)** |
| **Actor & Role Tracking** | Not supported (no actor column) | **Native (`reviewerId`, `reviewerRole`)** |
| **Referencing Log IDs** | Unstructured text inside `source` | **Structured JSON array in `oldValues`** |
| **URL & Hash Columns** | Limited (`source` max 255 chars) | **Dedicated `sourceUrl` (TEXT) & `sourceSha256`** |
| **JSON Audit History** | None | **Native PostgreSQL JSONB (`oldValues`/`newValues`)** |
| **Purpose Alignment** | Ingestion pipeline telemetry | **Administrative compliance & governance** |

---

## 4. Architectural Recommendation

**Recommended Implementation Design:**
When provenance harmonization is formally executed in a future maintenance cycle, use **`MetadataAuditLog`** with `action = "PROVENANCE_AMENDMENT"` rather than overloading `batch_sync_logs`.

### Compliance with Safety Rules:
- No records, tables, enums, or migrations were created or modified during this audit.
- Historical Batch Sync Logs `2285`, `2286`, and `2287` remain completely untouched.
