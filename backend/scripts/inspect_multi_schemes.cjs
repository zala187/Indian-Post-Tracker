const xlsx = require('xlsx');
const path = require('path');

const dir = path.join(__dirname, '../data/verified-disclosures');

const files = [
  '6_sbi_all_schemes_2024_09.xlsx',
  '71_tata_all_schemes_2024_09.xlsx',
  '78_groww_monthly_portfolio_2024_09.xlsx'
];

for (const f of files) {
  const p = path.join(dir, f);
  const wb = xlsx.readFile(p, { bookSheets: true });
  console.log(`\n=== File: ${f} ===`);
  console.log(`Sheet count: ${wb.SheetNames.length}`);
  console.log('Sheets sample:', wb.SheetNames.slice(0, 10));
}
