# PROMPT 1D: PRODUCTION RETRY TEST IMPACT & CLEANUP SAFETY AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Target Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC AUDIT  
**Audit Timestamp:** 2026-11-18T21:08:00+05:30  
**Overall Verdict:** PASS WITH FINDINGS (No Financial Corruption; Test Logging Contamination Confirmed)

---

## 1. Executive Summary & Verdict Table

| Audit Dimension | Target / Expected | Actual Live State | Verdict |
| :--- | :--- | :--- | :---: |
| **1. Test Execution Target** | Isolated test database (`mf_tracker_test`) | Connected directly to production `mf_tracker` | **FAIL** |
| **2. Production Data Impact** | Zero unwanted mutations on funds, holdings, securities | 0 funds, 0 holdings, 0 securities modified; only logs added | **PASS** |
| **3. Financial Integrity** | No corruption or recalculation of NAV / AUM | 100% authentic data preserved (105,511 holdings intact) | **PASS** |
| **4. Ingestion Idempotency** | Duplicate ingestion prevented on re-run | `ingestCandidateInTransaction` exited early as `ALREADY_VERIFIED` | **PASS** |
| **5. Logging Idempotency** | Duplicate failure logging prevented on re-run | Unconditional `create()` caused 7 duplicate failure logs | **FAIL** |
| **6. Cleanup Feasibility** | Safe to remove records 2236–2249 without FK damage | Leaf table; zero dependent records; 100% technically safe | **PASS** |
| **7. Test Isolation Controls** | Fail-closed guard preventing production test runs | No connection guard present in test script | **FAIL** |

---

## 2. Test Execution Target & Script Forensics

### Configuration & Connection Analysis
* **Script:** `backend/scripts/test-retry-functionality.cjs`
* **Prisma Initialization (Lines 7–8):**
  ```javascript
  dotenv.config({ path: path.join(__dirname, '../.env') });
  const prisma = new PrismaClient();
  ```
* **Environment Targets in `backend/.env`:**
  * `DATABASE_URL`: `postgresql://postgres:***@localhost:5432/mf_tracker?schema=public`
  * `APP_DATABASE_URL`: `postgresql://mf_app_user:***@localhost:5432/mf_tracker?schema=public`
* **Target Database:**
  * Despite the header comment on Line 2 (`// Database: mf_tracker_v2`), the script loaded `backend/.env` without overriding `process.env.DATABASE_URL` or passing a datasource URL to `new PrismaClient()`.
  * The backend service layer (`backend/src/prisma.js`) also resolves to `APP_DATABASE_URL || DATABASE_URL`.
  * **Result:** The test script ran directly against the **production database `mf_tracker`**. No isolated test database was used.

### Code Path Analysis (Creation of Logs 2236–2249)
1. **Run 1 (Logs 2236–2242):**
   * Triggered at Line 109 of `test-retry-functionality.cjs`: `const retryResult = await retryFailedSync();`.
   * `retryFailedSync()` in `backend/src/services/syncLogService.js` loops over `INELIGIBLE_FAILED_CANDIDATES` (7 schemes) and invokes `logIneligibleFailure(candidate)` in `backend/src/services/retryIngestionService.js` (Lines 527–545).
   * Resulted in the insertion of **Log IDs 2236 to 2242** at `2026-11-18 14:54:59 UTC`.
2. **Run 2 (Logs 2243–2249):**
   * Triggered at Line 166 of `test-retry-functionality.cjs`: `const retryAgainResult = await retryFailedSync();` (intended to test duplicate prevention).
   * Because `logIneligibleFailure()` performs an unconditional `prisma.batchSyncLog.create()` without checking for existing candidate failure entries, it generated a duplicate set of 7 logs.
   * Resulted in the insertion of **Log IDs 2243 to 2249** at `2026-11-18 14:55:06 UTC` (7 seconds later).
3. **Execution Reality:**
   * The test called **real** production service functions (`retryFailedSync()`, `ingestCandidateInTransaction()`, `logIneligibleFailure()`) against the live database without mocking database writes.

---

## 3. Production Data Impact Assessment

