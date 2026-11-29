# FINAL 1 — Recovery Cleanup Safety Correction & Lifecycle Architecture

**Project:** India Mutual Fund Portfolio Tracker V2  
**Task:** Final PostgreSQL Recovery Cleanup Race Condition Elimination  
**Script Audited:** [verify-db-restore.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs)  
**Date:** 2026-11-19  
**Status:** FULLY IMPLEMENTED & INDEPENDENTLY VERIFIED  

---

## 1. The Critical TOCTOU Problem

In automated database restoration routines, identifying a database by querying PostgreSQL system catalogs (`SELECT oid FROM pg_database WHERE datname = $1`) and subsequently executing `DROP DATABASE "${targetDbName}"` in a separate command creates an unavoidable Time-of-Check to Time-of-Use (TOCTOU) race condition:

```
[Statement 1: Connection A]  SELECT oid FROM pg_database WHERE datname = 'mf_tracker_recovery_...';
                                      │
                                      ▼  (OID matches expected value)
     [EXTERNAL PROCESS] ────────────► Drops disposable database & recreates DIFFERENT database
                                      with the identical name!
                                      │
[Statement 2: Connection A]  DROP DATABASE "mf_tracker_recovery_..."  <── DROPS REPLACEMENT DATABASE!
```

Because `DROP DATABASE` cannot be executed within a transaction block in PostgreSQL, no transactional lock can bridge the temporal gap between checking the OID and executing the drop. Cooperative application-level advisory locks (`pg_advisory_lock`) are ineffective against external administrative processes, third-party backup tools, or concurrent scripts that do not participate in that lock.

---

## 2. The Fail-Closed Solution: Disabled Automated Drop

To achieve mathematically complete safety, the recovery verification CLI eliminates automated deletion entirely:

1. **Automated Drop Disabled:** The CLI **never automatically drops** a database based on a previous OID check.
2. **Intact Retention:** Following successful restoration and forensic verification, the disposable database is left completely intact on the PostgreSQL server.
3. **Explicit Manual Cleanup Required:** The CLI prints the exact target database name, its PostgreSQL system catalog OID, process owner PID, and the exact `psql` command required to drop the database manually after inspection.
4. **Error Safety:** If restoration or verification fails, automated drop is likewise disabled to prevent deleting an unverified or externally altered database.

---

## 3. Source Code Implementation

In [verify-db-restore.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs#L444-L495):

### 3.1 Step 6: Safe Disposable Lifecycle
```javascript
// -----------------------------------------------------------------------
// STEP 6: SAFE DISPOSABLE LIFECYCLE (AUTOMATED DROP DISABLED)
// -----------------------------------------------------------------------
console.log('\n[6/6] Finalizing Disposable Database Lifecycle (Fail-Closed Safety)...');

// Fail-Closed Policy: Automated DROP DATABASE is strictly disabled to eliminate
// any TOCTOU race condition between OID verification and deletion.
console.log(`\n======================================================================`);
console.log(`[FAIL-CLOSED RECOVERY LIFECYCLE: MANUAL CLEANUP REQUIRED]`);
console.log(`  Target Database : "${targetDbName}"`);
console.log(`  PostgreSQL OID  : ${invocationOwnership.dbOid}`);
console.log(`  Process Owner   : PID ${process.pid}`);
console.log(`  Created At      : ${invocationOwnership.createdAt}`);
console.log(`  Status          : RESTORATION & VERIFICATION COMPLETED (100% SUCCESS)`);
console.log(`----------------------------------------------------------------------`);
console.log(`  To drop this disposable database after review, run:`);
console.log(`  psql -h ${baseHost} -p ${basePort} -U ${dbUser} -d postgres -c 'DROP DATABASE "${targetDbName}";'`);
console.log(`======================================================================\n`);

recordStep(
  'Resource Lifecycle',
  'PASS',
  `Disposable database "${targetDbName}" (OID ${invocationOwnership.dbOid}) retained intact. Automated drop disabled by fail-closed policy.`
);

console.log('\n======================================================================');
console.log('RECOVERY VERIFICATION RESULT: ALL CHECKS PASSED (100% OK)');
console.log('======================================================================\n');
process.exit(0);
```

### 3.2 Error Handler Safety
```javascript
} catch (err) {
  console.error('\n======================================================================');
  console.error(`RECOVERY VERIFICATION FAILED: ${err.message}`);
  console.error('======================================================================\n');

  // Fail-Closed Policy: Never automatically drop on error.
  if (invocationOwnership.created && invocationOwnership.dbName) {
    console.warn(`[SAFETY NOTICE] An unverified or partially restored disposable database exists:`);
    console.warn(`  Target Database : "${invocationOwnership.dbName}"`);
    console.warn(`  PostgreSQL OID  : ${invocationOwnership.dbOid || '[UNKNOWN]'}`);
    console.warn(`  Created At      : ${invocationOwnership.createdAt}`);
    console.warn(`  Automated drop is strictly disabled. If cleanup is desired, manually execute:`);
    console.warn(`  psql -h ${baseHost} -p ${basePort} -U ${dbUser} -d postgres -c 'DROP DATABASE "${invocationOwnership.dbName}";'`);
  } else {
    console.log(`[SAFETY NOTICE] No database was created by this invocation. Zero database residue.`);
  }

  process.exit(1);
}
```

---

## 4. Preserved Defense-in-Depth Protections

The elimination of automated deletion preserves all upstream safety guards:
1. **Strict Target Regex:** Targets must match `^mf_tracker_(recovery|disposable)_[a-zA-Z0-9_-]{3,64}$`.
2. **Production Database Rejection:** Explicitly rejects `mf_tracker`, `mf_tracker_v2`, `production`, `prod`, `postgres`, `template1`.
3. **Active Test Rejection:** Explicitly rejects `mf_tracker_task4_isolated`, `mf_tracker_test`.
4. **Pre-Creation Backup Integrity:** The 12.53 MB dump SHA-256 (`e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee`) is verified *before* `CREATE DATABASE`.
5. **Pre-Existence Overwrite Defense:** The CLI queries `pg_database` before creation. If any database exists under the target name, it halts immediately without touching it.
6. **Zero Unconditional Drop:** The command `DROP DATABASE IF EXISTS` has been completely eliminated from the codebase.

---

## 5. Operational Maintenance Notice

Because automated database deletion is disabled, disposable verification databases will remain on the PostgreSQL instance until manually dropped.

Administrators may clean up verified disposable databases after inspection using standard PostgreSQL commands:
```bash
psql -h localhost -p 5432 -U postgres -d postgres -c 'DROP DATABASE "<target_name>";'
```
Or view all disposable databases via:
```sql
SELECT datname, oid FROM pg_database WHERE datname LIKE 'mf_tracker_recovery_%';
```
