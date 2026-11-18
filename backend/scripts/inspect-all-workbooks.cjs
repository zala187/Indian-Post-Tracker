const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xls') || f.endsWith('.xlsx'));

console.log('Found ' + files.length + ' Excel workbooks.');

for (const file of files) {
  try {
    const filePath = path.join(dir, file);
    const wb = xlsx.readFile(filePath, { bookSheets: true });
    console.log(`${file} (${wb.SheetNames.length} sheets):`);
    console.log(`   Sample sheets: ${wb.SheetNames.slice(0, 8).join(', ')}${wb.SheetNames.length > 8 ? ' ...' : ''}`);
  } catch (e) {
    console.log(`${file} => Error: ${e.message}`);
  }
}
