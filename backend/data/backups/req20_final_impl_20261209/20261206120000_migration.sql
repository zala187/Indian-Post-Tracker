-- Forward-only corrective migration: 20261206120000_reconcile_audit_fk_status_not_null_and_grants
-- Purpose:
--   1. Reconcile metadata_audit_logs_mutual_fund_id_fkey to match schema.prisma (ON DELETE SET NULL ON UPDATE CASCADE)
--   2. Reconcile mutual_funds.amfi_status and mutual_funds.portfolio_status to NOT NULL as declared in schema.prisma
--   3. Reconcile metadata_audit_logs.timestamp precision to TIMESTAMP(3)
--   4. Revoke inherited INSERT privilege on metadata_audit_logs from PUBLIC (least-privilege boundary)
-- Safety:
--   - Does NOT modify or delete any historical _prisma_migrations rows or checksums.
--   - Does NOT drop or rename fund_holdings_unique_snapshot.
--   - Must be executed by table owner (postgres) on isolated DB first, then Production only with explicit authorization.

-- 1. Backfill any NULL status values safely before setting NOT NULL
UPDATE "mutual_funds"
SET "amfi_status" = 'AMFI_MASTER_VERIFIED'
WHERE "amfi_status" IS NULL;

UPDATE "mutual_funds"
SET "portfolio_status" = 'PORTFOLIO_UNAVAILABLE'
WHERE "portfolio_status" IS NULL;

-- 2. Enforce NOT NULL constraints on status columns (matches schema.prisma & 20261129190000)
ALTER TABLE "mutual_funds"
  ALTER COLUMN "amfi_status" SET NOT NULL,
  ALTER COLUMN "portfolio_status" SET NOT NULL;

-- 3. Reconcile metadata_audit_logs.timestamp precision to TIMESTAMP(3)
ALTER TABLE "metadata_audit_logs"
  ALTER COLUMN "timestamp" SET DATA TYPE TIMESTAMP(3);

-- 4. Reconcile FK update rule on metadata_audit_logs_mutual_fund_id_fkey to ON UPDATE CASCADE
ALTER TABLE "metadata_audit_logs"
  DROP CONSTRAINT IF EXISTS "metadata_audit_logs_mutual_fund_id_fkey";

ALTER TABLE "metadata_audit_logs"
  ADD CONSTRAINT "metadata_audit_logs_mutual_fund_id_fkey"
  FOREIGN KEY ("mutual_fund_id") REFERENCES "mutual_funds"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 5. Revoke inherited PUBLIC INSERT on metadata_audit_logs while preserving explicit app roles
REVOKE INSERT ON "metadata_audit_logs" FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mf_isolated_dev') THEN
    GRANT SELECT, INSERT ON "metadata_audit_logs" TO mf_isolated_dev;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mf_app_user') THEN
    GRANT SELECT, INSERT ON "metadata_audit_logs" TO mf_app_user;
  END IF;
END $$;
