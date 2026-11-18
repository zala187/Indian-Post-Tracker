const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      OR: [
        { schemeName: { contains: 'Fixed Maturity', mode: 'insensitive' } },
        { schemeName: { contains: 'Quarterly Interval', mode: 'insensitive' } },
        { schemeName: { contains: 'XLIV - Series 1', mode: 'insensitive' } },
        { isin: { in: ['INF204K01ZH0', 'IN1520170045'] } }
      ]
    },
    take: 10
  });
  console.log(`Found ${funds.length} matching funds:`);
  for (const f of funds) {
    console.log(`- ID: ${f.id} | SchemeCode: ${f.schemeCode} | ISIN: ${f.isin} | Name: ${f.schemeName} | Category: ${f.category}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
