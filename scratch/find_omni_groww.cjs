const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(file);

for (const s of wb.SheetNames) {
  const ws = wb.Sheets[s];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  const text = data.slice(0, 10).map(r => r.join(' ')).join(' ').toLowerCase();
  if (text.includes('omni') || text.includes('multi asset')) {
    console.log(`Matched in sheet "${s}":`);
    for (let r = 0; r < Math.min(10, data.length); r++) {
      const rowStr = data[r].filter(x => x !== '').join(' | ');
      if (rowStr) console.log(`  Row ${r + 1}: ${rowStr}`);
    }
    for (let r = Math.max(0, data.length - 15); r < data.length; r++) {
      const rowStr = data[r].filter(x => x !== '').join(' | ');
      if (rowStr && (rowStr.toLowerCase().includes('benchmark') || rowStr.toLowerCase().includes('index') || rowStr.toLowerCase().includes('tri'))) {
        console.log(`  Row ${r + 1}: ${rowStr}`);
      }
    }
  }
}
