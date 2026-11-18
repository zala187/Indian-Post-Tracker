const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function auditPostFix() {
  const schemeCount = await prisma.mutualFund.count();
  const amcCount = await prisma.amc.count();
  const holdingsCount = await prisma.fundHolding.count();
  const secCount = await prisma.security.count();
  const verifiedPortfolios = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const aumCount = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const terCount = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
  const navCount = await prisma.mutualFund.count({ where: { latestNav: { not: null } } });

  console.log('======================================================');
  console.log('--- POST-EXPANSION mf_tracker_v2 AUDIT SUMMARY ---');
  console.log('======================================================');
  console.log('Total Schemes in DB:        ', schemeCount);
  console.log('Total AMCs in DB:            ', amcCount);
  console.log('Total Verified Portfolios:   ', verifiedPortfolios);
  console.log('Total Disclosed AUMs:        ', aumCount);
  console.log('Total TER Disclosures:       ', terCount);
  console.log('Total NAV Values:            ', navCount);
  console.log('Total Authentic Holdings:    ', holdingsCount);
  console.log('Total Master Securities:     ', secCount);

  // Group verified funds by AMC
  const verifiedByAmc = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    _count: { id: true },
  });

  console.log('\nVerified Schemes Breakdown by AMC:');
  for (const item of verifiedByAmc) {
    const amc = await prisma.amc.findUnique({ where: { id: item.amcId } });
    const holdingsForAmc = await prisma.fundHolding.count({
      where: { mutualFund: { amcId: amc.id } }
    });
    console.log(`  - ${amc.name} (${amc.code}): ${item._count.id} schemes | ${holdingsForAmc} holdings`);
  }

  // Check any schemes with invalid weights
  console.log('\nWeight Integrity Check across Verified Schemes:');
  const allVerified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { holdings: true },
  });

  let anomalousWeightCount = 0;
  for (const f of allVerified) {
    const totalW = f.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    if (totalW < 98.9 || totalW > 105.0) {
      if (!/arbitrage/i.test(f.category)) {
        console.log(`  Warning: Scheme ${f.schemeCode} (${f.schemeName}): weight = ${totalW.toFixed(2)}%`);
        anomalousWeightCount++;
      }
    }
  }
  console.log(`Total non-arbitrage schemes with weight outside 99-105%: ${anomalousWeightCount}`);

  await prisma.$disconnect();
}

auditPostFix().catch(console.error);
