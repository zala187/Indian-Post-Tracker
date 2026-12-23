# Task 4 — DBA Migration Execution & Rollback Package
# Migration: 20261206120000_reconcile_audit_fk_status_not_null_and_grants
param(
  [string]$TargetDb = "mf_tracker_task4_isolated",
  [string]$PgBinDir = "C:\Program Files\PostgreSQL\18\bin",
  [string]$MigrationSql = "backend/prisma/migrations/20261206120000_reconcile_audit_fk_status_not_null_and_grants/migration.sql"
)

$ErrorActionPreference = "Stop"
$psql = Join-Path $PgBinDir "psql.exe"

# 1. Preconditions
& $psql -h localhost -p 5435 -U postgres -d $TargetDb -v ON_ERROR_STOP=1 -c "SELECT COUNT(*) AS null_amfi FROM mutual_funds WHERE amfi_status IS NULL; SELECT COUNT(*) AS null_portfolio FROM mutual_funds WHERE portfolio_status IS NULL;"

# 2. Apply migration (inside single transaction)
& $psql -h localhost -p 5435 -U postgres -d $TargetDb -v ON_ERROR_STOP=1 --single-transaction -f $MigrationSql

# 3. Postconditions
& $psql -h localhost -p 5435 -U postgres -d $TargetDb -v ON_ERROR_STOP=1 -c "SELECT conname, confdeltype, convalidated FROM pg_constraint WHERE conname='metadata_audit_logs_mutual_fund_id_fkey'; SELECT column_name, is_nullable FROM information_schema.columns WHERE table_name='mutual_funds' AND column_name IN ('amfi_status','portfolio_status');"

# Rollback reference (if ever needed before production sign-off):
# ALTER TABLE mutual_funds ALTER COLUMN amfi_status DROP NOT NULL, ALTER COLUMN portfolio_status DROP NOT NULL;
# ALTER TABLE metadata_audit_logs DROP CONSTRAINT IF EXISTS metadata_audit_logs_mutual_fund_id_fkey, ADD CONSTRAINT metadata_audit_logs_mutual_fund_id_fkey FOREIGN KEY (mutual_fund_id) REFERENCES mutual_funds(id) ON DELETE SET NULL;
