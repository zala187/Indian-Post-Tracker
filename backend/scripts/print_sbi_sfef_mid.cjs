const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx');
const ws = wb.Sheets['SFEF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
for (let r = 30; r <= 45; r++) {
  console.log(`Row ${r}:`, rows[r]);
}
