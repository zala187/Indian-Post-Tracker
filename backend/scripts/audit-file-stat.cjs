const fs = require('fs');
const path = require('path');

const files = [
  '69_baroda_bnpparibas_2024_09.xls',
  '78_groww_monthly_portfolio_2024_09.xlsx',
  '93_monarch_overnight_2024_09.xls',
  '62_capitalmind_cmflexi_2024_09.xlsx',
  '6_sbi_all_schemes_2024_09.xlsx',
  '71_tata_all_schemes_2024_09.xlsx',
  'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
];

const dir = path.resolve(__dirname, '../data/verified-disclosures');

console.log('File Metadata Forensic Inspection:\n');
for (const f of files) {
  const p = path.join(dir, f);
  const stat = fs.statSync(p);
  console.log(`FILE: ${f}`);
  console.log(`  Size:       ${stat.size} bytes`);
  console.log(`  Birthtime:  ${stat.birthtime.toISOString()}`);
  console.log(`  Modified:   ${stat.mtime.toISOString()}`);
  console.log('');
}
