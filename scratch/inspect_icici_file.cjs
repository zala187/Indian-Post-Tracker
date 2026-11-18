const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/5_icici_baf_2024_10.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Sheet names:', wb.SheetNames);
for (const sheetName of wb.SheetNames) {
  const ws = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n=== Sheet: ${sheetName} (total rows: ${rows.length}) ===`);
  rows.slice(0, 15).forEach((r, i) => console.log(`Row ${i}:`, r));
  console.log('--- Last 5 rows: ---');
  rows.slice(-5).forEach((r, i) => console.log(`Row ${rows.length - 5 + i}:`, r));
}
