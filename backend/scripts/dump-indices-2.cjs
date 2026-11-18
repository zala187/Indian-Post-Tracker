const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function dumpIndex(file, sheetName) {
  const wb = xlsx.readFile(path.join(dir, file));
  const ws = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n======================================================================`);
  console.log(`INDEX OF ${file} (Sheet: ${sheetName})`);
  console.log(`======================================================================`);
  rows.forEach((r, i) => {
    if (r && r.length > 0 && r.some(c => c !== null && c !== undefined && c !== '')) {
      console.log(`[${i}] ${JSON.stringify(r)}`);
    }
  });
}

dumpIndex('6_sbi_all_schemes_2024_09.xlsx', 'Index');
dumpIndex('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'Index');
