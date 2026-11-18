const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/49_zerodha_nifty50_2026_10.xlsx');
const wb = xlsx.readFile(file);
const ws = wb.Sheets[wb.SheetNames[0]];
const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log('Total rows in Zerodha Nifty50:', data.length);
data.forEach((row, idx) => {
  const rowStr = row.join(' ');
  if (rowStr.toLowerCase().includes('benchmark') || rowStr.toLowerCase().includes('risk') || rowStr.toLowerCase().includes('tri*')) {
    console.log(`Row ${idx + 1}:`, rowStr);
  }
});
