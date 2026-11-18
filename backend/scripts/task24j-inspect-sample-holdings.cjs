const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function sample() {
  const h = await prisma.fundHolding.findMany({ take: 3, include: { security: true, mutualFund: true } });
  console.log('Sample holdings:');
  h.forEach(x => {
    console.log({
      fund: x.mutualFund.schemeName,
      security: x.security.name,
      isin: x.security.isin,
      quantity: x.quantity ? x.quantity.toString() : null,
      marketValueInInr: x.marketValueInInr.toString(),
      percentageOfNav: x.percentageOfNav.toString(),
      month: x.portfolioMonth.toISOString()
    });
  });
  await prisma.$disconnect();
}
sample().catch(console.error);
