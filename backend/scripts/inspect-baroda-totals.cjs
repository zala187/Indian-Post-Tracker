const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
const ws = wb.Sheets['T0ME02'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
for (let r = 0; r < rows.length; r++) {
  const line = (rows[r] || []).join(' | ');
  if (/total|net\s*assets/i.test(line)) {
    console.log(`Row ${r}:`, line);
  }
}
