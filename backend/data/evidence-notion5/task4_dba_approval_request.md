# Task 4 — DBA Approval Request & Production Migration Handoff

**Date:** `2026-12-20`  
**Branch:** `backup-before-prisma-fix`  
**Status:** **`NO — AWAITING AUTHORIZED DBA APPROVAL & CREDENTIALS`**  
**Production `mf_tracker` Writes:** **`0`**

## Requested Authorization
1. Valid PostgreSQL owner credentials for role `postgres` on `localhost:5435` (current `ISOLATED_OWNER_DATABASE_URL` fails authentication; no `pgpass.conf` exists).
2. Explicit sign-off to deploy Prisma migration `20261206120000_reconcile_audit_fk_status_not_null_and_grants` to `mf_tracker`.

## Already Verified (Do Not Repeat)
- Applied and verified in `mf_tracker_task4_isolated` (`ON UPDATE CASCADE ON DELETE SET NULL`, `NOT NULL` columns, `TIMESTAMP(3)`, `REVOKE INSERT FROM PUBLIC`).
- Migration SQL safety check passed (`3/3 PASS` in `test_task4_migration_safety_guard.mjs`): zero `DROP TABLE`, `TRUNCATE`, or `DELETE FROM`.
- Backup verified on disk: `D:\MFTracker_Backups\mf_tracker_PG18_2026-12-03.backup` (`1,674,479` bytes, `SHA-256: 783fa67cdc523b84de1e24ae2f5c0dcf17860777eabc13b9e772a65bb45b60d1`, `pg_restore --list` `97` TOC entries).

## Execution Command (DBA Only)
```powershell
.\backend\data\evidence-notion5\batch2_dba_execution.ps1 -ApplyProdMigration -ConfirmProdMigration
```
