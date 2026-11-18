const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const [totalSchemes, verifiedFunds, totalHoldings, totalSecurities, batchLogsCount] = await Promise.all([
    prisma.mutualFund.count(),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.fundHolding.count(),
    prisma.security.count(),
    prisma.batchSyncLog.count()
  ]);

  // Check the 3 newly imported funds
  const retriedFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['154706', '152771', '148474'] } },
    include: { holdings: true }
  });

  console.log('--- FINAL DATABASE STATE ---');
  console.log('Total Master Schemes:', totalSchemes);
  console.log('Verified Schemes:', verifiedFunds);
  console.log('Total Authentic Holdings:', totalHoldings);
  console.log('Total Master Securities:', totalSecurities);
  console.log('Total Batch Sync Logs:', batchLogsCount);
  console.log('\n--- RETRIED FUNDS STATUS ---');
  for (const f of retriedFunds) {
    console.log(`Scheme ${f.schemeCode} (${f.schemeName}): Status=${f.portfolioStatus}, AUM=₹${f.aumCrores} Cr, Holdings=${f.holdings.length}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
