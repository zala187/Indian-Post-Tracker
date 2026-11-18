const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function run() {
  const codes = ['153693', '152033', '118692', '118678'];
  for (const code of codes) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: { holdings: { include: { security: true } } }
    });
    if (!f) continue;
    console.log(`\n======================================================`);
    console.log(`Fund ${f.schemeCode}: ${f.schemeName} (AUM: ${f.aumCrores} Cr)`);
    console.log(`Total holdings in DB: ${f.holdings.length}`);
    const cash = f.holdings.filter(h => h.security.assetType === 'CASH_EQUIVALENT');
    console.log('Cash / Equivalent holdings:');
    console.table(cash.map(h => ({
      name: h.security.name,
      isin: h.security.isin,
      valCr: (Number(h.marketValueInInr) / 1e7).toFixed(4),
      pct: `${Number(h.percentageOfNav).toFixed(4)}%`
    })));
    let totalVal = 0, totalPct = 0;
    for (const h of f.holdings) {
      totalVal += Number(h.marketValueInInr);
      totalPct += Number(h.percentageOfNav);
    }
    console.log(`Computed DB Sum: Val = ₹${(totalVal / 1e7).toFixed(2)} Cr | Sum Pct = ${totalPct.toFixed(4)}%`);
  }
  await prisma.$disconnect();
}

run().catch(console.error);
