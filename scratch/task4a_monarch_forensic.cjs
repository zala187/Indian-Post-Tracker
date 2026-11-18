const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/93_monarch_overnight_2024_09.xls');
const stat = fs.statSync(filePath);
const wb = xlsx.readFile(filePath);

console.log('File:', filePath);
console.log('Size:', stat.size, 'bytes');
console.log('Sheets:', wb.SheetNames);

const sheet = wb.Sheets['MNOVNFD'];
console.log('\n--- KEY CELLS IN MNOVNFD ---');
const cellRefs = ['C2', 'C3', 'C7', 'C8', 'C9', 'D9', 'G9', 'H9', 'B13', 'C13', 'D13', 'G13', 'H13', 'B14', 'C14', 'D14', 'G14', 'H14', 'C18', 'D18', 'G19', 'H19', 'C21', 'G21', 'H21', 'D31', 'E31', 'C60'];

for (const ref of cellRefs) {
  const cell = sheet[ref];
  console.log(`${ref}: ${cell ? JSON.stringify(cell.v) : 'EMPTY'}`);
}
