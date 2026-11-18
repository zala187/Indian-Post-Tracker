const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Baroda Index
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
const barodaWs = barodaWb.Sheets['Index'];
const bRows = xlsx.utils.sheet_to_json(barodaWs, { header: 1 });
console.log('=== Baroda Index Header ===');
console.log(bRows[0]);
console.log('Total rows in Baroda Index:', bRows.length);
console.log('Sample rows:');
bRows.slice(1, 6).forEach(r => console.log(r));

// NIMF Index
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const nimfWs = nimfWb.Sheets['Index'];
const nRows = xlsx.utils.sheet_to_json(nimfWs, { header: 1 });
console.log('\n=== NIMF Index Header ===');
console.log(nRows[0]);
console.log('Total rows in NIMF Index:', nRows.length);
console.log('Sample rows:');
nRows.slice(0, 10).forEach(r => console.log(r));
