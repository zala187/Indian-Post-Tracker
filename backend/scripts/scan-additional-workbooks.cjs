const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const files = [
  '6_sbi_all_schemes_2024_09.xlsx',
  '71_tata_all_schemes_2024_09.xlsx',
  '78_groww_monthly_portfolio_2024_09.xlsx',
  '93_monarch_overnight_2024_09.xls'
];

for (const f of files) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) {
    console.log('Missing:', f);
    continue;
  }
  const wb = xlsx.readFile(p);
  console.log(`\n======================================================`);
  console.log(`FILE: ${f} | Sheets count: ${wb.SheetNames.length}`);
  console.log(`Sheet Names (first 25):`, wb.SheetNames.slice(0, 25));
  
  // Inspect first 3 sheets
  for (const s of wb.SheetNames.slice(0, 3)) {
    const sheet = wb.Sheets[s];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    console.log(`--- Sheet: ${s} (Rows: ${data.length})`);
    for (let r = 0; r < Math.min(5, data.length); r++) {
      const line = (data[r] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
      if (line) console.log(`  Row ${r}: ${line.substring(0, 100)}`);
    }
  }
}
