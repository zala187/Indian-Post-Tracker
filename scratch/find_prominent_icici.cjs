const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function findProminent() {
  const names = ['Bluechip Fund', 'Value Discovery', 'Large & Mid Cap'];
  for (const n of names) {
    const funds = await prisma.mutualFund.findMany({
      where: {
        amc: { code: 'icici-prudential-mf' },
        schemeName: { contains: n, mode: 'insensitive' },
        planType: { contains: 'Direct', mode: 'insensitive' },
        optionType: { contains: 'Growth', mode: 'insensitive' }
      },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        category: true,
        planType: true,
        optionType: true,
        isin: true,
        portfolioStatus: true
      }
    });
    console.log(`\n=== Pattern: ${n} ===`);
    funds.forEach(f => console.log(JSON.stringify(f)));
  }
  await prisma.$disconnect();
}
findProminent();
