const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const amcCount = await prisma.amc.count();
  const fundCount = await prisma.mutualFund.count();
  const holdingCount = await prisma.fundHolding.count();
  const securityCount = await prisma.security.count();
  const syncLogCount = await prisma.batchSyncLog.count();

  console.log('DATABASE BASELINE (mf_tracker_v2):');
  console.log('AMCs:', amcCount);
  console.log('Mutual Funds:', fundCount);
  console.log('Holdings:', holdingCount);
  console.log('Securities:', securityCount);
  console.log('Sync Logs:', syncLogCount);

  // Check verified vs unverified AMCs
  const verifiedFunds = await prisma.mutualFund.count({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });
  console.log('Portfolio Verified Funds:', verifiedFunds);
}

main()
  .catch(err => {
    console.error('Connection error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
