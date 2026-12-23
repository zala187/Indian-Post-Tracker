const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkSbiSheets() {
  const filePath = 'backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx';
  const wb = xlsx.readFile(filePath);
  console.log(`SBI workbook has ${wb.SheetNames.length} sheets.`);

  const indexWs = wb.Sheets['Index'];
  if (!indexWs) {
    console.log('No Index sheet found');
    return;
  }
  const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
  console.log(`Index has ${rows.length} rows.`);

  // Get unavailable schemes in SBI
  const unav = await prisma.mutualFund.findMany({
    where: { amcId: 4, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true }
  });

  console.log(`Checking ${unav.length} unavailable SBI schemes against Index...`);
  for (const r of rows) {
    if (!r || r.length < 3) continue;
    const sheetCode = String(r[1]).trim();
    const sheetName = String(r[2]).trim();
    if (!sheetCode || !wb.Sheets[sheetCode]) continue;

    for (const u of unav) {
      const uClean = u.schemeName.toLowerCase()
        .replace(/^sbi\s+/i, '')
        .replace(/\s*-\s*(direct|regular).*$/i, '')
        .trim();
      if (uClean.length > 5 && sheetName.toLowerCase().includes(uClean)) {
        console.log(`Match: Sheet [${sheetCode}] "${sheetName}" -> Scheme [${u.id}] ${u.schemeCode}: ${u.schemeName} (${u.planType} ${u.optionType})`);
      }
    }
  }

  await prisma.$disconnect();
}

checkSbiSheets().catch(console.error);
