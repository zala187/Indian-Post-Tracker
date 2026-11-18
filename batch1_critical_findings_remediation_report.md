# BATCH 1: CRITICAL FINDINGS REMEDIATION REPORT
**India Mutual Fund Portfolio Tracker V2**
**Audit Mode:** STRICT READ-ONLY / STATIC SOURCE & SCHEMA REMEDIATION
**Date:** 2026-11-18T16:45:00+05:30
**Lead System Auditor:** Antigravity (Google DeepMind)
**Target Scope:** Batch 1 Controlled Pilot Remediation & Schema Reconciliation

---

## 1. Executive Summary

This remediation report addresses and resolves the three critical findings identified during the independent review of Batch 1:

1. **Transaction Race Protection (Finding 1):** Eliminated the blind `fundHolding.deleteMany()` operation. Implemented in-transaction revalidation of Scheme ID `4456` and Scheme Code `120377` immediately after table lock acquisition. The transaction requires `portfolioStatus` to remain `PORTFOLIO_UNAVAILABLE` and asserts that exactly `0` holdings exist for month `2026-09-30`. If any state differs, the transaction aborts with an immediate exception before any database mutation or deletion can occur, strictly preventing silent replacement of newly imported holdings.
2. **AUM Precision Reconciliation (Finding 2):** Resolved the structural precision discrepancy between `backend/prisma/schema.prisma` (declaring `@db.Decimal(18, 4)`) and historical migration `20261105113751_init_mf_tracker_v2` (which declared `DECIMAL(14,2)`). Following strict database migration best practices, historical migrations were **not rewritten**. A forward-only migration (`20261118170000_alter_mutual_funds_aum_precision`) was authored to alter `mutual_funds.aum_crores` to `DECIMAL(18,4)` in PostgreSQL. In strict adherence to safety rules, this migration was **not executed**.
3. **Credential Security & Safe Rotation (Finding 3):** Conducted a codebase-wide audit identifying hardcoded credentials in `backend/prisma/migrations/20261117183000_create_metadata_audit_logs/migration.sql`, `backend/.env`, and historical audit scripts. In accordance with strict security standards, exposed passwords are **not reproduced** in this report. A 5-phase safe credential rotation procedure using externally supplied secrets was established. No live database credentials were changed.

---

## 2. Updated File Checksums & Byte Counts

All file sizes and cryptographic checksums were freshly calculated from disk using Node.js `crypto.createHash('sha256')`:

| File Path | Status | Size (Bytes) | SHA-256 Checksum |
| :--- | :---: | :---: | :--- |
| `backend/scripts/executeBatch1ControlledPilot.cjs` | **MODIFIED** | 46,310 | `9e95524deef8e44a8ffcc29f1df84c57ee2a62286572e994902a8b14136c382d` |
| `backend/prisma/migrations/20261118170000_alter_mutual_funds_aum_precision/migration.sql` | **CREATED** | 510 | `478007cca3dd4fff0f04793855e9ed7a94990a71af0b7902b3560e83680aaf70` |
| `backend/prisma/schema.prisma` | UNCHANGED | 7,943 | `682e06128abfebc4c9cae01dd474c695a6af00dda9bfa191ed927aae45ce370d` |
| `backend/prisma/migrations/20261105113751_init_mf_tracker_v2/migration.sql` | UNCHANGED | 5,110 | `e8e913dee23a176733fb68332107f45c8eae11c74d341e356b6573f64c7a382f` |
| `backend/prisma/migrations/20261117183000_create_metadata_audit_logs/migration.sql` | UNCHANGED | 3,845 | `6a71c804a5a4547871e08cbcfb616a8f64fcc15e34ea17e65c3131ff643b81b6` |
| `backend/src/services/retryIngestionService.js` | UNCHANGED | 20,257 | `ed325f11c736a9d7703041b3f1e186fdfbe691c1af60d1d935b15f3ea7c60a71` |
| `backend/src/scraper/ingestionService.js` | UNCHANGED | 6,289 | `e8e93234203559c7bfd8767b4a49015a35f7c64dfb762b768a9b3c8d1742ec9a` |
| `backend/src/services/staging/metadataPromotionService.js` | UNCHANGED | 13,906 | `48f656a49092ae86f0b03bbc36c8d547f8736a1cbfb28e5a728b41114ad27ffc` |
| `task24c1e_final_handover/position_level_extraction_217.json` | UNCHANGED | 130,896 | `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` |

