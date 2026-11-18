const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
const ws = wb.Sheets['T0ME02'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log(`Baroda T0ME02 total rows: ${rows.length}`);
for (let r = 0; r < 10; r++) {
  console.log(`Top Row ${r}:`, rows[r]);
}
for (let r = Math.max(0, rows.length - 10); r < rows.length; r++) {
  console.log(`Bottom Row ${r}:`, rows[r]);
}
