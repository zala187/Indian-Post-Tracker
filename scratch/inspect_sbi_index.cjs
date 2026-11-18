const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx'));
const ws = wb.Sheets['Index'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log('Index sheet rows:', data.length);
for (let i = 0; i < Math.min(data.length, 30); i++) {
  console.log(`Row ${i+1}:`, data[i]);
}
