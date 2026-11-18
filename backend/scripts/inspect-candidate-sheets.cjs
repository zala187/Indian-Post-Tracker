const xlsx = require('xlsx');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function inspectSheet(fileName, sheetName) {
  const filePath = path.join(disclosuresDir, fileName);
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[sheetName];
  if (!sheet) {
    console.log(`Sheet ${sheetName} not found in ${fileName}`);
    return;
  }
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log(`\n======================================================`);
  console.log(`FILE: ${fileName} | SHEET: ${sheetName} | Total Rows: ${data.length}`);
  console.log(`======================================================`);

  // Print first 15 rows
  for (let i = 0; i < Math.min(15, data.length); i++) {
    const row = data[i];
    if (row && row.length > 0) {
      console.log(`Row ${i + 1}:`, row.slice(0, 8));
    }
  }

  // Print last 10 rows
  console.log('--- Last 10 rows ---');
  for (let i = Math.max(0, data.length - 10); i < data.length; i++) {
    const row = data[i];
    if (row && row.length > 0) {
      console.log(`Row ${i + 1}:`, row.slice(0, 8));
    }
  }
}

async function main() {
  // 1. Motilal Nasdaq 100 FoF
  await inspectSheet('YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx', 'YO13');

  // 2. Nippon India Sheets
  await inspectSheet('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'TS'); // ELSS Tax Saver
  await inspectSheet('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'NE'); // Balanced Advantage
  await inspectSheet('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'LF'); // Liquid Fund
  await inspectSheet('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'NF'); // Index Nifty 50

  // 3. Baroda BNP Paribas Sheets
  await inspectSheet('69_baroda_bnpparibas_2024_09.xls', 'T0ME19'); // Aggressive Hybrid
  await inspectSheet('69_baroda_bnpparibas_2024_09.xls', 'T0ME21'); // Consumption
  await inspectSheet('69_baroda_bnpparibas_2024_09.xls', 'T0ME32'); // Small Cap

  await prisma.$disconnect();
}

main().catch(console.error);
