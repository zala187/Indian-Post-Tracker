const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Inspecting rows 230 to 280 in sheet BAF:');
for (let i = 230; i < 280; i++) {
  if (rows[i]) {
    console.log(`Row ${i}:`, JSON.stringify(rows[i]));
  }
}
