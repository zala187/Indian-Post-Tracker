const xlsx = require('xlsx');

const files = [
  'backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
  'backend/data/verified-disclosures/sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
  'backend/data/verified-disclosures/sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx'
];

for (const f of files) {
  const wb = xlsx.readFile(f);
  const s = wb.SheetNames[0];
  const ws = wb.Sheets[s];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n========================================`);
  console.log(`File: ${f} | Sheet: ${s} | Rows: ${rows.length}`);
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    if (rows[i] && rows[i].some(c => c !== undefined && c !== null)) {
      console.log(`  Row ${i}:`, JSON.stringify(rows[i].filter(x => x !== undefined && x !== null).slice(0, 8)));
    }
  }
}