A forensic comparison of the seven candidates and master tables before and after the test runs confirms:

### 1. Master Table Impact
* **`mutual_funds` (14,430 rows total):**
  * **Verified Funds Count:** Exactly 1,798 (unchanged).
  * **Eligible Schemes (154706, 152771, 148474):**
    * Ingested on 2026-11-09 during historical Task 5.
    * Both retry calls returned `alreadyImported: true` and status `ALREADY_VERIFIED`.
    * Zero rows modified, zero status transitions.
  * **Candidate 152378 (Fund ID 5155, Groww IB18):**
    * `portfolio_status` remained `PORTFOLIO_UNAVAILABLE`.
    * `aum_crores` remained `NULL`. Zero updates.
  * **Remaining 6 Candidates:** Unmapped codes; zero database rows touched.
* **`fund_holdings` (105,511 rows total):**
  * 105,294 historical holdings + 217 Batch 1 Pilot holdings (Fund 4456).
  * The test script did not insert, delete, or modify any holding. Count remained strictly 105,511.
* **`securities` (3,732 rows total):**
  * Zero securities upserted or modified. Count remained strictly 3,732.
* **`metadata_audit_logs` (0 rows):**
  * Completely untouched.
* **External Network Calls:**
  * Parsers only read local static files in `backend/data/verified-disclosures/`. Zero external network calls were made.

**Summary:** The retry test caused **zero data corruption, zero financial variance, and zero entity modification**. The impact was strictly confined to inserting 14 failure records into `batch_sync_logs`.

---

## 4. Idempotency Assessment

| Idempotency Category | Implementation Mechanism | Evaluated Behavior | Verdict |
| :--- | :--- | :--- | :---: |
| **Data-Processing Idempotency** | `ingestCandidateInTransaction()` (Lines 413–432) | Detects existing verified status and matching holding count for the reporting month. Exits early with `ALREADY_VERIFIED`. Prevents duplicate holdings and updates. | **PASS** |
| **Retry-State Idempotency** | Candidate filtering in `syncLogService.js` | Blocked candidates consistently remain blocked. Zero unauthorized state flips to `PORTFOLIO_VERIFIED`. | **PASS** |
| **Logging Idempotency** | `logIneligibleFailure()` in `retryIngestionService.js` | Unconditionally executes `prisma.batchSyncLog.create()` on every retry run. Generates duplicate failure records for the same candidate disclosure. | **FAIL (DEFECT)** |

### Defect Analysis: Logging Non-Idempotency
In `retryIngestionService.js`:
```javascript
export async function logIneligibleFailure(candidate) {
  const targetDate = new Date(`${candidate.reportingMonth}T00:00:00.000Z`);
  const fund = candidate.schemeCode
    ? await prisma.mutualFund.findUnique({ where: { schemeCode: candidate.schemeCode } })
    : null;

  return await prisma.batchSyncLog.create({
    data: {
      mutualFundId: fund ? fund.id : null,
      portfolioMonth: targetDate,
      syncType: 'RETRY',
      status: 'FAILED',
      recordsProcessed: 0,
      source: `${candidate.sourceFile} (${candidate.sourceSheet})`,
      errorMessage: candidate.rejectionReason,
      startedAt: new Date(),
      completedAt: new Date()
    }
  });
}
```
Because this function lacks a check for existing failure logs for the candidate and month, any automated retry or health check execution creates redundant rows in `batch_sync_logs`.

---

## 5. Production Log Classification (IDs 2235–2249)

| Log IDs | Execution Context | Intended Role | Classification | Safety Action |
| :---: | :--- | :--- | :--- | :--- |
| **2235** | 13:23:53 UTC | Batch 1 Controlled Pilot (Scheme 120377, 217 holdings) | **Controlled Pilot / Production Record** | **CRITICAL: DO NOT DELETE** |
| **2236–2242** | 14:54:59 UTC | `test-retry-functionality.cjs` (Part 3, First retry call) | **Test-Generated Record** | Candidate for Cleanup |
| **2243–2249** | 14:55:06 UTC | `test-retry-functionality.cjs` (Part 4, Second retry call) | **Duplicate Test-Generated Record** | Candidate for Cleanup |

