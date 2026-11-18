const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const wsDeriv = wb.Sheets['Derivative'];
const rows = xlsx.utils.sheet_to_json(wsDeriv, { header: 1 });

console.log('Total rows in Derivative sheet:', rows.length);
for (let i = 0; i < Math.min(30, rows.length); i++) {
  console.log(`Row ${i}:`, JSON.stringify(rows[i]));
}

console.log('\n--- Scanning sections in Derivative sheet ---');
rows.forEach((r, idx) => {
  const col0 = r[0] != null ? String(r[0]).trim() : '';
  const col1 = r[1] != null ? String(r[1]).trim() : '';
  const col2 = r[2] != null ? String(r[2]).trim() : '';
  // Check if header or section title
  if (!col0 && col1 && (!r[3] || isNaN(Number(r[3])))) {
    console.log(`Section/Title at Row ${idx}: [col1] "${col1}" | [col2] "${col2}"`);
  }
});
