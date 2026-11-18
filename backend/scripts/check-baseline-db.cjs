const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDb() {
  const schemeCount = await prisma.mutualFund.count();
  const amcCount = await prisma.amc.count();
  const holdingsCount = await prisma.fundHolding.count();
  const secCount = await prisma.security.count();
  const verifiedPortfolios = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const aumCount = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const terCount = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
  const navCount = await prisma.mutualFund.count({ where: { latestNav: { not: null } } });

  console.log('--- Current mf_tracker_v2 Baseline ---');
  console.log('Total Schemes:', schemeCount);
  console.log('Total AMCs:', amcCount);
  console.log('Total Holdings:', holdingsCount);
  console.log('Total Securities:', secCount);
  console.log('Verified Portfolios:', verifiedPortfolios);
  console.log('AUM Count:', aumCount);
  console.log('TER Count:', terCount);
  console.log('NAV Count:', navCount);

  // Group verified funds by AMC
  const verifiedByAmc = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    _count: { id: true },
  });

  console.log('\nVerified Schemes by AMC:');
  for (const item of verifiedByAmc) {
    const amc = await prisma.amc.findUnique({ where: { id: item.amcId } });
    console.log(`  AMC: ${amc.name} (${amc.code}): ${item._count.id} schemes`);
  }

  await prisma.$disconnect();
}

checkDb().catch(e => {
  console.error(e);
  process.exit(1);
});
