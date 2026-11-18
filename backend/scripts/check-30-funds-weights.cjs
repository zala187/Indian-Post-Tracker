const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== CHECKING SUM OF HOLDING WEIGHTS ACROSS ALL 30 VERIFIED FUNDS ===\n');

  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: true,
      amc: true
    },
    orderBy: { id: 'asc' }
  });

  const summary = [];
  for (const f of funds) {
    let sumWeight = 0;
    let sumValue = 0;
    for (const h of f.holdings) {
      sumWeight += Number(h.percentageOfNav);
      sumValue += Number(h.marketValueInInr);
    }
    const valInCr = sumValue / 1e7;
    const aum = f.aumCrores ? Number(f.aumCrores) : null;
    const aumDiff = aum !== null ? Math.abs(valInCr - aum) : null;

    summary.push({
      id: f.id,
      code: f.schemeCode,
      name: f.schemeName.substring(0, 32),
      holdings: f.holdings.length,
      sumWeight: `${sumWeight.toFixed(3)}%`,
      valInCr: `₹${valInCr.toFixed(2)} Cr`,
      aumInCr: aum ? `₹${aum.toFixed(2)} Cr` : 'NULL',
      weightVariance: Math.abs(sumWeight - 100).toFixed(3)
    });
  }

  console.table(summary);
  await prisma.$disconnect();
}

main().catch(console.error);
