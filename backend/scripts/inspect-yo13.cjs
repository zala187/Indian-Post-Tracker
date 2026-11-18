const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx'));
const s = wb.Sheets['YO13'];
const rows = xlsx.utils.sheet_to_json(s, { header: 1 });
console.log('YO13 Header rows (0 to 12):');
for (let i = 0; i < Math.min(15, rows.length); i++) {
  console.log(`Row ${i}:`, JSON.stringify(rows[i]));
}
console.log('\nTotal rows in YO13:', rows.length);
console.log('Last 5 rows:', rows.slice(-5));
