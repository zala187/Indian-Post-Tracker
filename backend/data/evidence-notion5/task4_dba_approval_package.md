# Task 4 — Complete DBA Approval Package & Execution Checklist

**Date:** `2026-12-20`  
**Target Database:** `mf_tracker` (`localhost:5435`, role `postgres`)  
**Migration Name:** `20261206120000_reconcile_audit_fk_status_not_null_and_grants`  
**Migration SQL SHA-256:** `5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e`  
**Current Status:** Technical Readiness **`YES`** | External DBA Approval **`NO`**

---

## 1. Ready-to-Send Approval Email

**Subject:** Approval Request: Deploy Prisma Migration `20261206120000` to `mf_tracker` (`localhost:5435`)

> Please review and approve deploying the already-isolated-verified migration `20261206120000_reconcile_audit_fk_status_not_null_and_grants` (SHA-256: `5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e`) to production database `mf_tracker`.
>
> - **Scope:** Sets `NOT NULL` on `mutual_funds.amfi_status` & `portfolio_status`, sets `metadata_audit_logs.timestamp` to `TIMESTAMP(3)`, reconciles FK `metadata_audit_logs_mutual_fund_id_fkey` to `ON DELETE SET NULL ON UPDATE CASCADE`, and revokes `INSERT` on `metadata_audit_logs` from `PUBLIC`.
> - **Zero destructive DDL:** No `DROP TABLE`, `TRUNCATE`, or `DELETE FROM`.
> - **Backup verified:** `D:\MFTracker_Backups\mf_tracker_PG18_2026-12-03.backup` (`1,674,479` bytes, `SHA-256: 783fa67cdc523b84de1e24ae2f5c0dcf17860777eabc13b9e772a65bb45b60d1`).
> - **Required:** Valid `postgres` owner credentials, approval ticket reference (`-ApprovalRef`), and your official DBA identifier (`-ApprovedByDba`).

---

## 2. Preflight SQL (Run Read-Only Before Execution)
```sql
SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at;
SELECT column_name, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'mutual_funds'
  AND column_name IN ('amfi_status', 'portfolio_status');
SELECT COUNT(*) AS null_amfi FROM mutual_funds WHERE amfi_status IS NULL;
SELECT COUNT(*) AS null_portfolio FROM mutual_funds WHERE portfolio_status IS NULL;
```

## 3. Execution Command (Authorized DBA Only)
```powershell
.\backend\data\evidence-notion5\batch2_dba_execution.ps1 `
  -ApplyProdMigration -ConfirmProdMigration `
  -ApprovalRef "<TICKET_OR_APPROVAL_ID>" `
  -ApprovedByDba "<OFFICIAL_DBA_NAME_OR_ID>"
```

## 4. Expected Before / After Values & Post-Migration Verification SQL
- `_prisma_migrations`: `4` → **`5`** applied migrations.
- `mutual_funds.amfi_status` & `portfolio_status`: `is_nullable = YES` → **`NO`**.
- `metadata_audit_logs_mutual_fund_id_fkey`: `ON DELETE SET NULL ON UPDATE CASCADE`.
- `metadata_audit_logs` `PUBLIC` `INSERT` privilege: revoked.

```sql
SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at;
SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'metadata_audit_logs_mutual_fund_id_fkey';
SELECT grantee, privilege_type FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'metadata_audit_logs' ORDER BY grantee, privilege_type;
```

## 5. Rollback Procedure
Forward-only migration. If rollback is required, restore the pre-migration backup using:
```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe" -h localhost -p 5435 -U postgres --clean --if-exists -d mf_tracker "D:\MFTracker_Backups\mf_tracker_pre_mig_<TIMESTAMP>.backup"
```

---

## 6. DBA Execution Checklist (Blank)
| Field | Value |
|---|---|
| DBA Full Name & Official Identity | `__________________________` |
| Approval Ticket / Reference | `__________________________` |
| Approval Date (IST) | `__________________________` |
| Fresh Pre-Migration Backup Verified (SHA-256) | `[ ] YES   [ ] NO` |
| Execution Result (`exit 0`) | `[ ] PASS  [ ] FAIL  [ ] ABORTED` |
