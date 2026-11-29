const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

// Fail-closed guard: Enforce isolated database only
const targetUrl = process.env.ISOLATED_DATABASE_URL;
if (!targetUrl) {
  throw new Error('[FATAL] ISOLATED_DATABASE_URL is not set.');
}
assertTestDatabase(targetUrl, 'correct_historical_dates_isolated_db.cjs');

const prisma = new PrismaClient({
  datasources: { db: { url: targetUrl } }
});

async function main() {
  console.log('=== EXECUTING HISTORICAL PORTFOLIO-DATE CORRECTION ON ISOLATED DB ===\n');

  // 1. Tata Mutual Fund: 217 schemes
  console.log('Step 1: Correcting Tata Mutual Fund historical holdings (2024-09-30)...');
  const tataAmc = await prisma.amc.findUnique({ where: { code: 'tata-mf' } });
  if (!tataAmc) throw new Error('tata-mf AMC not found');

  const tataHoldingsBefore = await prisma.$queryRaw`
    SELECT fh.portfolio_month, count(distinct fh.mutual_fund_id)::int as funds, count(fh.id)::int as holdings
    FROM fund_holdings fh
    JOIN mutual_funds mf ON fh.mutual_fund_id = mf.id
    WHERE mf.amc_id = ${tataAmc.id}
    GROUP BY fh.portfolio_month;
  `;
  console.log('Tata holdings before:', tataHoldingsBefore);

  // Update Tata 2026-09-30 holdings to authentic 2024-09-30 date
  const tataUpdateResult = await prisma.$executeRaw`
    UPDATE fund_holdings fh
    SET portfolio_month = '2024-09-30'::date
    FROM mutual_funds mf
    WHERE fh.mutual_fund_id = mf.id
      AND mf.amc_id = ${tataAmc.id}
      AND fh.portfolio_month = '2026-09-30'::date;
  `;
  console.log(`Updated ${tataUpdateResult} Tata holding rows from 2026-09-30 to 2024-09-30.`);

  // Update Tata funds portfolioStatus to HISTORICAL_DISCLOSURE_ONLY
  const tataFundsUpdate = await prisma.$executeRaw`
    UPDATE mutual_funds
    SET portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY'
    WHERE amc_id = ${tataAmc.id}
      AND portfolio_status = 'PORTFOLIO_VERIFIED'
      AND NOT EXISTS (
        SELECT 1 FROM fund_holdings fh
        WHERE fh.mutual_fund_id = mutual_funds.id
          AND fh.portfolio_month >= '2026-01-01'::date
      );
  `;
  console.log(`Updated ${tataFundsUpdate} Tata funds portfolio_status to HISTORICAL_DISCLOSURE_ONLY.`);

  // 2. SBI Mutual Fund: Separate 3 genuine 2026 funds from 274 historical 2024 funds
  console.log('\nStep 2: Correcting SBI Mutual Fund historical holdings (2024-09-30)...');
  const sbiAmc = await prisma.amc.findUnique({ where: { code: 'sbi-mf' } });
  if (!sbiAmc) throw new Error('sbi-mf AMC not found');

  // Identify genuine 2026 SBI fund IDs: 7 (Large Cap), 1654 (Focused), 1750 (Large & Midcap)
  const genuine2026SbiIds = [7, 1654, 1750];
  console.log(`Preserving genuine 2026 SBI fund IDs as CURRENT_PERIOD_VERIFIED: ${genuine2026SbiIds.join(', ')}`);

  // Update all other SBI holdings to authentic 2024-09-30 date
  const sbiHoldingsUpdate = await prisma.$executeRaw`
    UPDATE fund_holdings fh
    SET portfolio_month = '2024-09-30'::date
    FROM mutual_funds mf
    WHERE fh.mutual_fund_id = mf.id
      AND mf.amc_id = ${sbiAmc.id}
      AND mf.id NOT IN (7, 1654, 1750)
      AND fh.portfolio_month = '2026-09-30'::date;
  `;
  console.log(`Updated ${sbiHoldingsUpdate} SBI holding rows from 2026-09-30 to 2024-09-30.`);

  // Update all other SBI funds portfolioStatus to HISTORICAL_DISCLOSURE_ONLY
  const sbiFundsUpdate = await prisma.$executeRaw`
    UPDATE mutual_funds
    SET portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY'
    WHERE amc_id = ${sbiAmc.id}
      AND id NOT IN (7, 1654, 1750)
      AND portfolio_status = 'PORTFOLIO_VERIFIED';
  `;
  console.log(`Updated ${sbiFundsUpdate} SBI funds portfolio_status to HISTORICAL_DISCLOSURE_ONLY.`);

  // 3. ICICI Prudential: 1 scheme from 5_icici_baf_2024_10.xlsx (2024-10-31)
  console.log('\nStep 3: Classifying ICICI Prudential 2024 BAF as HISTORICAL_DISCLOSURE_ONLY...');
  const iciciAmc = await prisma.amc.findUnique({ where: { code: 'icici-prudential-mf' } });
  if (iciciAmc) {
    const iciciUpdate = await prisma.$executeRaw`
      UPDATE mutual_funds
      SET portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY'
      WHERE amc_id = ${iciciAmc.id}
        AND portfolio_status = 'PORTFOLIO_VERIFIED'
        AND EXISTS (
          SELECT 1 FROM fund_holdings fh
          WHERE fh.mutual_fund_id = mutual_funds.id
            AND fh.portfolio_month < '2026-01-01'::date
        )
        AND NOT EXISTS (
          SELECT 1 FROM fund_holdings fh
          WHERE fh.mutual_fund_id = mutual_funds.id
            AND fh.portfolio_month >= '2026-01-01'::date
        );
    `;
    console.log(`Updated ${iciciUpdate} ICICI funds to HISTORICAL_DISCLOSURE_ONLY.`);
  }

  // 4. Verification of Isolated DB Status
  console.log('\n=== POST-CORRECTION ISOLATED DATABASE METRICS ===');
  const currentVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const historicalOnly = await prisma.mutualFund.count({ where: { portfolioStatus: 'HISTORICAL_DISCLOSURE_ONLY' } });
  const unavailable = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalFunds = await prisma.mutualFund.count();

  console.log(`Current 2026 Verified Schemes: ${currentVerified}`);
  console.log(`Historical Baseline Schemes:   ${historicalOnly}`);
  console.log(`Portfolio Unavailable:         ${unavailable}`);
  console.log(`Total Funds in Database:       ${totalFunds}`);

  const holdingMonthsAfter = await prisma.fundHolding.groupBy({
    by: ['portfolioMonth'],
    _count: { id: true },
    orderBy: { portfolioMonth: 'asc' }
  });
  console.log('\nHolding rows by portfolio month:', holdingMonthsAfter);
}

main().catch(console.error).finally(() => prisma.$disconnect());
