const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const wb = xlsx.readFile(filePath);

console.log('Sheet Names in workbook:', wb.SheetNames.length);
console.log('Does sheet YR54 exist?', wb.SheetNames.includes('YR54'));

const ws = wb.Sheets['YR54'];
if (!ws) {
  console.log('YR54 not found!');
  process.exit(1);
}

// Print range
console.log('Sheet range:', ws['!ref']);

// Inspect all non-empty cells in the first 25 rows
console.log('\n=== FIRST 25 ROWS (Header / Metadata) ===');
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
for (let r = 0; r < Math.min(rows.length, 25); r++) {
  const nonEmpties = [];
  for (let c = 0; c < rows[r].length; c++) {
    if (rows[r][c] !== '') {
      const colLetter = xlsx.utils.encode_col(c);
      const cellRef = `${colLetter}${r + 1}`;
      nonEmpties.push(`[${cellRef}] "${rows[r][c]}"`);
    }
  }
  if (nonEmpties.length > 0) {
    console.log(`Row ${r + 1}: ${nonEmpties.join(', ')}`);
  }
}

// Inspect cells matching date patterns anywhere in YR54
console.log('\n=== DATE / YEAR SEARCH ACROSS ENTIRE YR54 ===');
for (let r = 0; r < rows.length; r++) {
  for (let c = 0; c < rows[r].length; c++) {
    const val = String(rows[r][c]);
    if (/202[0-9]|september|sep|as on|as at|date/i.test(val)) {
      const colLetter = xlsx.utils.encode_col(c);
      const cellRef = `${colLetter}${r + 1}`;
      console.log(`Cell ${cellRef} (Row ${r + 1}, Col ${c + 1}): "${val}"`);
    }
  }
}

// Check other sheets in the workbook for date headers
console.log('\n=== CHECKING FIRST 3 SHEETS AND LAST 3 SHEETS FOR DATES ===');
const sampleSheets = [wb.SheetNames[0], wb.SheetNames[1], 'YR54', wb.SheetNames[wb.SheetNames.length - 1]];
for (const sName of sampleSheets) {
  const s = wb.Sheets[sName];
  if (!s) continue;
  const sRows = xlsx.utils.sheet_to_json(s, { header: 1, defval: '' });
  console.log(`\nSheet [${sName}] top 5 rows:`);
  for (let r = 0; r < Math.min(sRows.length, 5); r++) {
    const nonEmpties = sRows[r].filter(c => c !== '');
    if (nonEmpties.length > 0) console.log(`  Row ${r + 1}: ${JSON.stringify(nonEmpties)}`);
  }
}
