const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xls');
const wb = xlsx.readFile(filePath);
console.log('Sheet names in SSD:', wb.SheetNames);

for (const sName of wb.SheetNames) {
  const ws = wb.Sheets[sName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\nSheet: ${sName} (${rows.length} rows)`);
  rows.slice(0, 30).forEach((r, idx) => console.log(`Row ${idx}:`, r));
}
