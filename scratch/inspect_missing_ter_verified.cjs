const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkMissingTer() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      expenseRatio: null
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      amc: { select: { code: true, name: true } }
    }
  });

  console.log(`Verified funds missing TER: ${funds.length}`);
  console.table(funds.map(f => ({
    code: f.schemeCode,
    name: f.schemeName.slice(0, 45),
    plan: f.planType,
    option: f.optionType,
    amc: f.amc.code
  })));
}

checkMissingTer().catch(console.error).finally(() => prisma.$disconnect());
