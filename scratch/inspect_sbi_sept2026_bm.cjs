const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const sbiFiles = [
  { f: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP' },
  { f: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SLMF' },
  { f: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SFEF' }
];

for (const item of sbiFiles) {
  const filePath = path.resolve('backend/data/verified-disclosures', item.f);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets[item.sheet];
  console.log(`\n=== File: ${item.f} | Sheet [${item.sheet}] ===`);
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const ref = xlsx.utils.encode_cell({ r, c });
      const cell = ws[ref];
      if (cell && cell.v && typeof cell.v === 'string' && (cell.v.toLowerCase().includes('benchmark risk') || cell.v.toLowerCase().includes('benchmark name'))) {
        console.log(`Row ${r+1}, Cell ${ref}: ${cell.v}`);
      }
    }
  }
}
