const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx'));

for (const sheetName of ['SBLUECHIP', 'SLMF', 'SFEF']) {
  const ws = wb.Sheets[sheetName];
  console.log(`\n=== Sheet [${sheetName}] ===`);
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const ref = xlsx.utils.encode_cell({ r, c });
      const cell = ws[ref];
      if (cell && cell.v && typeof cell.v === 'string' && (cell.v.toLowerCase().includes('benchmark') || cell.v.toLowerCase().includes('tri'))) {
        console.log(`Cell ${ref}: ${cell.v}`);
      }
    }
  }
}
