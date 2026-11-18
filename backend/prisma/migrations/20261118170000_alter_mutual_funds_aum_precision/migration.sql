-- Migration: 20261118170000_alter_mutual_funds_aum_precision
-- Purpose: Forward-only migration reconciling mutual_funds.aum_crores precision from DECIMAL(14,2) to DECIMAL(18,4)
-- Rationale: Preserves exact 4-decimal AUM precision (e.g. ₹71,913.4636 Cr) as declared in schema.prisma (@db.Decimal(18, 4)) and statutory AMC disclosure workbooks.
-- Note: Forward-only migration. Historical migration 20261105113751 remains untouched.

ALTER TABLE "mutual_funds" ALTER COLUMN "aum_crores" TYPE DECIMAL(18,4);
