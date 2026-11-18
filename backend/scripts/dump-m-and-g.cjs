const xlsx = require('xlsx');
const path = require('path');

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const wbM = xlsx.readFile(path.join(disclosuresDir, '93_monarch_overnight_2024_09.xls'));
const sM = wbM.Sheets['MNOVNFD'];
const rowsM = xlsx.utils.sheet_to_json(sM, { header: 1, raw: true });
console.log('=== Monarch rows (sample) ===');
for (let i = 0; i < Math.min(rowsM.length, 25); i++) {
  if (rowsM[i] && rowsM[i].length) console.log(`Row ${i + 1}:`, JSON.stringify(rowsM[i]));
}

const wbG = xlsx.readFile(path.join(disclosuresDir, '78_groww_monthly_portfolio_2024_09.xlsx'));
const sG = wbG.Sheets['IB22'];
const rowsG = xlsx.utils.sheet_to_json(sG, { header: 1, raw: true });
console.log('\n=== Groww IB22 rows (sample) ===');
for (let i = 0; i < Math.min(rowsG.length, 35); i++) {
  if (rowsG[i] && rowsG[i].length) console.log(`Row ${i + 1}:`, JSON.stringify(rowsG[i]));
}
