const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const codes = ['150387', '150264', '150187', '118668', '118678', '152033', '153693'];
  for (const c of codes) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: c },
      include: { holdings: { include: { security: true } } }
    });
    if (!f) continue;
    const cash = f.holdings.filter(h => h.security.assetType === 'CASH_EQUIVALENT');
    console.log(`\nScheme ${f.schemeCode} (${f.schemeName}): Total holdings: ${f.holdings.length}`);
    console.log('Cash / Synthetic holdings:', cash.map(h => ({
      id: h.security.id,
      isin: h.security.isin,
      name: h.security.name,
      weight: `${Number(h.percentageOfNav).toFixed(3)}%`,
      valCr: `₹${(Number(h.marketValueInInr) / 1e7).toFixed(2)} Cr`
    })));
  }
  await prisma.$disconnect();
}

main().catch(console.error);
