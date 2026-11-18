const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const codes = ['148471', '148472', '148475', '148470'];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true }
  });
  console.log('Baroda funds:', funds);
}

run().catch(console.error).finally(() => prisma.$disconnect());
