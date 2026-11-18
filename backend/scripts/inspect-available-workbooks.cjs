const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir);

console.log('=== DISCOVERY OF WORKBOOKS IN verified-disclosures ===\n');

files.forEach(f => {
  if (f.endsWith('.xlsx') || f.endsWith('.xls')) {
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    try {
      const wb = xlsx.readFile(full);
      console.log(`[FILE] ${f} (${stat.size.toLocaleString()} bytes)`);
      console.log(`  Sheets (${wb.SheetNames.length}):`, wb.SheetNames.slice(0, 15).join(', '), wb.SheetNames.length > 15 ? `... (+${wb.SheetNames.length - 15} more)` : '');
    } catch (e) {
      console.log(`[FILE] ${f}: Error reading workbook - ${e.message}`);
    }
  }
});
