const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  const groww = await prisma.mutualFund.findMany({
    where: { amc: { code: 'groww-mf' }, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, _count: { select: { holdings: true } } }
  });
  console.log('=== GROWW UNAVAILABLE FUNDS IN TEST DB ===');
  console.log(JSON.stringify(groww, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
