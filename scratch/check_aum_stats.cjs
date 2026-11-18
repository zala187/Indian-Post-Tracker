const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const countWithAum = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const totalFunds = await prisma.mutualFund.count();
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const verifiedWithoutAum = await prisma.mutualFund.count({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED', aumCrores: null }
  });

  console.log({ totalFunds, countWithAum, verifiedCount, verifiedWithoutAum });
}

run().catch(console.error).finally(() => prisma.$disconnect());
