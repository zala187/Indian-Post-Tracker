const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = nimfWb.Sheets['Index'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('=== ALL NIMF INDEX SHEETS ===');
rows.forEach((r, idx) => {
  if (r && r[0] && r[1]) {
    console.log(`Sheet: ${r[0].padEnd(6)} | ${r[1].slice(0, 80).replace(/\r?\n/g, ' ')}`);
  }
});
