const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function inspect5() {
  const codes = ['122639', '118668', '118989', '119598', '119018'];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: {
      amc: true,
      _count: { select: { holdings: true, syncLogs: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`=== 5 TARGET SCHEMES IN mf_tracker_v2 (${funds.length} found) ===\n`);
  funds.forEach(f => {
    console.log(`[ID ${f.id}] AMFI: ${f.schemeCode} | ISIN: ${f.isin}`);
    console.log(`  Name:        ${f.schemeName}`);
    console.log(`  AMC:         ${f.amc.name} (${f.amc.code})`);
    console.log(`  Plan/Option: ${f.planType} / ${f.optionType}`);
    console.log(`  Category:    ${f.category}`);
    console.log(`  AUM (Cr):    ${f.aumCrores} Cr`);
    console.log(`  TER (%):     ${f.expenseRatio}%`);
    console.log(`  NAV (₹):     ${f.latestNav} (as of ${f.navDate?.toISOString().slice(0, 10)})`);
    console.log(`  Manager:     ${f.fundManager}`);
    console.log(`  Benchmark:   ${f.benchmark}`);
    console.log(`  Exit Load:   ${f.exitLoad ? f.exitLoad.slice(0, 80) + '...' : null}`);
    console.log(`  Status:      ${f.portfolioStatus} | Holdings: ${f._count.holdings} | Logs: ${f._count.syncLogs}`);
    console.log('------------------------------------------------------------');
  });

  await prisma.$disconnect();
}

inspect5().catch(err => {
  console.error(err);
  process.exit(1);
});
