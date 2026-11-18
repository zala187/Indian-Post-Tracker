const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/49_zerodha_nifty50_2026_10.xlsx');
const wb = xlsx.readFile(file);
const ws = wb.Sheets[wb.SheetNames[0]];
const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
for (let r = Math.max(0, data.length - 20); r < data.length; r++) {
  const rowStr = data[r].filter(x => x !== '').join(' | ');
  if (rowStr) console.log(`  Row ${r + 1}: ${rowStr}`);
}
