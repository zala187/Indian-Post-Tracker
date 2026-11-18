const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const pilots = [
  { name: 'Motilal Oswal Nasdaq 100 FoF', file: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx', sheet: 'YO13' },
  { name: 'Tata Digital India Fund', file: '71_tata_all_schemes_2024_09.xlsx', sheet: 'TDIF' },
  { name: 'SBI Contra Fund', file: '6_sbi_all_schemes_2024_09.xlsx', sheet: 'SCF' },
  { name: 'Nippon India Corporate Bond Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP' },
  { name: 'Baroda BNP Paribas Aggressive Hybrid Fund', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME19' },
];

for (const p of pilots) {
  console.log(`\n==================================================`);
  console.log(`PILOT: ${p.name}`);
  console.log(`File: ${p.file} | Sheet: ${p.sheet}`);
  console.log(`==================================================`);
  const wb = xlsx.readFile(path.join(dir, p.file));
  const ws = wb.Sheets[p.sheet];
  if (!ws) {
    console.log(`ERROR: Sheet not found! Available sheets sample: ${wb.SheetNames.slice(0, 10).join(', ')}`);
    continue;
  }
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`Total rows: ${rows.length}`);
  for (let i = 0; i < Math.min(18, rows.length); i++) {
    const row = rows[i];
    if (row && row.length > 0 && row.some(x => x !== null && x !== undefined && x !== '')) {
      console.log(`Row ${i}: ${JSON.stringify(row.filter(x => x !== null && x !== undefined).slice(0, 8))}`);
    }
  }
  // Search for keywords like Total, AUM, Net Assets, Cash, NAV
  console.log(`\n--- Looking for Summary / Total / AUM rows ---`);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    const text = row.map(x => String(x || '').trim()).join(' ').toLowerCase();
    if (text.includes('net assets') || text.includes('total') || text.includes('aum') || text.includes('grand total') || text.includes('net current assets') || text.includes('treps')) {
      console.log(`Row ${i}: ${JSON.stringify(row.filter(x => x !== null && x !== undefined).slice(0, 8))}`);
    }
  }
}
