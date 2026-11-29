const xlsx = require('xlsx');

const barodaWb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const ws41 = barodaWb.Sheets['T0ME41'];
const rows41 = xlsx.utils.sheet_to_json(ws41, { header: 1 });

for (let r = 85; r < rows41.length; r++) {
  const line = (rows41[r] || []).join(' ');
  if (line.includes('Plan') || line.includes('NAV') || line.includes('Growth') || line.includes('Direct')) {
    console.log(`Row ${r}:`, rows41[r].filter(x => x !== undefined && x !== null));
  }
}
