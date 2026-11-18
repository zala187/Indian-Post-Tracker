const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Baroda
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
const bSheet = barodaWb.Sheets['T0ME02'];
const bRows = xlsx.utils.sheet_to_json(bSheet, { header: 1 });
console.log('=== Baroda T0ME02 (Mid Cap) first 10 rows ===');
bRows.slice(0, 10).forEach((r, i) => console.log(`Row ${i}:`, r.filter(c => c !== null && c !== undefined)));
console.log('=== Baroda T0ME02 (Mid Cap) last 15 rows ===');
bRows.slice(-15).forEach((r, i) => console.log(`Row ${bRows.length - 15 + i}:`, r.filter(c => c !== null && c !== undefined)));

// NIMF GF
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const gfSheet = nimfWb.Sheets['GF'];
const gfRows = xlsx.utils.sheet_to_json(gfSheet, { header: 1 });
console.log('\n=== NIMF GF (Growth Fund) first 10 rows ===');
gfRows.slice(0, 10).forEach((r, i) => console.log(`Row ${i}:`, r.filter(c => c !== null && c !== undefined)));
console.log('=== NIMF GF (Growth Fund) last 15 rows ===');
gfRows.slice(-15).forEach((r, i) => console.log(`Row ${gfRows.length - 15 + i}:`, r.filter(c => c !== null && c !== undefined)));
