const path = require('path');
const XLSX = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

// 1. Check Groww sheet IB11
const wbGroww = XLSX.readFile('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const sheetGroww = wbGroww.Sheets['IB11'];
const rowsGroww = XLSX.utils.sheet_to_json(sheetGroww, { header: 1 });
console.log('Groww sheet IB11 top 5 rows:');
for (let i = 0; i < 5; i++) console.log(rowsGroww[i]);

// 2. Check Baroda sheet YR54
const wbBaroda = XLSX.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const sheetBaroda = wbBaroda.Sheets['YR54'];
const rowsBaroda = XLSX.utils.sheet_to_json(sheetBaroda, { header: 1 });
console.log('\nBaroda sheet YR54 top 5 rows:');
for (let i = 0; i < 5; i++) console.log(rowsBaroda[i]);

// 3. Check Nippon sheet K5
const wbNippon = XLSX.readFile('backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
const sheetNippon = wbNippon.Sheets['K5'];
const rowsNippon = XLSX.utils.sheet_to_json(sheetNippon, { header: 1 });
console.log('\nNippon sheet K5 top 5 rows:');
for (let i = 0; i < 5; i++) console.log(rowsNippon[i]);
