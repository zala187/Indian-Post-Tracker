const xlsx = require('xlsx');

const wb = xlsx.readFile('scratch/dsp_debt_oct_2026.xlsx');
console.log('Total worksheets in DSP workbook:', wb.SheetNames.length);
console.log('Sheet names:', wb.SheetNames);

for (const name of wb.SheetNames.slice(0, 3)) {
  console.log(`\n--- Sheet: ${name} ---`);
  const ws = wb.Sheets[name];
  for (let r = 0; r < 10; r++) {
    let row = [];
    for (let c = 0; c < 8; c++) {
      const addr = xlsx.utils.encode_cell({r, c});
      if (ws[addr]) row.push(ws[addr].v);
    }
    if (row.length) console.log(`Row ${r+1}:`, row);
  }
}
