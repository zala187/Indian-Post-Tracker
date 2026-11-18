const xlsx = require('xlsx');
const path = require('path');

const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const wb = xlsx.readFile(wbPath);
const sheet = wb.Sheets['YR54'];
const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

for (let r = 65; r <= 78; r++) {
  console.log(`Row ${r+1}:`, rows[r]?.map((c, i) => `[${i}]: ${c}`).join(' | '));
}
