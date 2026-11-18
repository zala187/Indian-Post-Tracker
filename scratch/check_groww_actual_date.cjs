const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(file);

console.log('Workbook Props:', wb.Props);
console.log('Workbook Custprops:', wb.Custprops);

const s1 = wb.Sheets['IB01'];
const data1 = xlsx.utils.sheet_to_json(s1, { header: 1, defval: '' });
console.log('Sheet IB01 Row 1-3:', data1.slice(0, 3));

const s58 = wb.Sheets['IB58'];
const data58 = xlsx.utils.sheet_to_json(s58, { header: 1, defval: '' });
console.log('Sheet IB58 Row 1-3:', data58.slice(0, 3));
