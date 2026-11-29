const xlsx = require('xlsx');

const sbiFiles = [
  { name: 'SBI Focused Fund', file: 'backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SFEF' },
  { name: 'SBI Large Cap Fund', file: 'backend/data/verified-disclosures/sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP' },
  { name: 'SBI Large and Midcap Fund', file: 'backend/data/verified-disclosures/sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SLMF' }
];

for (const sf of sbiFiles) {
  const wb = xlsx.readFile(sf.file);
  const ws = wb.Sheets[sf.sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n========================================`);
  console.log(`File: ${sf.name} (${sf.sheet}) -> Total Rows: ${rows.length}`);

  // Find totals
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;
    const line = row.filter(x => x !== undefined && x !== null).join(' | ');
    if (line.includes('Total') || line.includes('Net Current Assets') || line.includes('Grand Total') || line.includes('Net Assets') || line.includes('TREPS')) {
      if (line.includes('Rs.') || line.includes('%') || row.some(c => typeof c === 'number')) {
        console.log(`  Row ${r}:`, row.filter(x => x !== undefined && x !== null));
      }
    }
  }
}