---

## 3. Remediation Details

### Finding 1: Transaction Race Protection & Silent Overwrite Elimination
- **File:** [backend/scripts/executeBatch1ControlledPilot.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L487-L514)
- **Defect Identified:** Previously, Step 4.3 performed an unconditional `tx.fundHolding.deleteMany()` for Scheme `120377` and month `2026-09-30`. If an external ingestion process or another pilot worker had already imported holdings or transitioned the scheme to `PORTFOLIO_VERIFIED`, the pilot would have silently wiped and replaced those holdings.
- **Remediation Implemented:**
  1. Removed `tx.fundHolding.deleteMany()`.
  2. Added in-transaction scheme revalidation inside Step 4.3 immediately after table lock acquisition (`mutual_funds`, `securities`, `fund_holdings`, `batch_sync_logs`) and database identity verification.
  3. Formally revalidates:
     - Scheme ID `4456` exists and matches `schemeCode === '120377'`.
     - `portfolioStatus` strictly remains `PORTFOLIO_UNAVAILABLE`.
     - Pre-existing holdings count for `(mutualFundId: 4456, portfolioMonth: '2026-09-30')` is strictly `0`.
  4. If any condition fails, an immediate critical exception is thrown, aborting the interactive transaction and initiating automatic rollback before any writes or deletions are executed.
