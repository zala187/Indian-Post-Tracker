const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.resolve('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const stat = fs.statSync(filePath);
console.log('File Stat:');
console.log('  Size:', stat.size);
console.log('  Birthtime:', stat.birthtime);
console.log('  Mtime:', stat.mtime);

const wb = xlsx.readFile(filePath);
console.log('\nWorkbook Props:', wb.Props);
console.log('Workbook Custprops:', wb.Custprops);

// Check sheet YR54 row 7 to 25 prices
const ws = wb.Sheets['YR54'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });

console.log('\nTop 5 Holdings in YR54 (Qty, Market Value in Lakhs, Implied Price per Share):');
for (let r = 6; r <= 10; r++) {
  const row = rows[r];
  const name = row[1];
  const isin = row[3];
  const qty = Number(row[5]);
  const mvLakhs = Number(row[6]);
  const mvInr = mvLakhs * 100000;
  const price = qty > 0 ? (mvInr / qty).toFixed(2) : 'N/A';
  console.log(`  Row ${r+1}: ${name} (${isin}) | Qty: ${qty} | MV: ₹${(mvLakhs/100).toFixed(2)} Cr | Implied Price: ₹${price}`);
}
