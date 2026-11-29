const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'tata-mf' }, schemeName: { in: ['Tata Digital India Fund', 'Tata Ethical Fund', 'Tata Arbitrage Fund'] } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log(JSON.stringify(funds, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
