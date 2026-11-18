const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function inspectMissing() {
  const nullIsinFunds = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      isin: null
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      amc: { select: { code: true } }
    }
  });

  console.log(`Verified funds with isin = null (${nullIsinFunds.length}):`);
  for (const f of nullIsinFunds) {
    console.log(`  - ID: ${f.id} | Code: ${f.schemeCode} | Name: ${f.schemeName} | Plan: ${f.planType} ${f.optionType} | AMC: ${f.amc.code}`);
  }

  // Count benchmark null by AMC
  const nullBmkByAmc = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      OR: [
        { benchmark: null },
        { benchmark: '' }
      ]
    },
    _count: { id: true }
  });

  const allAmcs = await prisma.amc.findMany();
  const amcMap = new Map(allAmcs.map(a => [a.id, a]));

  console.log('\nVerified funds with benchmark = null by AMC:');
  for (const item of nullBmkByAmc) {
    const amc = amcMap.get(item.amcId);
    console.log(`  - ${amc.name} [${amc.code}]: ${item._count.id} funds with NULL benchmark`);
  }

  // Check TER null by AMC
  const nullTerByAmc = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      expenseRatio: null
    },
    _count: { id: true }
  });

  console.log('\nVerified funds with TER = null by AMC:');
  for (const item of nullTerByAmc) {
    const amc = amcMap.get(item.amcId);
    console.log(`  - ${amc.name} [${amc.code}]: ${item._count.id} funds with NULL TER`);
  }

  await prisma.$disconnect();
}

inspectMissing().catch(console.error);
