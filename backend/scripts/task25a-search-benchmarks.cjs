const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Baroda
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
let barodaBmks = 0;
barodaWb.SheetNames.forEach(sheetName => {
  const ws = barodaWb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  rows.forEach((r, idx) => {
    const line = (r || []).join(' ');
    if (/benchmark/i.test(line)) {
      console.log(`Baroda [${sheetName}] Row ${idx}: ${line.slice(0, 100)}`);
      barodaBmks++;
    }
  });
});
console.log('Total Baroda benchmark matches:', barodaBmks);

// NIMF
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
let nimfBmks = 0;
nimfWb.SheetNames.slice(0, 15).forEach(sheetName => {
  const ws = nimfWb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  rows.forEach((r, idx) => {
    const line = (r || []).join(' ');
    if (/benchmark name/i.test(line)) {
      console.log(`NIMF [${sheetName}] Row ${idx}: ${line.slice(0, 100)}`);
      nimfBmks++;
    }
  });
});
