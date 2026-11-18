const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.resolve('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
console.log('Exists:', fs.existsSync(filePath));

const wb = xlsx.readFile(filePath);
console.log('Sheet names (first 15):', wb.SheetNames.slice(0, 15));
console.log('Total sheet names:', wb.SheetNames.length);

// Inspect the first sheet or master sheet
const firstSheetName = wb.SheetNames[0];
const ws = wb.Sheets[firstSheetName];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log(`\nSheet [${firstSheetName}] top 10 rows:`);
for (let r = 0; r < Math.min(rows.length, 10); r++) {
  console.log(`Row ${r}:`, JSON.stringify(rows[r].filter(c => c !== '')));
}

// Check other sheets for date mentions
console.log('\n--- Checking dates across sheets ---');
for (const sName of wb.SheetNames.slice(0, 5)) {
  const sheet = wb.Sheets[sName];
  const sRows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  for (let r = 0; r < Math.min(sRows.length, 10); r++) {
    const line = (sRows[r] || []).join(' ');
    if (/as on|as at|portfolio as on|date|2024|2025|2026/i.test(line)) {
      console.log(`Sheet [${sName}] Row ${r}:`, line.trim());
    }
  }
}
