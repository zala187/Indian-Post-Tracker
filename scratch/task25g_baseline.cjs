const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.count();
  const holdings = await prisma.fundHolding.count();
  const securities = await prisma.security.count();
  const verifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'VERIFIED' } });
  const withBm = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  const withMgr = await prisma.mutualFund.count({ where: { fundManager: { not: null } } });
  const withExit = await prisma.mutualFund.count({ where: { exitLoad: { not: null } } });
  
  console.log('BASELINE AUDIT mf_tracker_v2:');
  console.log('Total Mutual Funds:', funds);
  console.log('Fund Holdings:', holdings);
  console.log('Securities:', securities);
  console.log('Portfolio Verified Schemes (VERIFIED):', verifiedFunds);
  console.log('Funds with Benchmark:', withBm);
  console.log('Funds with Fund Manager:', withMgr);
  console.log('Funds with Exit Load:', withExit);
  
  await prisma.$disconnect();
}
main().catch(err => {
  console.error(err);
  process.exit(1);
});
