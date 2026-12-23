const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['119598', '119835', '119719'] } },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log(JSON.stringify(funds, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
