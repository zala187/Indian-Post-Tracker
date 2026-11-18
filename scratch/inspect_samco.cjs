const xlsx = require('xlsx');

const wb = xlsx.readFile('scratch/samco_overnight.xlsx');
console.log('Sheets in Samco file:', wb.SheetNames);
const s0 = wb.Sheets[wb.SheetNames[0]];
for (let r = 0; r < 12; r++) {
  let row = [];
  for (let c = 0; c < 8; c++) {
    const addr = xlsx.utils.encode_cell({r, c});
    if (s0[addr]) row.push(s0[addr].v);
  }
  if (row.length) console.log(`Row ${r+1}:`, row);
}
