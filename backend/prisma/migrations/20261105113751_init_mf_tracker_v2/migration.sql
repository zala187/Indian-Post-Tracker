-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('EQUITY', 'DEBT', 'CASH_EQUIVALENT', 'MUTUAL_FUND_UNIT');

-- CreateTable
CREATE TABLE "amcs" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "website_url" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "amcs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mutual_funds" (
    "id" SERIAL NOT NULL,
    "amc_id" INTEGER NOT NULL,
    "scheme_code" VARCHAR(20) NOT NULL,
    "isin" VARCHAR(20),
    "scheme_name" VARCHAR(500) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "plan_type" VARCHAR(50) NOT NULL DEFAULT 'Direct',
    "option_type" VARCHAR(50) NOT NULL DEFAULT 'Growth',
    "aum_crores" DECIMAL(14,2),
    "expense_ratio" DECIMAL(5,2),
    "latest_nav" DECIMAL(12,4),
    "nav_date" DATE,
    "fund_manager" VARCHAR(255),
    "benchmark" VARCHAR(255),
    "exit_load" TEXT,
    "risk_level" VARCHAR(50),
    "turnover_ratio" DECIMAL(6,2),
    "is_fof" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mutual_funds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "securities" (
    "id" SERIAL NOT NULL,
    "isin" VARCHAR(50) NOT NULL,
    "name" VARCHAR(500) NOT NULL,
    "ticker" VARCHAR(50),
    "asset_type" "AssetType" NOT NULL,
    "sector" VARCHAR(150),
    "market_cap_category" VARCHAR(50),
    "credit_rating" VARCHAR(50),
    "issuer" VARCHAR(255),
    "coupon_rate" DECIMAL(5,2),
    "maturity_date" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "securities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fund_holdings" (
    "id" SERIAL NOT NULL,
    "mutual_fund_id" INTEGER NOT NULL,
    "security_id" INTEGER NOT NULL,
    "portfolio_month" DATE NOT NULL,
    "quantity" DECIMAL(18,4),
    "market_value_in_inr" DECIMAL(18,2) NOT NULL,
    "percentage_of_nav" DECIMAL(6,3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fund_holdings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "batch_sync_logs" (
    "id" SERIAL NOT NULL,
    "mutual_fund_id" INTEGER,
    "portfolio_month" DATE,
    "sync_type" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "records_processed" INTEGER NOT NULL DEFAULT 0,
    "source" VARCHAR(255),
    "error_message" TEXT,
    "execution_time_ms" INTEGER,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "batch_sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "amcs_code_key" ON "amcs"("code");

-- CreateIndex
CREATE UNIQUE INDEX "mutual_funds_scheme_code_key" ON "mutual_funds"("scheme_code");

-- CreateIndex
CREATE INDEX "mutual_funds_amc_id_idx" ON "mutual_funds"("amc_id");

-- CreateIndex
CREATE INDEX "mutual_funds_category_idx" ON "mutual_funds"("category");

-- CreateIndex
CREATE INDEX "mutual_funds_scheme_code_idx" ON "mutual_funds"("scheme_code");

-- CreateIndex
CREATE UNIQUE INDEX "securities_isin_key" ON "securities"("isin");

-- CreateIndex
CREATE INDEX "securities_isin_idx" ON "securities"("isin");

-- CreateIndex
CREATE INDEX "securities_asset_type_idx" ON "securities"("asset_type");

-- CreateIndex
CREATE INDEX "securities_sector_idx" ON "securities"("sector");

-- CreateIndex
CREATE INDEX "fund_holdings_mutual_fund_id_portfolio_month_idx" ON "fund_holdings"("mutual_fund_id", "portfolio_month");

-- CreateIndex
CREATE INDEX "fund_holdings_security_id_portfolio_month_idx" ON "fund_holdings"("security_id", "portfolio_month");

-- CreateIndex
CREATE INDEX "fund_holdings_portfolio_month_idx" ON "fund_holdings"("portfolio_month");

-- CreateIndex
CREATE UNIQUE INDEX "fund_holdings_mutual_fund_id_security_id_portfolio_month_key" ON "fund_holdings"("mutual_fund_id", "security_id", "portfolio_month");

-- CreateIndex
CREATE INDEX "batch_sync_logs_mutual_fund_id_idx" ON "batch_sync_logs"("mutual_fund_id");

-- CreateIndex
CREATE INDEX "batch_sync_logs_status_idx" ON "batch_sync_logs"("status");

-- CreateIndex
CREATE INDEX "batch_sync_logs_started_at_idx" ON "batch_sync_logs"("started_at");

-- AddForeignKey
ALTER TABLE "mutual_funds" ADD CONSTRAINT "mutual_funds_amc_id_fkey" FOREIGN KEY ("amc_id") REFERENCES "amcs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fund_holdings" ADD CONSTRAINT "fund_holdings_mutual_fund_id_fkey" FOREIGN KEY ("mutual_fund_id") REFERENCES "mutual_funds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fund_holdings" ADD CONSTRAINT "fund_holdings_security_id_fkey" FOREIGN KEY ("security_id") REFERENCES "securities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "batch_sync_logs" ADD CONSTRAINT "batch_sync_logs_mutual_fund_id_fkey" FOREIGN KEY ("mutual_fund_id") REFERENCES "mutual_funds"("id") ON DELETE SET NULL ON UPDATE CASCADE;
