const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const dir = path.resolve(__dirname, '../backend/data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.includes('2026_10') || f.includes('2024_10'));

console.log(`Found ${files.length} October disclosure workbooks:`);

for (const file of files) {
  const filePath = path.join(dir, file);
  try {
    const wb = xlsx.readFile(filePath, { sheetRows: 15 });
    console.log(`- ${file}: Sheets = [${wb.SheetNames.slice(0, 5).join(', ')}${wb.SheetNames.length > 5 ? '... (' + wb.SheetNames.length + ' total)' : ''}]`);
  } catch (err) {
    console.log(`- ${file}: Error reading: ${err.message}`);
  }
}
