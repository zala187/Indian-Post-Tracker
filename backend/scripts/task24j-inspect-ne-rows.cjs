const xlsx = require('xlsx');
const path = require('path');
const wb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = wb.Sheets['NE'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
for (let i = 175; i < 185; i++) {
  console.log(`Row ${i + 1}:`, rows[i]);
}
