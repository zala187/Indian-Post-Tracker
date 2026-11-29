ALTER TABLE "mutual_funds"
ADD COLUMN "amfi_status" VARCHAR(50) NOT NULL DEFAULT 'AMFI_MASTER_VERIFIED';

ALTER TABLE "mutual_funds"
ADD COLUMN "portfolio_status" VARCHAR(50) NOT NULL DEFAULT 'PORTFOLIO_UNAVAILABLE';

CREATE INDEX "mutual_funds_amfi_status_idx"
ON "mutual_funds"("amfi_status");

CREATE INDEX "mutual_funds_portfolio_status_idx"
ON "mutual_funds"("portfolio_status");