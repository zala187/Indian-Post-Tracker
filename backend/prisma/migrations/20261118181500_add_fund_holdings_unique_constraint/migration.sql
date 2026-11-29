-- AlterTable
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fund_holdings_unique_snapshot'
    ) THEN
        ALTER TABLE "fund_holdings" ADD CONSTRAINT "fund_holdings_unique_snapshot"
        UNIQUE USING INDEX "fund_holdings_mutual_fund_id_security_id_portfolio_month_key";
    END IF;
END $$;
