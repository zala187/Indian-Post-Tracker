const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const sbiFiles = [
  'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-focused-fund-monthly-portfolio---september-2026.xlsx'
];

for (const f of sbiFiles) {
  const filePath = path.resolve('backend/data/verified-disclosures', f);
  const wb = xlsx.readFile(filePath);
  console.log(`\n=== File: ${f} ===`);
  console.log('Sheets:', wb.SheetNames);
  for (const sName of wb.SheetNames) {
    const ws = wb.Sheets[sName];
    const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z200');
    for (let r = range.s.r; r <= Math.min(range.e.r, 50); r++) {
      for (let c = range.s.c; c <= Math.min(range.e.c, 10); c++) {
        const ref = xlsx.utils.encode_cell({ r, c });
        const cell = ws[ref];
        if (cell && cell.v && typeof cell.v === 'string' && (cell.v.toLowerCase().includes('benchmark') || cell.v.toLowerCase().includes('tri') || cell.v.toLowerCase().includes('index'))) {
          console.log(`[${sName}] ${ref}: ${cell.v}`);
        }
      }
    }
  }
}
