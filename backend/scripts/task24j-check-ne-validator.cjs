const xlsx = require('xlsx');
const path = require('path');
const wb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = wb.Sheets['NE'];

const task24d = require('./task24d-manifest-validator.cjs');
// Let's check how task24d parsed NE
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log('Total raw rows in NE:', rows.length);
