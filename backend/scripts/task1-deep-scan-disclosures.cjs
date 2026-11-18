const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const files = [
  { name: 'PPFCF', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx' },
  { name: 'NIMF-GF', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { name: 'HDFC-MIDCAP', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx' },
  { name: 'SBI-LARGECAP', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx' },
  { name: 'HDFC-LARGECAP', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx' }
];

for (const item of files) {
  const filePath = path.join(dir, item.file);
  const wb = xlsx.readFile(filePath);
  console.log(`\n=================== ${item.name} (${item.file}) ===================`);
  console.log(`Sheet count: ${wb.SheetNames.length}, Sheets: ${wb.SheetNames.join(', ')}`);

  const sheetsToScan = item.sheet ? [item.sheet] : wb.SheetNames;
  for (const s of sheetsToScan) {
    const ws = wb.Sheets[s];
    if (!ws) continue;
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`--- Sheet: ${s} (${rows.length} rows) ---`);
    for (let r = 0; r < rows.length; r++) {
      const line = (rows[r] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
      if (/expense\s*ratio|ter|exit\s*load|fund\s*manager|managed\s*by|benchmark|total\s*expense/i.test(line)) {
        console.log(`  [Row ${r}] ${line.slice(0, 150)}`);
      }
    }
  }
}
