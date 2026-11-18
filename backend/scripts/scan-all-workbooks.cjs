const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));

console.log(`Found ${files.length} Excel workbooks in verified-disclosures:\n`);

for (const file of files) {
  const filePath = path.join(dir, file);
  try {
    const wb = xlsx.readFile(filePath, { bookSheets: true });
    console.log(`[${file}] -> ${wb.SheetNames.length} sheets`);
    if (wb.SheetNames.length <= 10) {
      console.log(`   Sheets: ${wb.SheetNames.join(', ')}`);
    } else {
      console.log(`   First 10 sheets: ${wb.SheetNames.slice(0, 10).join(', ')}... (total: ${wb.SheetNames.length})`);
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err.message);
  }
}
