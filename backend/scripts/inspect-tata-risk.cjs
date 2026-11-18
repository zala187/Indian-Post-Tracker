const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const ws = tataWb.Sheets['Tata Scheme Risk o Meter'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log(`Risk-o-meter total rows: ${rows.length}`);
for (let r = 0; r < Math.min(10, rows.length); r++) {
  console.log(`Row ${r}:`, rows[r]);
}
