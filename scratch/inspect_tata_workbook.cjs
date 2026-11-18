const path = require('path');
const XLSX = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = 'backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx';
console.log('Reading:', filePath);
const wb = XLSX.readFile(filePath);
console.log('Sheet names count:', wb.SheetNames.length);

// Look for sheets that match TFRSTF or Liquid
wb.SheetNames.forEach((s, idx) => {
  if (s.toLowerCase().includes('tfrstf') || s.toLowerCase().includes('liquid')) {
    console.log(`Matching sheet [${idx}]: "${s}"`);
  }
});

const targetSheetName = wb.SheetNames.find(s => s.toLowerCase().includes('tfrstf') || s.toLowerCase().includes('liquid'));
console.log('Target sheet name:', targetSheetName);

const sheet = wb.Sheets[targetSheetName || wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
console.log(`\nTotal rows in sheet "${targetSheetName}": ${rows.length}`);
console.log('\nTop 15 rows of sheet:');
for (let i = 0; i < Math.min(15, rows.length); i++) {
  console.log(`Row ${i+1}:`, rows[i]);
}

// Find rows mentioning Total, AUM, Net Assets, Repo, Liabilities
console.log('\nScanning for Total / Net Assets / Repo / Liabilities rows:');
rows.forEach((r, idx) => {
  const rowStr = JSON.stringify(r);
  if (rowStr.toLowerCase().includes('net assets') || rowStr.toLowerCase().includes('aum') || rowStr.toLowerCase().includes('total') || rowStr.toLowerCase().includes('repo') || rowStr.toLowerCase().includes('current assets')) {
    console.log(`Row ${idx+1}:`, r);
  }
});
