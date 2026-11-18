const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function check() {
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      aumCrores: true,
      _count: { select: { holdings: true } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Verified funds count: ${funds.length}`);
  let totalDbAum = 0;
  for (const f of funds) {
    const val = Number(f.aumCrores || 0);
    totalDbAum += val;
    console.log(`${f.schemeCode.padEnd(8)} | ${val.toFixed(4).padStart(12)} Cr | Holdings: ${f._count.holdings} | ${f.schemeName}`);
  }
  console.log('------------------------------------------------------------');
  console.log(`Total AUM in mutual_funds: ${totalDbAum.toFixed(4)} Cr`);

  await prisma.$disconnect();
}

check().catch(console.error);
