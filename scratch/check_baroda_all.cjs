const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Baroda BNP Paribas Large and Mid Cap fund', mode: 'insensitive' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true }
  });
  console.log('All Baroda BNP Paribas Large and Mid Cap fund:', funds);
}

run().catch(console.error).finally(() => prisma.$disconnect());
