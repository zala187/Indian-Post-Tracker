const xlsx = require('xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
const wb = xlsx.readFile(filePath);

const rowsW5 = xlsx.utils.sheet_to_json(wb.Sheets['W5'], { header: 1, raw: true });
console.log('--- W5 rows 25 to end ---');
for (let i = 24; i < rowsW5.length; i++) {
  if (rowsW5[i] && rowsW5[i].length) console.log(`Row ${i + 1}:`, JSON.stringify(rowsW5[i]));
}
