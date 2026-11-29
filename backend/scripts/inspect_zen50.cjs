const xlsx = require('xlsx');
const path = require('path');

const wb = xlsx.readFile('backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx');
console.log('Sheets:', wb.SheetNames);
const ws = wb.Sheets['ZEN50'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log('Total rows:', data.length);
for (let i = 0; i < 15; i++) {
  console.log(`Row ${i}:`, data[i]);
}
console.log('--- Tail rows ---');
for (let i = Math.max(0, data.length - 15); i < data.length; i++) {
  console.log(`Row ${i}:`, data[i]);
}
