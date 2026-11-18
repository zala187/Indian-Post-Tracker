const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function check() {
  try {
    const funds = await prisma.mutualFund.count();
    const holdings = await prisma.fundHolding.count();
    const sec = await prisma.security.count();
    const verified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    console.log('LIVE DATABASE BASELINES:');
    console.log('Mutual Funds:', funds);
    console.log('Holdings:', holdings);
    console.log('Securities:', sec);
    console.log('Portfolio Verified:', verified);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}
check();
