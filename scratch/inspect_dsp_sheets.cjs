const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx'));

for (const sheetName of ['CONSTANT MATURITY', 'SHORT', 'GILT', 'ULTRA']) {
  const ws = wb.Sheets[sheetName];
  console.log(`\n=== Sheet [${sheetName}] ===`);
  console.log('B1:', ws['B1'] ? ws['B1'].v : 'empty');
  console.log('B2:', ws['B2'] ? ws['B2'].v : 'empty');
  
  // Find benchmark cell
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const ref = xlsx.utils.encode_cell({ r, c });
      const cell = ws[ref];
      if (cell && cell.v && typeof cell.v === 'string' && cell.v.toLowerCase().includes('benchmark riskometer')) {
        console.log(`Benchmark Cell ${ref} (Row ${r+1}): ${cell.v}`);
      }
    }
  }
}
