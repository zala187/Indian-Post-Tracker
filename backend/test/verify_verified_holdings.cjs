const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const verifiedCount = await prisma.mutualFund.count({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });

  const holdingsCount = await prisma.fundHolding.count();

  console.log(`Verified schemes count in DB: ${verifiedCount}`);
  console.log(`Fund holdings count in DB: ${holdingsCount}`);

  // Also verify breakdown by AMC of verified schemes and holdings
  const amcHoldings = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          _count: {
            select: { holdings: true }
          }
        }
      }
    }
  });

  let totalHoldingsFromAmcs = 0;
  console.log('\nVerified schemes and holdings breakdown per AMC:');
  amcHoldings.filter(a => a.mutualFunds.length > 0).forEach(a => {
    const amcHoldingsSum = a.mutualFunds.reduce((acc, f) => acc + f._count.holdings, 0);
    totalHoldingsFromAmcs += amcHoldingsSum;
    console.log(`- [${a.code}] ${a.name}: ${a.mutualFunds.length} verified funds, ${amcHoldingsSum} holdings`);
  });

  console.log(`\nTotal verified holdings summed from schemes: ${totalHoldingsFromAmcs}`);
  console.log(`Matches holdingsCount (${holdingsCount})? ${totalHoldingsFromAmcs === holdingsCount}`);

  await prisma.$disconnect();
}
run().catch(console.error);
