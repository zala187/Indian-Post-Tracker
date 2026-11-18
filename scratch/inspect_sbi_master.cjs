const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx'));
console.log('Sheets in 6_sbi_all_schemes_2024_09.xlsx:', wb.SheetNames);

for (const sName of wb.SheetNames) {
  if (sName.toLowerCase().includes('risk') || sName.toLowerCase().includes('bench') || sName.toLowerCase().includes('scheme')) {
    console.log('Potential benchmark sheet:', sName);
  }
}
