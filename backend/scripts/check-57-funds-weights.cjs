const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== CHECKING SUM OF HOLDING WEIGHTS ACROSS ALL 57 VERIFIED FUNDS ===\n');

  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: true,
      amc: true
    },
    orderBy: { id: 'asc' }
  });

  const summary = [];
  let maxVariance = 0;
  for (const f of funds) {
    let sumWeight = 0;
    let sumValue = 0;
    for (const h of f.holdings) {
      sumWeight += Number(h.percentageOfNav);
      sumValue += Number(h.marketValueInInr);
    }
    const valInCr = sumValue / 1e7;
    const aum = f.aumCrores ? Number(f.aumCrores) : null;
    const variance = Math.abs(sumWeight - 100);
    if (variance > maxVariance) maxVariance = variance;

    summary.push({
      id: f.id,
      code: f.schemeCode,
      name: f.schemeName.substring(0, 30),
      holdings: f.holdings.length,
      sumWeight: `${sumWeight.toFixed(4)}%`,
      valInCr: `₹${valInCr.toFixed(2)} Cr`,
      aumInCr: aum ? `₹${aum.toFixed(2)} Cr` : 'NULL',
      weightVariance: variance.toFixed(4)
    });
  }

  console.table(summary);
  console.log(`\nMax weight variance across all 57 funds: ${maxVariance.toFixed(4)}%`);
  await prisma.$disconnect();
}

main().catch(console.error);
