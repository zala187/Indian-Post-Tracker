const xlsx = require('xlsx');
const path = require('path');

const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const wb = xlsx.readFile(wbPath);
const sheet = wb.Sheets['YR54'];
const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

for (let i = 0; i < Math.min(rows.length, 85); i++) {
  const row = rows[i];
  if (row && row.length > 0) {
    console.log(`Row ${i + 1} (len ${row.length}):`, JSON.stringify(row));
  }
}
