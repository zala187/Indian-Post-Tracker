# PROMPT 8D — Recovery CLI Safety Hardening Report

**Project:** India Mutual Fund Portfolio Tracker V2  
**Implementation Date:** 2026-11-19  
**CLI Script:** `backend/scripts/verify-db-restore.cjs` (`npm run db:restore:verify`)  
**Status:** **FULLY HARDENED (FAIL-CLOSED, PRE-EXISTENCE PROTECTED, CONCURRENCY-SAFE)**  

---

## 1. Executive Summary

During the PROMPT 8C forensic audit, four critical safety gaps were identified in the recovery verification utility:
1. **Permissive Substring Matching:** Allowed names containing `recovery`, `verify`, or `disposable` as substrings (e.g. `production_disaster_recovery`).
2. **Static Target Name:** Defaulted to `mf_tracker_recovery_verify_disposable`, introducing collision risks if multiple runners or CI jobs executed concurrently.
3. **Unconditional `DROP DATABASE IF EXISTS`:** Could delete a pre-existing database matching the target name.
4. **Uncertain Cleanup Ownership:** Did not verify that the database was uniquely created by the current invocation before dropping it.

Under PROMPT 8D Task 2, `backend/scripts/verify-db-restore.cjs` has been re-architected with a strict fail-closed security model.

---

## 2. Hardened Architecture & Security Controls

### 2.1 Strict Target Validation (No Substring Checks)

