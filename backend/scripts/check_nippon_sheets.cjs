const xlsx = require('xlsx');

const filePath = 'backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls';
const wb = xlsx.readFile(filePath);
console.log(`Nippon workbook has ${wb.SheetNames.length} sheets.`);

const indexWs = wb.Sheets['Index'];
if (indexWs) {
  const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
  console.log(`Index has ${rows.length} rows.`);
  for (let i = 0; i < Math.min(25, rows.length); i++) {
    console.log(`Row ${i}:`, rows[i]);
  }
}
