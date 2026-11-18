const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function inspectScheme(file, sheet, name) {
  console.log(`\n==================================================`);
  console.log(`INSPECTING: ${name}`);
  console.log(`File: ${file} | Sheet: ${sheet}`);
  console.log(`==================================================`);
  const wb = xlsx.readFile(path.join(dir, file));
  const ws = wb.Sheets[sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  for (let i = 0; i < Math.min(25, rows.length); i++) {
    const row = rows[i];
    if (row && row.length > 0 && row.some(x => x !== null && x !== undefined && x !== '')) {
      console.log(`Row ${i}: ${JSON.stringify(row.filter(x => x !== null && x !== undefined).slice(0, 8))}`);
    }
  }

  // Find totals at the end of the sheet
  console.log(`\nLast 25 rows:`);
  for (let i = Math.max(0, rows.length - 25); i < rows.length; i++) {
    const row = rows[i];
    if (row && row.length > 0 && row.some(x => x !== null && x !== undefined && x !== '')) {
      console.log(`Row ${i}: ${JSON.stringify(row.filter(x => x !== null && x !== undefined).slice(0, 8))}`);
    }
  }
}

inspectScheme('6_sbi_all_schemes_2024_09.xlsx', 'SCF', 'SBI Contra Fund');
inspectScheme('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'IP', 'Nippon India Corporate Bond Fund');
