const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Inspecting rows 315 to 345 in sheet BAF:');
for (let i = 315; i < 345; i++) {
  if (rows[i]) {
    console.log(`Row ${i}:`, JSON.stringify(rows[i]));
  }
}
