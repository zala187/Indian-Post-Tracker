const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(file);

const queries = ['hospital', 'cement', 'omni', 'arbitrage', 'psu bank'];

for (const sheetName of wb.SheetNames) {
  const ws = wb.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1, range: 0, defval: '' });
  
  // Look at first 20 rows
  const text = data.slice(0, 25).map(r => r.join(' ')).join(' ').toLowerCase();
  for (const q of queries) {
    if (text.includes(q)) {
      console.log(`\nMatched query "${q}" in sheet "${sheetName}":`);
      for (let i = 0; i < Math.min(15, data.length); i++) {
        const rowStr = data[i].filter(x => x !== '').join(' | ');
        if (rowStr) {
          console.log(`  Row ${i + 1}: ${rowStr}`);
        }
      }
    }
  }
}
