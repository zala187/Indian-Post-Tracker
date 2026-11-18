const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const json500 = require('../data/backups/task24_proposed_first_500.json');
const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Load workbooks
console.log('Loading workbooks on disk...');
const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));

console.log(`SBI Sheet Names (${sbiWb.SheetNames.length}):`, sbiWb.SheetNames.slice(0, 10));
console.log(`Tata Sheet Names (${tataWb.SheetNames.length}):`, tataWb.SheetNames.slice(0, 10));
console.log(`NIMF Sheet Names (${nimfWb.SheetNames.length}):`, nimfWb.SheetNames.slice(0, 10));
console.log(`Baroda Sheet Names (${barodaWb.SheetNames.length}):`, barodaWb.SheetNames.slice(0, 10));

// Extract 114 unverified schemes
const unverified114 = json500.schemes.filter(s => 
  ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'].includes(s.amcCode) &&
  s.portfolioStatus !== 'PORTFOLIO_VERIFIED'
);

console.log(`\nTotal Unverified Candidate Schemes for Batch 1: ${unverified114.length}`);

// Let's inspect the schemes
const sbiSchemes = unverified114.filter(s => s.amcCode === 'sbi-mf');
const tataSchemes = unverified114.filter(s => s.amcCode === 'tata-mf');
const nimfSchemes = unverified114.filter(s => s.amcCode === 'nippon-mf');
const barodaSchemes = unverified114.filter(s => s.amcCode === 'baroda-bnp-paribas-mf');

console.log(`  - SBI: ${sbiSchemes.length}`);
console.log(`  - Tata: ${tataSchemes.length}`);
console.log(`  - Nippon India: ${nimfSchemes.length}`);
console.log(`  - Baroda BNP Paribas: ${barodaSchemes.length}`);
