const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const wb = xlsx.readFile(filePath);
console.log('Sheet [YR54] inspection:');
const ws = wb.Sheets['YR54'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log(`Total rows in YR54: ${rows.length}`);

// Find AUM / Grand Total rows
for (let r = 0; r < rows.length; r++) {
  const line = (rows[r] || []).join(' ');
  if (/grand total|total net assets|aum|net assets/i.test(line)) {
    console.log(`Row ${r}:`, JSON.stringify(rows[r].filter(c => c !== '')));
  }
}

// Print rows 90 to 110
console.log('\nRows 95 to 110:');
for (let r = 95; r < Math.min(rows.length, 110); r++) {
  const line = (rows[r] || []).filter(c => c !== '');
  if (line.length > 0) console.log(`Row ${r}:`, JSON.stringify(line));
}
