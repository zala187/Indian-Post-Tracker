const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const filePath = path.resolve('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx');
const wb = xlsx.readFile(filePath);

const sheetName = 'Tata Scheme Risk-o-Meter';
const ws = wb.Sheets[sheetName];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Total rows in Tata Scheme Risk-o-Meter:', data.length);
for (let r = 0; r < Math.min(15, data.length); r++) {
  console.log(`Row ${r+1}:`, data[r]);
}
