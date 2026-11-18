const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const ws = wb.Sheets['YR54'];

console.log('--- Inspecting rows 95 to 115 in Sheet YR54 ---');

for (let r = 95; r <= 115; r++) {
  let rowObj = {};
  for (let c = 0; c <= 8; c++) {
    const colLetter = xlsx.utils.encode_col(c);
    const addr = `${colLetter}${r + 1}`;
    const cell = ws[addr];
    if (cell && cell.v !== undefined && cell.v !== '') {
      rowObj[colLetter] = cell.v;
    }
  }
  if (Object.keys(rowObj).length > 0) {
    console.log(`Row ${r + 1}:`, JSON.stringify(rowObj));
  }
}
