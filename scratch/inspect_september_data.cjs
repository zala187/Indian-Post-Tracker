const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const sepDate = new Date('2026-09-30T00:00:00.000Z');
  const sepHoldings = await prisma.fundHolding.findMany({
    where: { portfolioMonth: sepDate },
    distinct: ['mutualFundId'],
    select: {
      mutualFundId: true,
      mutualFund: {
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          amc: { select: { code: true, name: true } },
          portfolioStatus: true,
        },
      },
    },
  });

  console.log(`Total distinct schemes with September 30, 2026 holdings: ${sepHoldings.length}`);
  const amcBreakdown = {};
  for (const h of sepHoldings) {
    const amcName = h.mutualFund?.amc?.name || 'Unknown';
    amcBreakdown[amcName] = (amcBreakdown[amcName] || 0) + 1;
  }
  console.log('September 2026 AMC breakdown:', amcBreakdown);

  await prisma.$disconnect();
}

check().catch(console.error);
