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
  console.log(`File: ${f} | Sheet: ${s} | Total Rows: ${rows.length}`);
  // print last 30 rows
  for (let i = Math.max(0, rows.length - 30); i < rows.length; i++) {
    const r = rows[i];
    if (r && r.some(c => c !== undefined && c !== null)) {
      console.log(`  Row ${i}:`, JSON.stringify(r.filter(x => x !== undefined && x !== null)));
    }
  }
}
