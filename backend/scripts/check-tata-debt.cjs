const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const ws = wb.Sheets['Index'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Searching for Dynamic, Medium, Income in Tata Index:');
rows.forEach((r, i) => {
  if (r && r.length > 2) {
    const text = String(r[2] || '').toLowerCase();
    if (text.includes('dynamic') || text.includes('medium') || text.includes('income')) {
      console.log(`[Row ${i}] Sheet: ${r[1]} | Name: ${r[2]}`);
    }
  }
});
