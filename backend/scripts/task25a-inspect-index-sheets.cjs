const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function checkIndex(file) {
  console.log(`=== Index Sheet of ${file} ===`);
  const wb = xlsx.readFile(path.join(dir, file));
  const ws = wb.Sheets['Index'] || wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    console.log(`Row ${i}:`, rows[i]);
  }
  console.log('');
}

checkIndex('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
checkIndex('69_baroda_bnpparibas_2024_09.xls');
checkIndex('6_sbi_all_schemes_2024_09.xlsx');
checkIndex('PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
