const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const wsBaf = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });

const totalNav = rows[267][6];

// Check all rows for % around 0.40% or 20.34%
for (let i = 0; i < rows.length; i++) {
  const r = rows[i] || [];
  const pct = r[7];
  const mkt = r[6];
  if (typeof pct === 'number') {
    const pct100 = pct * 100;
    if (Math.abs(pct100 - 0.40) < 0.1 || Math.abs(pct100 - 20.34) < 0.5) {
      console.log(`Row ${i}: col1="${r[1]}" | col2="${r[2]}" | mkt=${mkt} | pct=${pct100}%`);
    }
  }
}
