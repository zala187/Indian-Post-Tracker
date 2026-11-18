const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const wb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));

console.log('Inspecting 69_baroda_bnpparibas_2024_09.xls sheets:');
for (const s of ['T0ME19', 'T0ME02', 'T0ME04', 'T0ME05', 'T0ME25', 'T0ME38']) {
  const ws = wb.Sheets[s];
  if (!ws) continue;
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\nSheet: ${s} (Rows: ${rows.length})`);
  rows.forEach((r, i) => {
    if (r && r.some(c => String(c).includes('2024') || String(c).includes('2026') || String(c).includes('September'))) {
      const matches = r.filter(c => String(c).includes('2024') || String(c).includes('2026') || String(c).includes('September'));
      console.log(`  Row ${i}: ${JSON.stringify(matches)}`);
    }
  });
}
