const xlsx = require('xlsx');
const path = require('path');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function dumpIndex(fileName) {
  const filePath = path.join(dir, fileName);
  const wb = xlsx.readFile(filePath);
  const indexSheetName = wb.SheetNames.find(n => n.toLowerCase() === 'index') || wb.SheetNames[0];
  const sheet = wb.Sheets[indexSheetName];
  if (!sheet) {
    console.log(`[${fileName}] No sheet found.`);
    return;
  }
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });
  console.log(`\n======================================================`);
  console.log(`[${fileName}] Index Sheet: "${indexSheetName}" (${rows.length} rows)`);
  console.log(`======================================================`);
  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    if (rows[i] && rows[i].length) {
      console.log(`Row ${i + 1}:`, JSON.stringify(rows[i]));
    }
  }
}

dumpIndex('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
dumpIndex('69_baroda_bnpparibas_2024_09.xls');
dumpIndex('78_groww_monthly_portfolio_2024_09.xlsx');
dumpIndex('6_sbi_all_schemes_2024_09.xlsx');
dumpIndex('71_tata_all_schemes_2024_09.xlsx');
