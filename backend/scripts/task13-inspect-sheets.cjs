const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

function inspectGroww() {
  console.log('\n=================== GROWW LARGE CAP (IB01) ===================');
  const filePath = path.join(disclosuresDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['IB01'];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log('Total rows in IB01:', data.length);
  for (let i = 0; i < Math.min(15, data.length); i++) {
    console.log(`Row ${i}:`, JSON.stringify(data[i]));
  }
  // Check bottom rows
  console.log('Last 10 rows:');
  for (let i = Math.max(0, data.length - 10); i < data.length; i++) {
    console.log(`Row ${i}:`, JSON.stringify(data[i]));
  }
}

function inspectBaroda() {
  console.log('\n=================== BARODA BNP PARIBAS MID CAP (T0ME02) ===================');
  const filePath = path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['T0ME02'];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log('Total rows in T0ME02:', data.length);
  for (let i = 0; i < Math.min(15, data.length); i++) {
    console.log(`Row ${i}:`, JSON.stringify(data[i]));
  }
  // Check bottom rows
  console.log('Last 10 rows:');
  for (let i = Math.max(0, data.length - 10); i < data.length; i++) {
    console.log(`Row ${i}:`, JSON.stringify(data[i]));
  }
}

function inspectNipponSheets() {
  console.log('\n=================== NIPPON SHEETS ===================');
  const filePath = path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const wb = xlsx.readFile(filePath);
  const targetSheets = ['PH', 'PS', 'ME', 'SE', 'LE'];
  
  for (const sName of targetSheets) {
    const sheet = wb.Sheets[sName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    console.log(`\n--- Sheet ${sName} (Total rows: ${data.length}) ---`);
    for (let i = 0; i < Math.min(8, data.length); i++) {
      console.log(`  Row ${i}:`, JSON.stringify(data[i]));
    }
    console.log('  Last 5 rows:');
    for (let i = Math.max(0, data.length - 5); i < data.length; i++) {
      console.log(`  Row ${i}:`, JSON.stringify(data[i]));
    }
  }
}

inspectGroww();
inspectBaroda();
inspectNipponSheets();