- **Code Evidence ([executeBatch1ControlledPilot.cjs#L487-L514](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L487-L514)):**
  ```javascript
  // 4.3 In-Transaction Revalidation & Race Protection for Scheme 120377
  // Revalidate scheme ID 4456 and scheme code 120377 inside the transaction under acquired table locks.
  // Require portfolioStatus to remain PORTFOLIO_UNAVAILABLE.
  // Verify that no holdings exist for scheme 120377 and portfolio month 2026-09-30.
  // If the state differs, abort before deleting or modifying anything.
  // Silent replacement of newly imported holdings is strictly prohibited.
  const inTxFund = await tx.mutualFund.findUnique({
    where: { id: 4456 },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, aumCrores: true }
  });
  if (!inTxFund || inTxFund.schemeCode !== '120377') {
    throw new Error('CRITICAL TRANSACTION ABORT: Scheme 120377 not found at ID 4456 inside transaction!');
  }
  if (inTxFund.portfolioStatus !== 'PORTFOLIO_UNAVAILABLE') {
    throw new Error(`CRITICAL TRANSACTION ABORT: In-transaction race condition detected! Scheme 120377 status is "${inTxFund.portfolioStatus}", strictly expected "PORTFOLIO_UNAVAILABLE"!`);
  }

  const inTxExistingHoldings = await tx.fundHolding.count({
    where: {
      mutualFundId: 4456,
      portfolioMonth: new Date('2026-09-30T00:00:00.000Z')
    }
  });
  if (inTxExistingHoldings !== 0) {
    throw new Error(`CRITICAL TRANSACTION ABORT: In-transaction race condition detected! Found ${inTxExistingHoldings} existing holdings for scheme 120377 (month 2026-09-30). Silent replacement is strictly prohibited!`);
  }
  console.log('[tx] In-transaction scheme revalidation PASSED: scheme 120377 is verified at ID 4456 with status PORTFOLIO_UNAVAILABLE and exactly 0 existing holdings.');
  ```

---

### Finding 2: AUM Decimal Precision Reconciliation
- **Files Inspected:**
  - `backend/prisma/schema.prisma` (Line 42: `aumCrores Decimal? @map("aum_crores") @db.Decimal(18, 4)`)
  - `backend/prisma/migrations/20261105113751_init_mf_tracker_v2/migration.sql` (Line 26: `"aum_crores" DECIMAL(14,2)`)
  - `backend/prisma/migrations/20261117183000_create_metadata_audit_logs/migration.sql` (Does not modify `aum_crores`)
- **Defect Identified:**
  The Prisma schema declares `Decimal(18, 4)` for `aum_crores` to preserve the 4-decimal precision of AMC factsheet AUMs (e.g. ICICI Prudential BAF AUM is ₹`71913.4636` Crores). However, the initial PostgreSQL migration declared `DECIMAL(14,2)`. Under `DECIMAL(14,2)`, storing `71913.4636` would result in PostgreSQL rounding or truncating to `71913.46`, causing financial precision loss.
- **Migration Best Practice Rule:**
  Historical migrations (`20261105113751` and `20261117183000`) must **never be rewritten**, as they represent immutable historical ledger states and tampering with applied migrations breaks Prisma migration checksum tracking (`_prisma_migrations`).
- **Remediation Implemented:**
  Created a new, forward-only migration directory and file:
  [backend/prisma/migrations/20261118170000_alter_mutual_funds_aum_precision/migration.sql](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/prisma/migrations/20261118170000_alter_mutual_funds_aum_precision/migration.sql)
- **Migration SQL Content:**
  ```sql
  -- Migration: 20261118170000_alter_mutual_funds_aum_precision
  -- Purpose: Forward-only migration reconciling mutual_funds.aum_crores precision from DECIMAL(14,2) to DECIMAL(18,4)
  -- Rationale: Preserves exact 4-decimal AUM precision (e.g. ₹71,913.4636 Cr) as declared in schema.prisma (@db.Decimal(18, 4)) and statutory AMC disclosure workbooks.
  -- Note: Forward-only migration. Historical migration 20261105113751 remains untouched.

  ALTER TABLE "mutual_funds" ALTER COLUMN "aum_crores" TYPE DECIMAL(18,4);
  ```
- **Execution Status:** **NOT EXECUTED**. In accordance with the prompt's strict safety rules, no migration command (`prisma migrate deploy` or SQL DDL) was run against the database.

---

### Finding 3: Credential Security Audit & Rotation Procedure
- **Files Inspected:**
  - `backend/prisma/migrations/20261117183000_create_metadata_audit_logs/migration.sql` (Line 73)
  - `backend/.env` (Line 2)
  - Historical scripts in `backend/scripts/*.cjs` and `scratch/*.cjs`
- **Defects Identified:**
  1. `20261117183000_create_metadata_audit_logs/migration.sql` contains a hardcoded plaintext password in a SQL statement (`CREATE ROLE mf_app_user WITH LOGIN PASSWORD '[REDACTED]';`).
  2. `backend/.env` stores default `postgres` superuser credentials in `DATABASE_URL`.
  3. Multiple historical diagnostic scripts authored during earlier development iterations contained static connection strings.
- **Compliance Rules:**
  - **Zero Credential Exposure:** Plaintext passwords are not printed or reproduced in this report.
  - **No Retroactive Migration Edits:** Historical migration `20261117183000` is already tracked in migration history; editing historical migration files in place invalidates migration checksums.
  - **No Live Mutation:** No database passwords were altered during this audit.

#### 5-Phase Zero-Downtime Safe Credential Rotation Procedure
The database administrator (DBA) should execute this rotation using externally supplied high-entropy secrets:

```mermaid
sequenceDiagram
    autonumber
    actor DBA as Database Administrator
    participant PG as PostgreSQL (mf_tracker)
    participant SEC as Secret Manager / Vault
    participant APP as App Environment (APP_DATABASE_URL)

    DBA->>SEC: Generate 32+ char cryptographic secret for mf_app_user
    DBA->>PG: ALTER ROLE mf_app_user WITH PASSWORD '<EXTERNALLY_SUPPLIED_SECRET>';
    DBA->>PG: ALTER ROLE postgres WITH PASSWORD '<EXTERNALLY_SUPPLIED_SUPERUSER_SECRET>';
    DBA->>APP: Set APP_DATABASE_URL="postgresql://mf_app_user:<SECRET>@localhost:5432/mf_tracker?schema=public"
    DBA->>APP: Verify read-only connection under mf_app_user
```

1. **Phase 1: Generate External Cryptographic Secrets**
   - Generate two independent, 32-character random passwords (e.g. via `openssl rand -base64 32`) for `postgres` and `mf_app_user`.
   - Store secrets strictly in an enterprise Secret Store (e.g. AWS Secrets Manager, HashiCorp Vault, or encrypted local key store).
2. **Phase 2: Rotate Least-Privilege Role (`mf_app_user`) Password in PostgreSQL**
   The DBA executes directly via administrative session:
   ```sql
   ALTER ROLE mf_app_user WITH PASSWORD '<EXTERNALLY_SUPPLIED_APP_USER_SECRET>';
   ```
3. **Phase 3: Rotate Superuser (`postgres`) Password in PostgreSQL**
   The DBA executes:
   ```sql
   ALTER ROLE postgres WITH PASSWORD '<EXTERNALLY_SUPPLIED_SUPERUSER_SECRET>';
   ```
4. **Phase 4: Provision Environment Variables Securely**
   - Export `APP_DATABASE_URL` in the execution shell environment (or secure `.env` ignored by git):
     ```bash
     export APP_DATABASE_URL="postgresql://mf_app_user:<EXTERNALLY_SUPPLIED_APP_USER_SECRET>@localhost:5432/mf_tracker?schema=public"
     ```
   - Do **not** commit `APP_DATABASE_URL` or `.env` to git.
5. **Phase 5: Validate Least-Privilege Connection**
   - Run a read-only probe verifying connection, schema (`public`), and role (`mf_app_user`).
   - Confirm that `mf_app_user` cannot access non-public schemas or execute superuser commands.

---

## 4. Preservation of Existing Invariants & Safeguards

Static inspection confirms that 100% of the established safeguards remain intact:

| Safeguard Domain | Baseline Verification Invariant | Status in Remediated Script |
| :--- | :--- | :---: |
| **Extraction Hash & Size** | Exact `130,896` bytes, SHA-256 `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` | **PRESERVED** (Lines 118–119, 307–326) |
| **ISIN Check-Digit** | ISO 6166 Modulus 10 (Luhn variant) validator rejects invalid ISINs | **PRESERVED** (Lines 142–176, 361–375) |
| **Holdings Fingerprint** | Assertion D: 105,294 rows, SHA-256 `97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036` | **PRESERVED** (Lines 131, 267–275, 669–677) |
| **REQ-20 Zero-Overwrite** | 31 schemes verified with `fundManager: null, exitLoad: null` prior to and during transaction | **PRESERVED** (Lines 65–115, 289–302, 585–605) |
| **Dijkstra Lock Hierarchy** | Order: `mutual_funds` $\prec$ `securities` $\prec$ `fund_holdings` $\prec$ `batch_sync_logs` with 5s timeout | **PRESERVED** (Lines 464–469) |
| **Role & Schema Guard** | Pre-check and in-tx DO block enforce `mf_tracker`, `public`, and `mf_app_user` | **PRESERVED** (Lines 223–245, 472–485) |
| **Single Prepared Calls** | Each lock statement executed in separate `$executeRawUnsafe` call | **PRESERVED** (Lines 464–468) |

---

## 5. Static Verification & Test Results

A static test suite was executed against the modified source files:

1. **Syntax Validation (`node --check`):**
   ```bash
   node --check backend/scripts/executeBatch1ControlledPilot.cjs
   ```
   **Result:** PASSED (Exit Code: 0).
2. **Static Invariant Tests:**
   - `EXPECTED_EXTRACTION_SIZE_BYTES === 130896`: **PASS**
   - `EXPECTED_EXTRACTION_SHA256 === '7c1eaf41...adde'`: **PASS**
   - `EXPECTED_FULL_ROW_SHA256 === '97dd8060...6036'`: **PASS**
   - `REQ20_SCHEMES.length === 31`: **PASS**
   - `APPROVED_CASH_ROWS.length === 4`: **PASS**
   - Luhn ISIN check digit validation (`INF109K012B0` passes, `INF109K012B1` fails): **PASS**
   - In-transaction check requires `PORTFOLIO_UNAVAILABLE`: **PASS**
   - In-transaction check requires `existingHoldings === 0`: **PASS**
   - Silent `deleteMany` completely removed: **PASS**

---

## 6. Unresolved Issues & Operational Prerequisites

In accordance with strict auditing standards, production readiness cannot be certified until the following external operational prerequisites are fulfilled:

1. **Apply Forward-Only Migration `20261118170000`:**
   Prior to executing the Batch 1 pilot, the DBA must deploy migration `20261118170000_alter_mutual_funds_aum_precision` against the production database to expand `mutual_funds.aum_crores` to `DECIMAL(18,4)`.
2. **Execute Credential Rotation:**
   The DBA must rotate the `postgres` and `mf_app_user` passwords using external secrets as outlined in Section 3.
3. **Provision `APP_DATABASE_URL`:**
   The DBA must inject the updated connection string for `mf_app_user` into the deployment environment.
4. **Explicit Human Sign-Off:**
   A human administrator must review this remediation report and authorize execution of `backend/scripts/executeBatch1ControlledPilot.cjs`.
