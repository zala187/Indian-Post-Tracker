const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wbPath = path.resolve('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx');
const wb = xlsx.readFile(wbPath);
const ws = wb.Sheets['Tata Scheme Risk-o-Meter'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Searching all schemes in Tata 2026 Risk-o-Meter:');
for (let r = 3; r < rows.length; r++) {
  const row = rows[r];
  if (!row || !row[1]) continue;
  const name = String(row[1]);
  if (name.includes('CRISIL') || name.includes('GILT') || name.includes('2026') || name.includes('INDEX') || name.includes('PHARMA') || name.includes('QUANT')) {
    console.log(`Row ${r+1}: "${name}" | Benchmark: "${row[3]}"`);
  }
}
