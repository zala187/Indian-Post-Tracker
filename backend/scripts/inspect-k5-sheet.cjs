const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = wb.Sheets['K5'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log(`Sheet K5 total rows: ${rows.length}`);
for (let i = 0; i < Math.min(15, rows.length); i++) {
  console.log(`Row ${i}:`, rows[i]);
}
for (let i = Math.max(0, rows.length - 10); i < rows.length; i++) {
  console.log(`Bottom Row ${i}:`, rows[i]);
}
