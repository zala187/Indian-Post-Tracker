const xlsx = require('xlsx');

const filePath = 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls';
const wb = xlsx.readFile(filePath);

const sheets = ['T0ME41', 'T0ME43', 'T0ME44'];
for (const s of sheets) {
  const ws = wb.Sheets[s];
  console.log(`\n========================================`);
  console.log(`Sheet: ${s}`);
  if (!ws) {
    console.log('Sheet NOT FOUND!');
    continue;
  }
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`Total rows: ${rows.length}`);
  for (let i = 0; i < Math.min(20, rows.length); i++) {
    const r = rows[i];
    if (r && r.some(c => c !== undefined && c !== null)) {
      console.log(`  Row ${i}:`, JSON.stringify(r.filter(x => x !== undefined && x !== null).slice(0, 8)));
    }
  }
}
