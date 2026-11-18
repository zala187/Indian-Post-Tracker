const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkPpfas() {
  const funds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'ppfas-mf' } },
    select: {
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true,
      fundManager: true,
      exitLoad: true,
      portfolioStatus: true
    }
  });
  console.log('PPFAS funds:');
  console.table(funds);
}

checkPpfas().catch(console.error).finally(() => prisma.$disconnect());
