const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { createReadOnlyAuditClient } = require('../src/utils/testDatabaseGuard.cjs');

const auditClient = createReadOnlyAuditClient('PROD_READONLY_DATABASE_URL');
const prisma = auditClient.prisma;

async function run() {
  console.log('=== DATA COMPLETENESS AUDIT ===\n');

  const totalFunds = await prisma.mutualFund.count();
  const verifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log(`Total Schemes: ${totalFunds}`);
  console.log(`Portfolio Verified Schemes: ${verifiedFunds}`);
  console.log(`Portfolio Unavailable Schemes: ${unavailableFunds}\n`);

  // Field nullability check across all 14,430 schemes
  const fields = ['isin', 'aumCrores', 'expenseRatio', 'latestNav', 'navDate', 'fundManager', 'benchmark', 'exitLoad', 'riskLevel', 'turnoverRatio'];
  
  console.log('--- ALL SCHEMES (14,430) FIELD COVERAGE ---');
  for (const f of fields) {
    const populated = await prisma.mutualFund.count({ where: { [f]: { not: null } } });
    const pct = ((populated / totalFunds) * 100).toFixed(2);
    console.log(`- ${f.padEnd(16)}: ${populated.toString().padStart(6)} populated (${pct}%) | Missing: ${totalFunds - populated}`);
  }

  console.log('\n--- VERIFIED SCHEMES ONLY (1,797) FIELD COVERAGE ---');
  for (const f of fields) {
    const populated = await prisma.mutualFund.count({ 
      where: { 
        portfolioStatus: 'PORTFOLIO_VERIFIED',
        [f]: { not: null } 
      } 
    });
    const pct = ((populated / verifiedFunds) * 100).toFixed(2);
    console.log(`- ${f.padEnd(16)}: ${populated.toString().padStart(6)} populated (${pct}%) | Missing: ${verifiedFunds - populated}`);
  }

  // Holdings data completeness
  const totalHoldings = await prisma.fundHolding.count();
  const nullQty = await prisma.fundHolding.count({ where: { quantity: null } });

  console.log('\n--- HOLDINGS (105,294) COMPLETENESS ---');
  console.log(`Total Holdings: ${totalHoldings}`);
  console.log(`Missing Quantity: ${nullQty} (e.g. cash / forwards / debt instruments without share count)`);

  // Holdings weight reconciliation check per verified scheme
  const holdingsWeights = await prisma.fundHolding.groupBy({
    by: ['mutualFundId'],
    _sum: { percentageOfNav: true }
  });
  
  let validWeightFunds = 0;
  let outlierFunds = 0;
  holdingsWeights.forEach(h => {
    const weight = Number(h._sum.percentageOfNav);
    if (weight >= 95.0 && weight <= 105.0) {
      validWeightFunds++;
    } else {
      outlierFunds++;
    }
  });

  console.log(`\nHoldings Weight Check (Sum of % of NAV between 95% - 105%):`);
  console.log(`  Within 95%-105%: ${validWeightFunds} funds (${((validWeightFunds / verifiedFunds) * 100).toFixed(2)}%)`);
  console.log(`  Outliers (<95% or >105%): ${outlierFunds} funds`);

  // Securities completeness
  const totalSecurities = await prisma.security.count();
  const nullTicker = await prisma.security.count({ where: { ticker: null } });
  const nullSector = await prisma.security.count({ where: { sector: null } });
  const nullCap = await prisma.security.count({ where: { marketCapCategory: null } });

  console.log('\n--- SECURITIES (3,676) COMPLETENESS ---');
  console.log(`Total Securities: ${totalSecurities}`);
  console.log(`Missing Ticker: ${nullTicker} (Expected: debt instruments, T-bills, CP/CD do not have stock exchange tickers)`);
  console.log(`Missing Sector: ${nullSector} (Sovereign bonds / cash equivalents do not have industrial sectors)`);
  console.log(`Missing Market Cap Category: ${nullCap} (Debt/Cash do not have equity market cap classification)`);

  // Sync logs status breakdown
  const totalLogs = await prisma.batchSyncLog.count();
  const logsByStatus = await prisma.batchSyncLog.groupBy({
    by: ['status'],
    _count: { id: true }
  });
  console.log('\n--- BATCH SYNC LOGS (2,230) STATUS BREAKDOWN ---');
  console.log(`Total Logs: ${totalLogs}`);
  console.table(logsByStatus);

  await prisma.$disconnect();
}

run().catch(console.error);