---

## 6. Cleanup Safety Assessment & Proposed Plan

### Relational & Integrity Assessment
1. **Foreign Key Integrity:** `batch_sync_logs` is a leaf table with no dependent child tables. Deleting records 2236–2249 will **not** trigger any cascading deletions or break foreign key constraints.
2. **Financial Data Integrity:** All 14 records have `records_processed = 0` and are completely disassociated from `fund_holdings` and `securities`.
3. **Application Impact:**
   * `getSyncSummary()` queries `prisma.batchSyncLog.findFirst({ orderBy: { startedAt: 'desc' } })`.
   * If records 2236–2249 are removed, `latestBatchId` will naturally resolve to `2235` (the Batch 1 Pilot from `13:23:53 UTC`), accurately reflecting the last genuine operational sync.

### Cleanup Options

#### Option A: Non-Destructive Retention (Recommended)
* **Action:** Retain records 2236–2249 in the database.
* **Justification:** They represent an accurate chronological record of what occurred on the database, have zero financial or performance impact, and are fully documented in `PROMPT-1C` and `PROMPT-1D`. Retaining them avoids creating autoincrement sequence gaps.

#### Option B: Controlled Database Cleanup (If Explicitly Requested by User)
If the user desires an exact restoration to the post-pilot count of 2,231:
1. **Pre-requisite:** Take physical PostgreSQL dump:
   `pg_dump -Fc -d mf_tracker -f backend/backups/mf_tracker_before_cleanup_2236_2249.dump`
2. **Atomic Deletion Script:**
   ```sql
   BEGIN;
   -- 1. Assert exactly 14 records match criteria
   SELECT count(*) FROM batch_sync_logs WHERE id BETWEEN 2236 AND 2249 AND sync_type = 'RETRY' AND status = 'FAILED';
   -- 2. Execute deletion
   DELETE FROM batch_sync_logs WHERE id BETWEEN 2236 AND 2249 AND sync_type = 'RETRY' AND status = 'FAILED';
   -- 3. Assert total count equals 2231
   SELECT count(*) FROM batch_sync_logs;
   COMMIT;
   ```
3. **Rollback Procedure:** If any count mismatch occurs, execute `ROLLBACK;` or restore via `pg_restore`.

---

## 7. Future Test Isolation Recommendations

To ensure test scripts never accidentally execute against or contaminate production databases:

1. **Fail-Closed Database Guard:**
   Add a safety check to all scripts in `backend/scripts/test-*` and test runners:
   ```javascript
   const connectionUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '';
   const dbName = new URL(connectionUrl).pathname.replace('/', '');
   
   if (dbName === 'mf_tracker') {
     console.error('\n[FATAL SAFETY VIOLATION] Test script attempted to execute against PRODUCTION database (mf_tracker)!');
     console.error('Test execution aborted. Tests must run against an isolated test database (e.g. mf_tracker_test).\n');
     process.exit(1);
   }
   ```
2. **Environment Isolation:**
   Enforce separate `.env.test` configuration loaded via `dotenv.config({ path: '.env.test' })` when running automated test suites.
3. **Logging Deduplication:**
   Refactor `logIneligibleFailure()` in `retryIngestionService.js` to check if a failure record already exists for the given candidate and reporting month before creating a new log:
   ```javascript
   const existingLog = await prisma.batchSyncLog.findFirst({
     where: {
       source: `${candidate.sourceFile} (${candidate.sourceSheet})`,
       portfolioMonth: targetDate,
       syncType: 'RETRY',
       status: 'FAILED'
     }
   });
   if (existingLog) return existingLog;
   ```

---

## 8. Final Audit Sign-Off

* **Audit Completion:** 2026-11-18 21:08 IST
* **Data Safety:** Confirmed Uncompromised
* **Report Artifact:** [PROMPT-1D-PRODUCTION-RETRY-IMPACT-AUDIT.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/PROMPT-1D-PRODUCTION-RETRY-IMPACT-AUDIT.md)
