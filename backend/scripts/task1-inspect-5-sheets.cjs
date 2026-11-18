const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const schemes = [
  { code: '122639', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPFCF' },
  { code: '118668', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { code: '118989', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: 'MIDCAP' },
  { code: '119598', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP' },
  { code: '119018', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: 'HDFCT2' }
];

schemes.forEach(sc => {
  const filePath = path.join(dir, sc.file);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets[sc.sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  console.log(`\n=== SCHEME ${sc.code} (${sc.file} -> ${sc.sheet}) ===`);
  console.log(`Total rows: ${rows.length}`);

  // Find date
  for (let r = 0; r < Math.min(10, rows.length); r++) {
    const line = (rows[r] || []).join(' ');
    if (/as on|portfolio as/i.test(line)) {
      console.log(`  Date line [Row ${r}]: ${line.trim()}`);
    }
  }

  // Find Grand Total / AUM
  for (let r = 0; r < rows.length; r++) {
    const line = (rows[r] || []).join(' | ');
    if (/grand total|total net assets/i.test(line)) {
      console.log(`  Grand Total line [Row ${r}]: ${line.slice(0, 120)}`);
    }
  }

  // Find Benchmark
  for (let r = 0; r < rows.length; r++) {
    const line = (rows[r] || []).join(' | ');
    if (/benchmark name|riskometer based on.*benchmark/i.test(line)) {
      console.log(`  Benchmark line [Row ${r}]: ${line.slice(0, 120)}`);
    }
  }
});
