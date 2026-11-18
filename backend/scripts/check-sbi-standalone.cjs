const path = require('path');
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const fs = require('fs');

function excelDateToJS(serial) {
  if (typeof serial === 'number') {
    const utc_days = Math.floor(serial - 25569);
    const utc_value = utc_days * 86400;
    return new Date(utc_value * 1000).toISOString().split('T')[0];
  }
  return String(serial);
}

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = [
  'sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
];

console.log('=== Checking 3 standalone SBI September 2026 files ===\n');

for (const f of files) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) {
    console.log(`File not found: ${f}`);
    continue;
  }
  const wb = xlsx.readFile(p);
  const sheet = wb.SheetNames[0];
  const ws = wb.Sheets[sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`FILE: ${f}`);
  console.log(`  Sheet: ${sheet}`);
  for (let r = 0; r < 6; r++) {
    if (rows[r]) {
      console.log(`  R${r}:`, rows[r].filter(c => c !== null && c !== undefined && c !== ''));
    }
  }
  // Check R3 specifically
  if (rows[3]) {
    console.log(`  R3 full:`, rows[3]);
    for (let c = 0; c < rows[3].length; c++) {
      const val = rows[3][c];
      if (typeof val === 'number') {
        console.log(`  R3C${c} numeric date: ${val} -> ${excelDateToJS(val)}`);
      }
    }
  }
  console.log('');
}
