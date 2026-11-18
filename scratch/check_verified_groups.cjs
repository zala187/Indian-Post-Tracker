const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const verifiedGroups = await prisma.mutualFund.groupBy({
    by: ['amcId', 'schemeName'],
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    _max: { aumCrores: true },
  });
  console.log('Total verified groups:', verifiedGroups.length);

  // Check how many verified schemes exist
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, amcId: true, schemeName: true, aumCrores: true }
  });
  console.log('Total verified funds:', verifiedFunds.length);

  let nullAumCount = 0;
  for (const f of verifiedFunds) {
    if (f.aumCrores === null) nullAumCount++;
  }
  console.log('Verified funds with aumCrores === null:', nullAumCount);
}

run().catch(console.error).finally(() => prisma.$disconnect());
