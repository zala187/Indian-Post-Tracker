const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Worksheet names:', wb.SheetNames);
const wsBaf = wb.Sheets['BAF'];
const rowsBaf = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });

console.log(`Sheet BAF has ${rowsBaf.length} rows.`);

// Let's log every single non-empty row with its row index, columns 0-8
const dump = [];
for (let i = 0; i < rowsBaf.length; i++) {
  const r = rowsBaf[i];
  if (!r || r.length === 0) continue;
  const hasContent = r.some(cell => cell !== null && cell !== undefined && String(cell).trim() !== '');
  if (!hasContent) continue;
  dump.push({
    rowIdx: i,
    col0: r[0],
    col1: r[1],
    col2_isin: r[2],
    col3_coupon: r[3],
    col4_industry: r[4],
    col5_qty: r[5],
    col6_mktVal: r[6],
    col7_pctNav: r[7],
    col8_ytm: r[8]
  });
}

console.log(`Total non-empty rows in BAF: ${dump.length}`);
fs.writeFileSync(path.resolve(__dirname, 'baf_raw_rows.json'), JSON.stringify(dump, null, 2), 'utf8');
console.log('Wrote scratch/baf_raw_rows.json');
