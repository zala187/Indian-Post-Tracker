const xlsx = require('xlsx');
const wb = xlsx.readFile('./backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
const sheet = wb.Sheets['SLMF'];
const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
for (let i = 0; i < 20; i++) {
  console.log(`Row ${i+1}:`, data[i]);
}
