const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
if (fs.existsSync(file)) {
  const wb = xlsx.readFile(file);
  console.log('Groww workbook sheet names:', wb.SheetNames.slice(0, 20));
  console.log('Total sheets:', wb.SheetNames.length);
} else {
  console.log('Groww file does not exist at that path.');
}
