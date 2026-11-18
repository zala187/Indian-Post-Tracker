const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xls');
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['Sheet1'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Inspecting rows 30 to 86 in SSD:');
for (let i = 30; i < rows.length; i++) {
  if (rows[i]) {
    console.log(`Row ${i}:`, JSON.stringify(rows[i]));
  }
}
