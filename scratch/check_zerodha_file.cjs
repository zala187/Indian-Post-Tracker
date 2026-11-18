const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/49_zerodha_nifty50_2026_10.xlsx');
if (fs.existsSync(file)) {
  const wb = xlsx.readFile(file);
  console.log('Zerodha nifty50 sheets:', wb.SheetNames);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  for (let r = 0; r < Math.min(15, data.length); r++) {
    const rowStr = data[r].filter(x => x !== '').join(' | ');
    if (rowStr) console.log(`  Row ${r + 1}: ${rowStr}`);
  }
}
