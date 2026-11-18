const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function checkFile(fname) {
  const fPath = path.join(dir, fname);
  console.log(`\n=================== FILE: ${fname} ===================`);
  try {
    const wb = xlsx.readFile(fPath, { cellDates: true, sheetRows: 25 });
    console.log(`Sheet names (${wb.SheetNames.length}):`, wb.SheetNames.slice(0, 10).join(', '));
    for (const sName of wb.SheetNames.slice(0, 3)) {
      const s = wb.Sheets[sName];
      const data = xlsx.utils.sheet_to_json(s, { header: 1 });
      console.log(`--- Sheet: ${sName} (first 6 rows) ---`);
      for (let i = 0; i < Math.min(6, data.length); i++) {
        const row = (data[i] || []).map(x => String(x || '').trim()).filter(Boolean);
        if (row.length > 0) console.log(`  Row ${i}: ${row.slice(0, 6).join(' | ')}`);
      }
    }
  } catch (err) {
    console.log(`Error reading ${fname}:`, err.message);
  }
}

const checkFiles = [
  'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
  '6_sbi_all_schemes_2024_09.xlsx',
  '71_tata_all_schemes_2024_09.xlsx',
  '78_groww_monthly_portfolio_2024_09.xlsx',
  '69_baroda_bnpparibas_2024_09.xls',
  '93_monarch_overnight_2024_09.xls'
];

for (const f of checkFiles) {
  checkFile(f);
}
