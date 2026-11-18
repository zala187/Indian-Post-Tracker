const xlsx = require('../backend/node_modules/xlsx');
const fs = require('fs');
const path = require('path');

const dir = path.resolve('backend/data/verified-disclosures');
const files = fs.readdirSync(dir);

console.log('=== SCANNING VERIFIED DISCLOSURES FOR FINANCIAL METADATA ===');

for (const file of files) {
  if (!file.endsWith('.xlsx') && !file.endsWith('.xls')) continue;
  try {
    const wb = xlsx.readFile(path.join(dir, file));
    const hits = [];
    wb.SheetNames.forEach(sheetName => {
      const ws = wb.Sheets[sheetName];
      // Only sample sheets or small scan
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
      for (let r = 0; r < rows.length; r++) {
        const line = (rows[r] || []).join(' ');
        if (/fund manager|fund-manager|portfolio manager/i.test(line)) {
          hits.push(`[${sheetName}:R${r}] Mgr: ${line.slice(0, 100)}`);
        }
        if (/exit load|exit-load/i.test(line)) {
          hits.push(`[${sheetName}:R${r}] Exit: ${line.slice(0, 100)}`);
        }
        if (/benchmark riskometer|tier i benchmark|scheme bench mark/i.test(line)) {
          hits.push(`[${sheetName}:R${r}] Bench: ${line.slice(0, 100)}`);
        }
      }
    });
    if (hits.length > 0) {
      console.log(`\nFile: ${file} (Hits: ${hits.length})`);
      hits.slice(0, 8).forEach(h => console.log('  ', h));
    }
  } catch (err) {
    // ignore read errors on large or corrupted files
  }
}
