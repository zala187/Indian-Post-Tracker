const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkDspUnavailable() {
  const filePath = 'backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx';
  const wb = xlsx.readFile(filePath);

  const unavailable = await prisma.mutualFund.findMany({
    where: { amcId: 12, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true }
  });

  console.log(`DSP has ${unavailable.length} unavailable schemes in DB.`);
  console.log(`Workbook has ${wb.SheetNames.length} sheets:`, wb.SheetNames);

  // Let's inspect the headers/titles of all sheets in DSP
  const sheetTitles = [];
  for (const sheet of wb.SheetNames) {
    const ws = wb.Sheets[sheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    const title = rows[0] && rows[0][0] ? String(rows[0][0]).trim() : '';
    const date = rows[1] && rows[1][0] ? String(rows[1][0]).trim() : '';
    sheetTitles.push({ sheet, title, date, rows: rows.length });
  }

  console.table(sheetTitles);

  // Check matching against unavailable schemes
  for (const st of sheetTitles) {
    const matches = unavailable.filter(u => {
      const uName = u.schemeName.toLowerCase();
      const tName = st.title.toLowerCase();
      const sName = st.sheet.toLowerCase();
      return (tName && (uName.includes(tName) || tName.includes(uName))) ||
             uName.includes(sName);
    });
    if (matches.length > 0) {
      console.log(`\nSheet [${st.sheet}] ("${st.title}") matches ${matches.length} UNAVAILABLE schemes:`);
      matches.forEach(m => console.log(`  - [${m.id}] ${m.schemeCode} | ${m.schemeName} (${m.planType} ${m.optionType})`));
    }
  }

  await prisma.$disconnect();
}

checkDspUnavailable().catch(console.error);
