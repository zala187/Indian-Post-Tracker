const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function main() {
  const prisma = new PrismaClient();
  try {
    const funds = await prisma.mutualFund.findMany({
      where: {
        category: { contains: 'Arbitrage', mode: 'insensitive' },
        benchmark: { not: null }
      },
      select: {
        schemeCode: true,
        schemeName: true,
        benchmark: true,
        amc: { select: { code: true } }
      }
    });

    console.log('Arbitrage category funds with NOT NULL benchmark:', funds.length);
    funds.forEach(f => console.log(`${f.schemeCode} | ${f.amc.code} | ${f.schemeName} | BM: [${f.benchmark}]`));
  } finally {
    await prisma.$disconnect();
  }
}

main();
