const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx');
const ws = wb.Sheets['SFEF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
for (let r = 46; r <= 79; r++) {
  if (rows[r] && rows[r].some(c => c !== undefined && c !== null)) {
    console.log(`Row ${r}:`, rows[r].filter(x => x !== undefined && x !== null));
  }
}
