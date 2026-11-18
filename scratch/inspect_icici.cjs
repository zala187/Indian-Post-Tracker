const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/5_icici_baf_2024_10.xlsx');
console.log('Sheets in 5_icici_baf_2024_10.xlsx:', wb.SheetNames);
const ws = wb.Sheets[wb.SheetNames[0]];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log('Total rows:', rows.length);
for (let i = 0; i < Math.min(25, rows.length); i++) {
  if (rows[i] && rows[i].length) {
    console.log(`Row ${i+1}:`, rows[i]);
  }
}
