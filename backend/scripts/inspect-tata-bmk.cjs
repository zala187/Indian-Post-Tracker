const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const ws = tataWb.Sheets['TBFSF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
for (let r = 0; r < rows.length; r++) {
  const line = (rows[r] || []).join(' | ');
  if (/benchmark/i.test(line)) {
    console.log(`Tata TBFSF Row ${r}:`, line);
  }
}
