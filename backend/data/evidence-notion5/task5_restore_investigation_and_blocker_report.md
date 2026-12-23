# Task 5 — PostgreSQL Backup Restore Root-Cause & Blocker Report

- **Status:** **IN PROGRESS (BLOCKED on `postgres` / `CREATEDB` authorization)**
- **Backup File:** `D:\MFTracker_Backups\mf_tracker_PG18_2026-12-03.backup`
- **Size:** `1,674,479` bytes
- **SHA-256:** `783fa67cdc523b84de1e24ae2f5c0dcf17860777eabc13b9e772a65bb45b60d1`
- **PostgreSQL Binaries Located:** `C:\Program Files\PostgreSQL\18\bin\pg_restore.exe` (server `localhost:5435`, PG 18.6)
- **Protected Databases Touched:** **NONE (`0` modifications)** (`mf_tracker`, `mf_tracker_restore_test_20261203`, `mf_tracker_disposable_restore_20261220`, `mf_tracker_restore_proof_20261220`, `mf_tracker_restore_final_20261220` all untouched)

## 1. Root Cause of `ERROR: type "AssetType" already exists`
1. `pg_restore --list "D:\MFTracker_Backups\mf_tracker_PG18_2026-12-03.backup"` confirms the archive contains **only one** `AssetType` definition (`870; 1247 24951 TYPE public AssetType postgres`).
2. `template1` is clean (`hasAssetType: false`, `tableCount: 0`).
3. Inspection of `mf_tracker_disposable_restore_20261220`, `mf_tracker_restore_proof_20261220`, and `mf_tracker_restore_final_20261220` shows all three **already contain `AssetType` and all 7 tables** (`_prisma_migrations`, `amcs`, `batch_sync_logs`, `fund_holdings`, `metadata_audit_logs`, `mutual_funds`, `securities`). Thus `ERROR: type "AssetType" already exists` occurred because `pg_restore` was executed against a database that already had a prior restore/schema instead of a brand-new empty database.

## 2. Authorization Blocker
- Only `postgres` has `rolcreatedb: true` on `localhost:5435`.
- `mf_isolated_dev` (`ISOLATED_DATABASE_URL`) has `rolcreatedb: false, rolsuper: false`.
- `ISOLATED_OWNER_DATABASE_URL` (`postgres`) fails authentication on `localhost:5435`, and `%APPDATA%\postgresql\pgpass.conf` does not exist.

## 3. Exact DBA Commands to Complete Fresh Restore (Exit Code 0)
Run as an authorized `postgres` administrator in PowerShell:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -h localhost -p 5435 -U postgres -T template0 mf_tracker_restore_fresh_20261220
& "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe" -h localhost -p 5435 -U postgres -d mf_tracker_restore_fresh_20261220 --no-owner --exit-on-error "D:\MFTracker_Backups\mf_tracker_PG18_2026-12-03.backup"
$LASTEXITCODE
```

Then either run validation with `-U postgres` or configure `ISOLATED_OWNER_DATABASE_URL` in untracked `backend/.env` so I can execute the full Phase 5 validation suite against `mf_tracker_restore_fresh_20261220`.
