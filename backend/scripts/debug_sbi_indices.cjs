const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx');
const ws = wb.Sheets['SFEF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

[84, 88, 89].forEach(r => {
  console.log(`\nRow ${r}:`);
  rows[r].forEach((val, idx) => console.log(`  [${idx}] =`, val, `(type: ${typeof val})`));
});
