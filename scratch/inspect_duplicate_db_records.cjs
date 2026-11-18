const path = require('path');
require(path.resolve(__dirname, '../backend/node_modules/dotenv')).config({ path: path.resolve(__dirname, '../backend/.env') });
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function inspectDuplicates() {
  const isins = [
    'INF204KB1XN0',
    'INF204KB1XK6',
    'INF204KB1304',
    'INF204KA1UU2',
    'INF204KA1US6',
  ];

  console.log('Querying 5 duplicate ISIN pairs in database mf_tracker_v2...\n');

  for (const isin of isins) {
    const funds = await prisma.mutualFund.findMany({
      where: { isin },
      select: {
        id: true,
        schemeCode: true,
        isin: true,
        schemeName: true,
        category: true,
        planType: true,
        optionType: true,
        latestNav: true,
        navDate: true,
        aumCrores: true,
        expenseRatio: true,
        portfolioStatus: true,
        amfiStatus: true,
        amc: { select: { id: true, code: true, name: true } },
      },
      orderBy: { schemeCode: 'asc' },
    });

    console.log(`=======================================================`);
    console.log(`ISIN: ${isin} (${funds.length} schemes found in DB)`);
    console.log(`=======================================================`);
    funds.forEach((f, idx) => {
      console.log(`[Scheme ${idx + 1}] ID: ${f.id} | Code: ${f.schemeCode}`);
      console.log(`  Name: ${f.schemeName}`);
      console.log(`  AMC: ${f.amc.name} (${f.amc.code})`);
      console.log(`  Category: ${f.category} | Plan: ${f.planType} | Option: ${f.optionType}`);
      console.log(`  NAV: ${f.latestNav} | Date: ${f.navDate} | Status: ${f.portfolioStatus}`);
    });
    console.log('');
  }

  await prisma.$disconnect();
}

inspectDuplicates().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
