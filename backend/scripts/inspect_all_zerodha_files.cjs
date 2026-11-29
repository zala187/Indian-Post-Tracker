const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

const dir = 'backend/data/verified-disclosures';
const files = fs.readdirSync(dir).filter(f => f.startsWith('49_zerodha_'));

for (const file of files) {
  const fullPath = path.join(dir, file);
  const wb = xlsx.readFile(fullPath, { sheetRows: 15 });
  console.log(`\n=== File: ${file} ===`);
  for (const sheet of wb.SheetNames) {
    const ws = wb.Sheets[sheet];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`  Sheet: ${sheet}`);
    for (let r = 0; r < Math.min(data.length, 6); r++) {
      if (data[r] && data[r].length > 0) {
        console.log(`    Row ${r}: ${JSON.stringify(data[r].slice(0, 5))}`);
      }
    }
  }
}
