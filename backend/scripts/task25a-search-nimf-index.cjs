const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = nimfWb.Sheets['Index'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Searching NIMF Index:');
const keywords = ['flexi', 'money', 'arbitrage', 'multi asset'];
rows.forEach((r, idx) => {
  const line = (r || []).join(' ');
  keywords.forEach(kw => {
    if (new RegExp(kw, 'i').test(line)) {
      console.log(`Row ${idx}: Sheet=${r[0]} | ${r[1]}`);
    }
  });
});
