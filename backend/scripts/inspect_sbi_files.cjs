const xlsx = require('xlsx');
const path = require('path');

const dir = path.join(__dirname, '../data/verified-disclosures');

const sbiFiles = [
  'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx'
];

for (const f of sbiFiles) {
  const wb = xlsx.readFile(path.join(dir, f));
  console.log(`\n=== File: ${f} ===`);
  console.log('Sheets:', wb.SheetNames);
  const ws = wb.Sheets[wb.SheetNames[0]];
  for (let r = 1; r <= 10; r++) {
    const row = [];
    for (let c = 0; c < 8; c++) {
      const cell = ws[xlsx.utils.encode_cell({r: r-1, c})];
      if (cell && cell.v !== undefined) row.push(cell.v);
    }
    if (row.length) console.log(`  Row ${r}:`, row.slice(0, 5).join(' | '));
  }
}
