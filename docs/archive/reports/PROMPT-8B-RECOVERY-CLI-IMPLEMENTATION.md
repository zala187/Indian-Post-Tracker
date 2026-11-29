# PROMPT 8B — Automated Database Recovery Verification CLI Report

**Project:** India Mutual Fund Portfolio Tracker V2  
**Implementation Date:** 2026-11-19  
**CLI Command:** `npm run db:restore:verify` (or `node backend/scripts/verify-db-restore.cjs`)  
**Target Architecture:** Disposable Verification Database (`mf_tracker_recovery_verify_disposable`)  
**Production Status:** Strictly READ-ONLY (`mf_tracker` — 0 writes)  

---

## 1. Objective & Purpose

PROMPT 8 and PROMPT 8A highlighted that historical database backup manifests documented:
```json
"restoreTested": false,
"restoreTestNote": "Dump verified offline (headers, trailer, row counts). Live restore test requires separate authorized test environment."
```
To achieve enterprise release readiness, PROMPT 8B tasked the creation of an automated, fail-closed CLI utility that verifies database disaster recovery end-to-end without risking production or contaminating active test databases.

---

## 2. CLI Architecture & Implementation

The CLI was implemented in `backend/scripts/verify-db-restore.cjs` and registered in `backend/package.json` under the script name `"db:restore:verify"`.

### 2.1 Core Capabilities

1. **Strict Target Safety Guards (`enforceRecoveryTargetSafety`)**:
   - Rejects production databases: `mf_tracker`, `mf_tracker_v2`, `production`, `prod`.
   - Rejects active test databases: `mf_tracker_task4_isolated`, `mf_tracker_test`, `mf_tracker_isolated`.
   - Requires explicit disposable tokens: Target database name must contain `recovery`, `verify`, or `disposable`.
   - Credential Redaction: All database connection strings are sanitized (`sanitizeDbUrl`) to strip usernames and passwords from stdout, logs, and error traces.

2. **Pre-Restore Artifact Integrity Verification**:
   - Checks file existence on disk.
   - Computes SHA-256 cryptographic hash of the backup file.
   - Compares hash against expected authority hash (e.g. `e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee`).
   - Validates companion JSON manifest metrics when present.

3. **Disposable Database Provisioning**:
   - Connects to PostgreSQL maintenance instance (`postgres`).
   - Safely cleans up any pre-existing disposable database: `DROP DATABASE IF EXISTS "<name>"`.
   - Creates a fresh, empty target database: `CREATE DATABASE "<name>"`.

4. **Automated Data Restoration**:
   - Uses native `psql` execution with environment password injection (`PGPASSWORD`) without exposing secrets on the CLI command line.
   - Successfully restores the 12.53 MB dump (`batch1_pre_import_backup_20261118_095500.sql`) in **3,118 milliseconds**.

5. **Post-Restore Forensic Verification**:
   - **Table Existence:** Asserts `mutual_funds`, `fund_holdings`, `securities`, `batch_sync_logs`, and `amcs` exist.
   - **Row Count Matching:** Validates row counts against the recorded snapshot:
     - Funds: `14,430`
     - Holdings: `105,294`
     - Securities: `3,676`
     - Sync Logs: `2,230`
   - **Referential Integrity:**
     - Orphaned holdings check (`fund_holdings.mutual_fund_id -> mutual_funds.id`): **0 orphans**.
     - Security link check (`fund_holdings.security_id -> securities.id`): **0 unlinked records**.
   - **Duplicate Tuples:**
     - Unique constraint audit (`mutual_fund_id, security_id, portfolio_month`): **0 duplicate tuples**.
   - **Scheme Status Audit:**
     - Confirms presence of **1,797** portfolio-verified schemes.

6. **Automated Resource Cleanup**:
   - Disconnects all active client pools from the disposable database.
   - Drops the disposable database: `DROP DATABASE "<name>"`.
   - Leaves zero leftover disk or database residue.
   - Supports `--keep` flag for forensic inspection when troubleshooting.

---

## 3. CLI Usage & Flags

```bash
# Standard automated verification run
npm run db:restore:verify

# Direct node invocation
node backend/scripts/verify-db-restore.cjs

# Advanced options
node backend/scripts/verify-db-restore.cjs \
  --target-db mf_tracker_recovery_verify_disposable \
  --backup backend/data/backups/batch1_pre_import_backup_20261118_095500.sql \
  --expected-hash e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee \
  --keep
```

---

## 4. Execution Evidence & Terminal Output

```
> mf-tracker-backend@1.0.0 db:restore:verify
> node scripts/verify-db-restore.cjs

======================================================================
   AUTOMATED DATABASE RECOVERY VERIFICATION CLI (V2 RELEASE)         
======================================================================

[1/6] Evaluating Target Database Safety Guards...
  ✓ PASS: [Safety Guard] Target "mf_tracker_recovery_verify_disposable" validated safe. Production & active test protected.

[2/6] Verifying Backup File Existence and Integrity...
  ✓ PASS: [File Existence] Found backup file (12.53 MB)
       Computed SHA-256: e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee
  ✓ PASS: [SHA-256 Checksum] Checksum matches expected authority hash
  ✓ PASS: [Manifest Validation] Verified companion manifest: batch1_pre_import_backup_20261118_095500.json

[3/6] Provisioning Clean Disposable Database...
  ✓ PASS: [Database Provisioning] Created fresh disposable database: "mf_tracker_recovery_verify_disposable"

[4/6] Restoring Data to Disposable Database...
  ✓ PASS: [SQL Restore Execution] Restored batch1_pre_import_backup_20261118_095500.sql in 3118ms via psql

[5/6] Executing Post-Restore Forensic Verification...
  ✓ PASS: [Table Existence] All essential tables exist: [mutual_funds, fund_holdings, securities, batch_sync_logs, amcs]
       Restored Counts: Funds=14430, Holdings=105294, Securities=3676, SyncLogs=2230
  ✓ PASS: [Row Counts] Confirmed non-empty tables: 14430 funds, 105294 holdings, 3676 securities
  ✓ PASS: [Manifest Count Match] Counts exactly match official baseline manifest metrics
  ✓ PASS: [Referential Integrity] 0 orphan holdings found. Referential integrity strictly preserved.
  ✓ PASS: [Security Integrity] 0 invalid security links found.
  ✓ PASS: [Duplicate Prevention] 0 duplicate (mutual_fund_id, security_id, portfolio_month) tuples
  ✓ PASS: [Verified Schemes Check] Found 1797 portfolio-verified schemes in restored dataset

[6/6] Cleaning up Disposable Database...
  ✓ PASS: [Resource Cleanup] Dropped disposable database "mf_tracker_recovery_verify_disposable". Zero residue.

======================================================================
RECOVERY VERIFICATION RESULT: ALL CHECKS PASSED (100% OK)
======================================================================
```

Exit Code: `0` (Success).
All operations were contained to the disposable database; production `mf_tracker` and test database `mf_tracker_task4_isolated` remained 100% untouched.
