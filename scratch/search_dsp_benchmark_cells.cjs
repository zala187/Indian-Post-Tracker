const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wbPath = path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
const wb = xlsx.readFile(wbPath);

console.log('Searching for "benchmark" in DSP workbook sheets...');

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z100');
  let found = [];
  
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellRef = xlsx.utils.encode_cell({ r, c });
      const cell = ws[cellRef];
      if (cell && cell.v && typeof cell.v === 'string') {
        const val = cell.v.toLowerCase();
        if (val.includes('benchmark') || val.includes('crisil') || val.includes('nifty')) {
          found.push({ cell: cellRef, val: cell.v });
        }
      }
    }
  }
  console.log(`Sheet [${name}]: found ${found.length} matches`);
  if (found.length > 0) {
    console.log('   Samples:', found.slice(0, 3));
  }
}
