const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function findSchemes() {
  const queries = ['Tata Silver ETF', 'SBI ESG', 'Tata Arbitrage', 'Nippon India FMP', 'Interval'];
  for (const q of queries) {
    const funds = await prisma.mutualFund.findMany({
      where: {
        schemeName: { contains: q, mode: 'insensitive' }
      },
      select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, amc: { select: { code: true } } },
      take: 5
    });
    console.log(`=== Query: ${q} ===`);
    funds.forEach(f => console.log(`${f.id} | ${f.schemeCode} | ${f.portfolioStatus} | ${f.amc.code} | ${f.schemeName}`));
  }
  await prisma.$disconnect();
}

findSchemes();
