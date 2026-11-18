const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function inspectDisputedParents() {
  const disputedCodes = [
    '118654', '118650',
    '118760', '118759',
    '143329', '143269',
    '148958', '147481'
  ];

  // 1. Check in NAVAll.txt
  const navLines = fs.readFileSync('backend/data/verified-disclosures/NAVAll.txt', 'utf8').split('\n');
  console.log('=== AMFI NAVAll.txt INSPECTION ===');
  for (const code of disputedCodes) {
    const match = navLines.find(l => l.startsWith(`${code};`));
    console.log(`[${code}]:`, match ? match.trim() : 'NOT FOUND IN NAVALL');
  }

  // 2. Check in mf_tracker_v2 database
  console.log('\n=== mf_tracker_v2 DATABASE INSPECTION ===');
  const dbFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: disputedCodes } },
    select: {
      id: true,
      schemeCode: true,
      isin: true,
      schemeName: true,
      planType: true,
      optionType: true,
      aumCrores: true,
      portfolioStatus: true,
      fundManager: true,
      benchmark: true,
      exitLoad: true,
      amc: { select: { code: true, name: true } }
    }
  });

  console.table(dbFunds.map(f => ({
    code: f.schemeCode,
    isin: f.isin,
    name: f.schemeName,
    plan: f.planType,
    option: f.optionType,
    aum: f.aumCrores ? Number(f.aumCrores) : null,
    status: f.portfolioStatus,
    mgr: f.fundManager,
    amc: f.amc.code
  })));

  // 3. Inspect Nippon Excel workbook: NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls
  const nipponPath = path.resolve('backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  if (fs.existsSync(nipponPath)) {
    console.log('\nNippon workbook exists on disk:', nipponPath);
  } else {
    console.log('\nNippon workbook does not exist at that path.');
  }

  // 4. Check PPFAS files
  const files = fs.readdirSync('backend/data/verified-disclosures');
  console.log('\nFiles in backend/data/verified-disclosures containing ppfas or nippon:');
  console.log(files.filter(f => /ppfas|nippon/i.test(f)));
}

inspectDisputedParents().catch(console.error).finally(() => prisma.$disconnect());
