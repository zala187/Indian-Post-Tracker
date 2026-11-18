const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Groww index sheet
const growwWb = xlsx.readFile(path.join(dir, '78_groww_monthly_portfolio_2024_09.xlsx'));
const growwIndex = growwWb.Sheets['Index'];
if (growwIndex) {
  const rows = xlsx.utils.sheet_to_json(growwIndex, { header: 1 });
  console.log('Groww Index Sheet rows (first 20):');
  rows.slice(0, 20).forEach((r, i) => console.log(`  Row ${i}:`, r));
}

// Nippon index sheet
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const nimfIndex = nimfWb.Sheets['Index'];
if (nimfIndex) {
  const rows = xlsx.utils.sheet_to_json(nimfIndex, { header: 1 });
  console.log('\nNippon Index Sheet rows (first 20):');
  rows.slice(0, 20).forEach((r, i) => console.log(`  Row ${i}:`, r));
}
