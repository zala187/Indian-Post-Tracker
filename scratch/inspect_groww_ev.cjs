const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Sheet names containing IB22 or Groww EV:');
console.log(wb.SheetNames.filter(s => s.includes('IB') || s.toLowerCase().includes('ev')));

const sheet = wb.Sheets['IB22'];
if (sheet) {
  console.log('\nRange of IB22:', sheet['!ref']);
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  for (let r = 0; r < Math.min(rows.length, 30); r++) {
    if (rows[r] && rows[r].some(c => c !== undefined && c !== null && String(c).trim() !== '')) {
      console.log(`Row ${r + 1}:`, rows[r].filter(c => c !== undefined && c !== null && String(c).trim() !== ''));
    }
  }
} else {
  console.log('Sheet IB22 not found!');
}
