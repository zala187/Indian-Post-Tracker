const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function check789() {
  try {
    for (const id of [7, 8, 9]) {
      const fund = await prisma.mutualFund.findUnique({
        where: { id },
        include: { amc: true }
      });
      const holdingsAgg = await prisma.fundHolding.aggregate({
        where: { mutualFundId: id },
        _sum: { marketValueInInr: true, percentageOfNav: true },
        _count: { id: true }
      });
      console.log(`Scheme ID ${id} (${fund.schemeCode} - ${fund.schemeName}):`);
      console.log(`  AMC: ${fund.amc.code}`);
      console.log(`  Current aumCrores: ${fund.aumCrores}`);
      console.log(`  Holdings count: ${holdingsAgg._count.id}`);
      console.log(`  Sum marketValue: ₹${(Number(holdingsAgg._sum.marketValueInInr) / 10000000).toFixed(4)} Cr`);
      console.log(`  Sum percentageOfNav: ${Number(holdingsAgg._sum.percentageOfNav).toFixed(2)}%\n`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

check789().catch(err => console.error(err.message));
