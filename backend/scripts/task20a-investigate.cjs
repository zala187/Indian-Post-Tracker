const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function inspect() {
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: true
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log('Total verified funds:', funds.length);
  let totalAumCrores = 0;
  let totalMvalCrores = 0;

  funds.forEach((f, i) => {
    const mvalSumInr = f.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
    const mvalCr = mvalSumInr / 1e7;
    const aumCr = f.aumCrores !== null ? Number(f.aumCrores) : null;
    if (aumCr !== null) totalAumCrores += aumCr;
    totalMvalCrores += mvalCr;
    console.log(`[${i+1}] [${f.schemeCode}] aumCrores: ${aumCr} | Holdings MVal sum: ${mvalCr.toFixed(2)} Cr | Name: ${f.schemeName}`);
  });

  console.log('\n--- TOTALS ---');
  console.log('Sum of f.aumCrores (where not null):', totalAumCrores.toFixed(2));
  console.log('Sum of Holdings Market Values (Cr):', totalMvalCrores.toFixed(2));

  await prisma.$disconnect();
}
inspect().catch(e => {
  console.error(e);
  process.exit(1);
});
