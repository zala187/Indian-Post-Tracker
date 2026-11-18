const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const holdingsMonths = await prisma.fundHolding.groupBy({
    by: ['portfolioMonth'],
    _count: { id: true },
  });
  console.log('Holdings by month:', holdingsMonths);

  const logMonths = await prisma.batchSyncLog.groupBy({
    by: ['portfolioMonth', 'status'],
    _count: { id: true },
  });
  console.log('Sync logs by month/status:', logMonths);

  const verifiedCount = await prisma.mutualFund.count({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
  });
  console.log('Verified funds count:', verifiedCount);

  const totalFunds = await prisma.mutualFund.count();
  console.log('Total funds count:', totalFunds);

  const totalSecurities = await prisma.security.count();
  console.log('Total securities count:', totalSecurities);

  const totalHoldings = await prisma.fundHolding.count();
  console.log('Total fund holdings count:', totalHoldings);

  await prisma.$disconnect();
}

check().catch(console.error);
