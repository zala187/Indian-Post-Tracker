const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const ppfas = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Parag Parikh Flexi Cap Fund' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true }
  });
  console.log('PPFAS Flexi Cap records:', ppfas);

  const baroda = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Baroda BNP Paribas Large & Mid Cap Fund' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true }
  });
  console.log('Baroda records:', baroda);
}

run().catch(console.error).finally(() => prisma.$disconnect());
