const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(file);

const testSheets = ['IB72', 'IB67', 'IB66', 'IB13', 'IB01'];

for (const s of testSheets) {
  const ws = wb.Sheets[s];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  console.log(`\n================ Sheet: ${s} (Rows: ${data.length}) ================`);
  for (let r = Math.max(0, data.length - 25); r < data.length; r++) {
    const rowStr = data[r].filter(x => x !== '').join(' | ');
    if (rowStr && (rowStr.toLowerCase().includes('benchmark') || rowStr.toLowerCase().includes('index') || rowStr.toLowerCase().includes('tri') || rowStr.toLowerCase().includes('risk'))) {
      console.log(`  Row ${r + 1}: ${rowStr}`);
    }
  }
}
