const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const wb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = wb.Sheets['NE'];

// Read the exact parseSheetHoldings from task24d-manifest-validator.cjs
const content = fs.readFileSync(path.resolve(__dirname, './task24d-manifest-validator.cjs'), 'utf8');
eval(content.substring(content.indexOf('function parseSheetHoldings'), content.indexOf('function validateSchemeAgainstDatabase')));

const holdings = parseSheetHoldings(ws, 'nippon-mf');
console.log('Total holdings parsed by task24d for NE:', holdings.length);
const cashRows = holdings.filter(h => h.assetType === 'CASH_EQUIVALENT');
console.log('Cash rows parsed by task24d for NE:', cashRows);
