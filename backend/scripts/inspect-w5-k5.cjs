const xlsx = require('xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
const wb = xlsx.readFile(filePath);

console.log('Sheet W5 exists:', !!wb.Sheets['W5']);
console.log('Sheet K5 exists:', !!wb.Sheets['K5']);

if (wb.Sheets['W5']) {
  const rowsW5 = xlsx.utils.sheet_to_json(wb.Sheets['W5'], { header: 1, raw: true });
  console.log('\n--- Sample Sheet W5 (first 25 rows) ---');
  for (let i = 0; i < Math.min(rowsW5.length, 25); i++) {
    if (rowsW5[i] && rowsW5[i].length) console.log(`Row ${i + 1}:`, JSON.stringify(rowsW5[i]));
  }
}

if (wb.Sheets['K5']) {
  const rowsK5 = xlsx.utils.sheet_to_json(wb.Sheets['K5'], { header: 1, raw: true });
  console.log('\n--- Sample Sheet K5 (first 25 rows) ---');
  for (let i = 0; i < Math.min(rowsK5.length, 25); i++) {
    if (rowsK5[i] && rowsK5[i].length) console.log(`Row ${i + 1}:`, JSON.stringify(rowsK5[i]));
  }
}
