const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const dir = path.resolve('backend/data/verified-disclosures');
const files = [
  '62_capitalmind_cmflexi_2024_09.xlsx',
  '93_monarch_overnight_2024_09.xls',
  '69_baroda_bnpparibas_2024_09.xls'
];

files.forEach(f => {
  const filePath = path.join(dir, f);
  if (!fs.existsSync(filePath)) return;
  console.log(`\n=== Checking ${f} ===`);
  const wb = xlsx.readFile(filePath);
  console.log(`Sheets: ${wb.SheetNames.slice(0, 5).join(', ')}`);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  for (let r = 0; r < rows.length; r++) {
    const line = (rows[r] || []).join(' ');
    if (/benchmark|fund manager|exit load|ter|expense/i.test(line)) {
      console.log(`  [R${r}] ${line.slice(0, 120)}`);
    }
  }
});
