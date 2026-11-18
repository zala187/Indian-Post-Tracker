const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      OR: [
        { schemeCode: '154706' },
        { schemeName: { contains: 'Monarch Overnight', mode: 'insensitive' } }
      ]
    },
    include: { amc: true }
  });
  console.log('Matching Monarch funds:', JSON.stringify(funds, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
