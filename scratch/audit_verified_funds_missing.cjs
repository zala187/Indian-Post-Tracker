const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function auditMissingInVerified() {
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      aumCrores: true,
      expenseRatio: true,
      benchmark: true,
      fundManager: true,
      exitLoad: true,
      amc: { select: { code: true, name: true } }
    }
  });

  console.log(`Total Verified Funds: ${verifiedFunds.length}`);

  // Summary by AMC
  const amcMap = {};
  verifiedFunds.forEach(f => {
    const code = f.amc.code;
    if (!amcMap[code]) {
      amcMap[code] = {
        code,
        name: f.amc.name,
        total: 0,
        missingAum: 0,
        missingTer: 0,
        missingBench: 0,
        missingMgr: 0,
        missingExit: 0
      };
    }
    amcMap[code].total++;
    if (f.aumCrores === null) amcMap[code].missingAum++;
    if (f.expenseRatio === null) amcMap[code].missingTer++;
    if (!f.benchmark) amcMap[code].missingBench++;
    if (!f.fundManager) amcMap[code].missingMgr++;
    if (!f.exitLoad) amcMap[code].missingExit++;
  });

  console.log('\nMissing fields in portfolio-verified funds by AMC:');
  console.table(Object.values(amcMap));
}

auditMissingInVerified().catch(console.error).finally(() => prisma.$disconnect());
