const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const files = [
  'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
  'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
  'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
  'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
  'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
  'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx',
  '62_capitalmind_cmflexi_2024_09.xlsx'
];

files.forEach(f => {
  const wb = xlsx.readFile(path.join(dir, f));
  wb.SheetNames.forEach(s => {
    const ws = wb.Sheets[s];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    rows.forEach((r, idx) => {
      const line = (r || []).join(' ');
      if (/fund manager|managed by|portfolio manager/i.test(line)) {
        console.log(`[${f} -> ${s}] Row ${idx}: ${line.slice(0, 100)}`);
      }
    });
  });
});
