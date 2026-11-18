const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      OR: [
        { schemeCode: '148474' },
        { schemeName: { contains: 'Baroda BNP Paribas Large and Mid Cap', mode: 'insensitive' } },
        { schemeName: { contains: 'Baroda BNP Paribas Large & Mid Cap', mode: 'insensitive' } }
      ]
    },
    include: { amc: true }
  });
  console.log('Matching funds:', JSON.stringify(funds, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
