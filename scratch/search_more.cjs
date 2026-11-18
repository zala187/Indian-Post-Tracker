const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function searchMore() {
  const queries = ['Total Market', 'Bandhan US', 'Zerodha Nifty 50', 'Zerodha'];
  for (const q of queries) {
    const funds = await prisma.mutualFund.findMany({
      where: { schemeName: { contains: q, mode: 'insensitive' } },
      select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, amc: { select: { code: true } } },
      take: 10
    });
    console.log(`\n=== Query: "${q}" (${funds.length} found) ===`);
    funds.forEach(f => console.log(`  ${f.id} | ${f.schemeCode} | ${f.portfolioStatus} | ${f.amc.code} | ${f.schemeName}`));
  }
  await prisma.$disconnect();
}
searchMore();
