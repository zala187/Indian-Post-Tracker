const xlsx = require('xlsx');
const path = require('path');

const wb = xlsx.readFile('./backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');

function inspectRows(sheetName) {
  const sheet = wb.Sheets[sheetName];
  if (!sheet) {
    console.log('Sheet not found:', sheetName);
    return;
  }
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log(`\n=== SHEET: ${sheetName} (Rows: ${data.length}) ===`);
  // Look for rows around cash, treps, net receivables, sub total, grand total
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const rowStr = JSON.stringify(row || '');
    if (/treps|repo|cash|receivable|payable|net current|grand total|sub total/i.test(rowStr)) {
      console.log(`Row ${i + 1}:`, row);
    }
  }
}

inspectRows('T0ME25'); // Flexi Cap
inspectRows('T0ME20'); // Focused
inspectRows('T0ME04'); // Large Cap
inspectRows('GF'); // Nippon Growth Mid Cap in NIMF
