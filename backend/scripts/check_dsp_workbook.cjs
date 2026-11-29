const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkDspWorkbook() {
  const filePath = 'backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx';
  const wb = xlsx.readFile(filePath);

  console.log(`DSP Workbook Sheets: ${wb.SheetNames.length}`);
  
  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    const title = rows[0] && rows[0][0] ? String(rows[0][0]).trim() : '';
    const date = rows[1] && rows[1][0] ? String(rows[1][0]).trim() : '';

    // Search in DB
    const matchingDbSchemes = await prisma.mutualFund.findMany({
      where: {
        amcId: 12,
        schemeName: { contains: sheetName, mode: 'insensitive' }
      },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        planType: true,
        optionType: true,
        portfolioStatus: true
      }
    });

    console.log(`\nSheet: "${sheetName}" | Title: "${title}" | Date: "${date}" | Rows: ${rows.length}`);
    if (matchingDbSchemes.length > 0) {
      console.log(`  Matching schemes in DB (${matchingDbSchemes.length}):`);
      matchingDbSchemes.forEach(s => console.log(`    - [${s.id}] ${s.schemeCode}: ${s.schemeName} (${s.planType} ${s.optionType}) -> ${s.portfolioStatus}`));
    } else {
      console.log(`  No direct name match for sheetName "${sheetName}"`);
    }
  }

  await prisma.$disconnect();
}

checkDspWorkbook().catch(console.error);
