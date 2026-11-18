const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function findBaf() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'icici-prudential-mf' },
      schemeName: { contains: 'Balanced Advantage', mode: 'insensitive' }
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      isin: true,
      portfolioStatus: true,
      _count: { select: { holdings: true } }
    }
  });

  console.log(`Found ${funds.length} ICICI Balanced Advantage schemes:`);
  funds.forEach(f => console.log(JSON.stringify(f)));
  await prisma.$disconnect();
}
findBaf();
