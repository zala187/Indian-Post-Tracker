const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const json500 = require('../data/backups/task24_proposed_first_500.json');
const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Load workbooks
const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));

// Get all schemes for these 4 AMCs
const targetSchemes = json500.schemes.filter(s => 
  ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'].includes(s.amcCode)
);

console.log(`Total Schemes for the 4 AMCs in First 500: ${targetSchemes.length}`);

// Function to inspect Index sheet of each workbook to find official sheet code mapping
function parseIndexSheet(wb, name) {
  const indexWs = wb.Sheets['Index'] || wb.Sheets['INDEX'];
  if (!indexWs) {
    console.log(`[${name}] No Index sheet found.`);
    return [];
  }
  const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
  console.log(`[${name}] Index sheet has ${rows.length} rows.`);
  return rows;
}

const sbiIndex = parseIndexSheet(sbiWb, 'SBI');
const tataIndex = parseIndexSheet(tataWb, 'Tata');
const nimfIndex = parseIndexSheet(nimfWb, 'NIMF');
const barodaIndex = parseIndexSheet(barodaWb, 'Baroda');

// Let's print sample Index rows
console.log('\n--- Sample SBI Index rows ---');
sbiIndex.slice(0, 10).forEach(r => console.log(JSON.stringify(r)));

console.log('\n--- Sample Tata Index rows ---');
tataIndex.slice(0, 10).forEach(r => console.log(JSON.stringify(r)));

console.log('\n--- Sample NIMF Index rows ---');
nimfIndex.slice(0, 10).forEach(r => console.log(JSON.stringify(r)));

console.log('\n--- Sample Baroda Index rows ---');
barodaIndex.slice(0, 10).forEach(r => console.log(JSON.stringify(r)));
