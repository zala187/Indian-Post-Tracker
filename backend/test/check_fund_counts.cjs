const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const totalFunds = await prisma.mutualFund.count();
  const verifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unverifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: { not: 'PORTFOLIO_VERIFIED' } } });
  
  console.log(`Total Mutual Funds in DB: ${totalFunds}`);
  console.log(`Verified Funds: ${verifiedFunds}`);
  console.log(`Unverified Funds: ${unverifiedFunds}`);

  // Let's also check if any of the 15 verified AMCs have unverified funds!
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, portfolioStatus: true }
      }
    }
  });

  let fundsIn41Amcs = 0;
  let unverifiedFundsIn15Amcs = 0;

  for (const a of amcs) {
    const verified = a.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    const unverified = a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length;
    if (verified > 0) {
      unverifiedFundsIn15Amcs += unverified;
    } else {
      fundsIn41Amcs += a.mutualFunds.length;
    }
  }

  console.log(`Funds belonging to the 41 unverified AMCs: ${fundsIn41Amcs}`);
  console.log(`Unverified funds belonging to the 15 partially verified AMCs: ${unverifiedFundsIn15Amcs}`);
  console.log(`Sum: ${fundsIn41Amcs + unverifiedFundsIn15Amcs} (should match total unverified: ${unverifiedFunds})`);

  await prisma.$disconnect();
}
run().catch(console.error);
