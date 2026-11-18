const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wbPath = path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
const wb = xlsx.readFile(wbPath);

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
  let found = null;
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellRef = xlsx.utils.encode_cell({ r, c });
      const cell = ws[cellRef];
      if (cell && cell.v && typeof cell.v === 'string') {
        if (cell.v.toLowerCase().includes('benchmark riskometer') || cell.v.toLowerCase().includes('scheme benchmark:')) {
          found = { cell: cellRef, row: r + 1, val: cell.v };
          break;
        }
      }
    }
    if (found) break;
  }
  if (found) {
    console.log(`Sheet [${name}]: ${found.cell} (Row ${found.row}) -> "${found.val}"`);
  } else {
    console.log(`Sheet [${name}]: NO "Benchmark Riskometer" string found. Searching for any "Benchmark"...`);
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const cellRef = xlsx.utils.encode_cell({ r, c });
        const cell = ws[cellRef];
        if (cell && cell.v && typeof cell.v === 'string' && cell.v.toLowerCase().includes('benchmark')) {
          console.log(`   Found in ${cellRef} (Row ${r+1}): "${cell.v}"`);
        }
      }
    }
  }
}
