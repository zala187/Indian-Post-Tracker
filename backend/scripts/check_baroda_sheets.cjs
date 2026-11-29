const xlsx = require('xlsx');

const filePath = 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls';
const wb = xlsx.readFile(filePath);

console.log(`Baroda workbook has ${wb.SheetNames.length} sheets.`);
const indexWs = wb.Sheets['Index'];
if (indexWs) {
  const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
  console.log(`Index has ${rows.length} rows.`);
  const targets = ['sdl', 'children', 'multi asset', 'income plus', 'arbitrage'];
  for (const r of rows) {
    if (!r || r.length < 3) continue;
    const name = String(r[2] || '').toLowerCase();
    for (const t of targets) {
      if (name.includes(t)) {
        console.log(`Match in Index: Sheet [${r[1]}] -> ${r[2]}`);
      }
    }
  }
}
