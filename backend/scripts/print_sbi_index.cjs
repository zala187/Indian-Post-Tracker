const xlsx = require('xlsx');

const filePath = 'backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx';
const wb = xlsx.readFile(filePath);
const indexWs = wb.Sheets['Index'];
const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
for (let i = 0; i < Math.min(25, rows.length); i++) {
  console.log(`Row ${i}:`, rows[i]);
}
