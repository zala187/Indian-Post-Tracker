const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function checkFileDates(file) {
  const filePath = path.join(dir, file);
  console.log(`\n==================================================`);
  console.log(`INSPECTING: ${file}`);
  console.log(`==================================================`);
  const wb = xlsx.readFile(filePath);
  console.log('Props:', wb.Props);

  for (let s of wb.SheetNames.slice(0, 5)) {
    const ws = wb.Sheets[s];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`\nSheet: "${s}"`);
    for (let r = 0; r < Math.min(10, rows.length); r++) {
      const row = rows[r];
      if (row && row.some(c => /202[0-9]|sep|as on|statement/i.test(String(c)))) {
        console.log(`  Row ${r}: ${JSON.stringify(row)}`);
      }
    }
    // Check end rows
    for (let r = Math.max(0, rows.length - 10); r < rows.length; r++) {
      const row = rows[r];
      if (row && row.some(c => /202[0-9]|sep|30/i.test(String(c)))) {
        console.log(`  Row ${r}: ${JSON.stringify(row)}`);
      }
    }
  }
}

checkFileDates('6_sbi_all_schemes_2024_09.xlsx');
checkFileDates('69_baroda_bnpparibas_2024_09.xls');
