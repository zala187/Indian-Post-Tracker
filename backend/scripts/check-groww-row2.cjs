const xlsx = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', '78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Checking Row 2 across sheets in Groww workbook:');
for (const name of wb.SheetNames.slice(0, 15)) {
  const sheet = wb.Sheets[name];
  if (!sheet['!ref']) continue;
  const b1 = sheet['B1'] ? sheet['B1'].v : '';
  const b2 = sheet['B2'] ? sheet['B2'].v : '';
  console.log(`Sheet ${name.padEnd(6)} | B1: ${String(b1).padEnd(35)} | B2: ${b2}`);
}
