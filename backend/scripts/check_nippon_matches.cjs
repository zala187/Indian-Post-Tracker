const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkNipponMatches() {
  const filePath = 'backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls';
  const wb = xlsx.readFile(filePath);
  const indexWs = wb.Sheets['Index'];
  const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });

  const unav = await prisma.mutualFund.findMany({
    where: { amcId: 3, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true }
  });

  console.log(`Checking ${unav.length} unavailable Nippon schemes against Index...`);
  for (const r of rows) {
    if (!r || r.length < 2) continue;
    const sheetCode = String(r[0]).trim();
    const sheetName = String(r[1]).trim();
    if (!sheetCode || !wb.Sheets[sheetCode]) continue;

    for (const u of unav) {
      const uClean = u.schemeName.toLowerCase()
        .replace(/^nippon india\s+/i, '')
        .replace(/\s*-\s*(direct|regular).*$/i, '')
        .trim();
      if (uClean.length > 5 && sheetName.toLowerCase().includes(uClean)) {
        console.log(`Match: Sheet [${sheetCode}] "${sheetName.substring(0, 40)}" -> Scheme [${u.id}] ${u.schemeCode}: ${u.schemeName} (${u.planType} ${u.optionType})`);
      }
    }
  }

  await prisma.$disconnect();
}

checkNipponMatches().catch(console.error);
