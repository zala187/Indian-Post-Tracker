const path = require('path');
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const fs = require('fs');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));

console.log('Inspecting raw files in verified-disclosures:\n');

for (const file of files) {
  const filePath = path.join(dir, file);
  try {
    const wb = xlsx.readFile(filePath);
    const sheetNames = wb.SheetNames;
    const firstSheet = sheetNames[0];
    const ws = wb.Sheets[firstSheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    
    // Look for date strings in first 20 rows
    let dateFound = [];
    for (let r = 0; r < Math.min(25, rows.length); r++) {
      const row = rows[r] || [];
      for (const cell of row) {
        if (!cell) continue;
        const str = String(cell);
        if (/202[0-9]|sep|september|as on|as at/i.test(str)) {
          dateFound.push(`R${r}: ${str.trim().slice(0, 100)}`);
        }
      }
    }

    // Also check 2nd sheet if 1st sheet was Index or similar
    let secondSheetDates = [];
    if (sheetNames.length > 1) {
      const ws2 = wb.Sheets[sheetNames[1]];
      const rows2 = xlsx.utils.sheet_to_json(ws2, { header: 1 });
      for (let r = 0; r < Math.min(25, rows2.length); r++) {
        const row = rows2[r] || [];
        for (const cell of row) {
          if (!cell) continue;
          const str = String(cell);
          if (/202[0-9]|sep|september|as on|as at/i.test(str)) {
            secondSheetDates.push(`R${r}: ${str.trim().slice(0, 100)}`);
          }
        }
      }
    }
    
    console.log(`FILE: ${file}`);
    console.log(`  Total sheets: ${sheetNames.length} | Sheets: [${sheetNames[0]}, ${sheetNames[1] || ''}]`);
    console.log(`  Sheet 1 Dates:`, dateFound.slice(0, 3));
    if (secondSheetDates.length > 0) {
      console.log(`  Sheet 2 Dates:`, secondSheetDates.slice(0, 3));
    }
    console.log('');
  } catch (err) {
    console.log(`FILE: ${file} - ERROR: ${err.message}`);
  }
}
