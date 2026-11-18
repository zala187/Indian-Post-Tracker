const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      OR: [
        { schemeCode: '152771' },
        { schemeName: { contains: 'Groww Nifty EV', mode: 'insensitive' } }
      ]
    },
    include: { amc: true }
  });
  console.log('Matching Groww EV funds:', JSON.stringify(funds, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
