const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

async function findNipponCandidates() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'nippon-mf' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
    },
    select: { schemeCode: true, schemeName: true, planType: true, optionType: true, latestNav: true },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Total unverified Nippon funds in DB: ${funds.length}`);

  // Look for funds matching sheets like SH (Aggressive Hybrid), NE (Balanced Advantage), LF (Liquid), LC (Flexi Cap), BA (Arbitrage)
  const targets = [
    { pattern: 'Aggressive Hybrid', sheet: 'SH' },
    { pattern: 'Balanced Advantage', sheet: 'NE' },
    { pattern: 'Liquid Fund', sheet: 'LF' },
    { pattern: 'Flexi Cap', sheet: 'LC' },
    { pattern: 'Arbitrage', sheet: 'BA' },
    { pattern: 'Banking & PSU Debt', sheet: 'PA' },
    { pattern: 'Low Duration', sheet: 'ML' },
    { pattern: 'Short Term Fund', sheet: 'ST' },
    { pattern: 'Ultra Short Term', sheet: 'CP' },
    { pattern: 'Floating Rate', sheet: 'FR' },
    { pattern: 'Money Market', sheet: 'MM' },
  ];

  for (const t of targets) {
    const matched = funds.filter(f => f.schemeName.toLowerCase().includes(t.pattern.toLowerCase()));
    console.log(`\nPattern: "${t.pattern}" -> Sheet ${t.sheet} (${matched.length} funds in DB):`);
    matched.slice(0, 4).forEach(m => console.log(`  AMFI: ${m.schemeCode} | ${m.planType} | ${m.optionType} | NAV: ${m.latestNav} | ${m.schemeName}`));
  }

  await prisma.$disconnect();
}

findNipponCandidates().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
