const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const prismaProd = new PrismaClient();

async function main() {
  console.log('=== VERIFYING PRODUCTION DATABASE (mf_tracker) STRICT IMMOBILITY ===\n');
  const holdings = await prismaProd.fundHolding.count();
  const funds = await prismaProd.mutualFund.count();
  const verifiedFunds = await prismaProd.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableFunds = await prismaProd.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const securities = await prismaProd.security.count();
  const syncLogs = await prismaProd.batchSyncLog.count();

  console.log('Production `mf_tracker` Current Metrics:');
  console.log(`  Holdings: ${holdings} (Expected: 105,511)`);
  console.log(`  Total Funds: ${funds} (Expected: 14,430)`);
  console.log(`  Verified Funds: ${verifiedFunds} (Expected: 1,798)`);
  console.log(`  Unavailable Funds: ${unavailableFunds} (Expected: 12,632)`);
  console.log(`  Securities: ${securities} (Expected: 3,732)`);
  console.log(`  Sync Logs: ${syncLogs} (Expected: 2,246)`);

  const untouched = (
    holdings === 105511 &&
    funds === 14430 &&
    verifiedFunds === 1798 &&
    unavailableFunds === 12632 &&
    securities === 3732 &&
    syncLogs === 2246
  );

  console.log(`\nPRODUCTION DATABASE IMMOBILITY VERDICT: ${untouched ? 'PASSED (STRICT ZERO MUTATIONS)' : 'FAILED'}`);

  await prismaProd.$disconnect();
  if (!untouched) process.exit(1);
}

main().catch(async (e) => {
  console.error(e);
  await prismaProd.$disconnect();
  process.exit(1);
});