Permissive regex substring matching was eliminated. Targets must match a strict structural naming convention ([verify-db-restore.cjs#L49-L87](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs#L49-L87)):

```javascript
const STRICT_RECOVERY_TARGET_REGEX = /^mf_tracker_(recovery|disposable)_[a-zA-Z0-9_-]{3,64}$/;

function enforceRecoveryTargetSafety(targetDbName, targetDbUrl) {
  const safeTarget = sanitizeDbUrl(targetDbUrl);
  const lower = (targetDbName || '').toLowerCase().trim();

  // 1. Explicit reject for production database names
  const PROD_NAMES = ['mf_tracker', 'mf_tracker_v2', 'production', 'prod', 'postgres', 'template1'];
  if (PROD_NAMES.includes(lower) || lower.includes('production')) {
    throw new Error(`[CRITICAL RESTORE SAFETY VIOLATION] Target "${targetDbName}" is a PRODUCTION or SYSTEM database!`);
  }

  // 2. Explicit reject for active test databases
  const ACTIVE_TEST_NAMES = ['mf_tracker_task4_isolated', 'mf_tracker_test', 'mf_tracker_isolated'];
  if (ACTIVE_TEST_NAMES.includes(lower) || lower.includes('task4')) {
    throw new Error(`[CRITICAL RESTORE SAFETY VIOLATION] Target "${targetDbName}" is an ACTIVE TEST database!`);
  }

  // 3. Strict structural regex match - NO permissive substring matches
  if (!STRICT_RECOVERY_TARGET_REGEX.test(targetDbName)) {
    throw new Error(`[CRITICAL RESTORE SAFETY VIOLATION] Target database "${targetDbName}" failed strict naming validation!`);
  }

  return true;
}
```

Any target attempting substring tricks (such as `production_disaster_recovery` or `prod_recovery_db`) is rejected immediately.

---

### 2.2 Concurrency-Safe Invocation-Unique Target Generation

To prevent race conditions and collisions between concurrent test runs, the CLI auto-generates a unique target name when `--target-db` is omitted ([verify-db-restore.cjs#L89-L95](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs#L89-L95)):

```javascript
function generateInvocationDbName() {
  const timestamp = Date.now();
  const pid = process.pid;
  const rand = crypto.randomBytes(3).toString('hex');
  return `mf_tracker_recovery_${timestamp}_${pid}_${rand}`;
}
```

**Verification:** In automated regression testing, 100 consecutive targets were generated with **zero collisions**, and all 100 strictly conformed to `STRICT_RECOVERY_TARGET_REGEX`.

---

### 2.3 Pre-Existence Guard (Zero Overwrite Hazard)

The CLI no longer issues unconditional `DROP DATABASE IF EXISTS`. Before creating any database, it queries `pg_database` on the PostgreSQL maintenance instance ([verify-db-restore.cjs#L236-L255](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs#L236-L255)):

```javascript
// Fail-Closed: Check if database already exists prior to this invocation
const existingDbs = await maintenancePrisma.$queryRawUnsafe(
  `SELECT datname FROM pg_database WHERE datname = $1`,
  targetDbName
);

if (existingDbs && existingDbs.length > 0) {
  throw new Error(
    `[FATAL SAFETY BLOCK] Target database "${targetDbName}" already exists on PostgreSQL server prior to this invocation!\n` +
    `Refusing to overwrite, connect to, or drop pre-existing database. Use a unique target name or omit --target-db.`
  );
}
```

If a target database pre-exists, the invocation halts immediately without dropping, modifying, or connecting to it.

---

### 2.4 Pre-Creation Backup SHA-256 Check

Checksum validation occurs strictly in **Step 2**, prior to database creation in Step 3 ([verify-db-restore.cjs#L205-L230](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs#L205-L230)). If the backup file is missing or the hash fails to match the authority hash (`e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee`), the script aborts immediately. Zero databases are created.

---

### 2.5 Strict Invocation Ownership & Safe Cleanup

An in-memory ownership object tracks database creation metadata ([verify-db-restore.cjs#L187-L195](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs#L187-L195)):

```javascript
const invocationOwnership = {
  created: false,
  dbName: null,
  pid: process.pid,
  createdAt: null,
  verifiedCreatedByThisProcess: false
};
```

During Step 6 (and in emergency exception handlers):
```javascript
if (!invocationOwnership.created || !invocationOwnership.verifiedCreatedByThisProcess || invocationOwnership.dbName !== targetDbName) {
  console.warn(`[SAFETY BLOCK] Database ownership could not be verified for "${targetDbName}". Skipping automated drop to prevent accidental data loss.`);
} else {
  // Safe to drop only because this invocation created it
  await maintenancePrisma.$executeRawUnsafe(`DROP DATABASE "${targetDbName}"`);
}
```

Pre-existing databases can never be dropped by the cleanup routine.

---

## 3. End-to-End Execution Evidence

```
> mf-tracker-backend@1.0.0 db:restore:verify
> node scripts/verify-db-restore.cjs

======================================================================
   HARDENED DATABASE RECOVERY VERIFICATION CLI (V2.1 - PROMPT 8D)     
======================================================================

[1/6] Evaluating Target Database Safety Guards...
  ✓ PASS: [Safety Guard] Target "mf_tracker_recovery_1795087236501_23624_938dee" validated safe (Unique Invocation Target (Concurrency-Safe)). Production & active test protected.

[2/6] Verifying Backup File Existence and Integrity BEFORE Creation...
  ✓ PASS: [File Existence] Found backup file (12.53 MB)
       Computed SHA-256: e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee
  ✓ PASS: [SHA-256 Checksum] Checksum matches expected authority hash
  ✓ PASS: [Manifest Validation] Verified companion manifest: batch1_pre_import_backup_20261118_095500.json

[3/6] Verifying Pre-existence and Provisioning Fresh Database...
  ✓ PASS: [Pre-existence Guard] Confirmed database "mf_tracker_recovery_1795087236501_23624_938dee" does not pre-exist. Zero overwrite hazard.
  ✓ PASS: [Database Provisioning] Created fresh disposable database: "mf_tracker_recovery_1795087236501_23624_938dee" (Ownership verified by PID 23624)

[4/6] Restoring Data to Disposable Database...
  ✓ PASS: [SQL Restore Execution] Restored batch1_pre_import_backup_20261118_095500.sql in 4545ms via psql

[5/6] Executing Post-Restore Forensic Verification...
  ✓ PASS: [Table Existence] All essential tables exist: [mutual_funds, fund_holdings, securities, batch_sync_logs, amcs]
       Restored Counts: Funds=14430, Holdings=105294, Securities=3676, SyncLogs=2230
  ✓ PASS: [Row Counts] Confirmed non-empty tables: 14430 funds, 105294 holdings, 3676 securities
  ✓ PASS: [Manifest Count Match] Counts exactly match official baseline manifest metrics
  ✓ PASS: [Referential Integrity] 0 orphan holdings found. Referential integrity strictly preserved.
  ✓ PASS: [Security Integrity] 0 invalid security links found.
  ✓ PASS: [Duplicate Prevention] 0 duplicate (mutual_fund_id, security_id, portfolio_month) tuples
  ✓ PASS: [Verified Schemes Check] Found 1797 portfolio-verified schemes in restored dataset

[6/6] Executing Verified Ownership Cleanup...
  ✓ PASS: [Resource Cleanup] Dropped invocation-verified disposable database "mf_tracker_recovery_1795087236501_23624_938dee". Zero residue.

======================================================================
RECOVERY VERIFICATION RESULT: ALL CHECKS PASSED (100% OK)
======================================================================
```

Exit Code: `0` (Success). Complete disaster recovery validation succeeded without touching production or active test environments.
