const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

function sha256(filePath) {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function inspectMonarch() {
  const fileName = '93_monarch_overnight_2024_09.xls';
  const filePath = path.join(disclosuresDir, fileName);
  const stats = fs.statSync(filePath);
  const hash = sha256(filePath);

  const wb = xlsx.readFile(filePath);
  const sheetName = 'MNOVNFD';
  const sheet = wb.Sheets[sheetName];

  // Inspect specific cells
  // Cell C7: Scheme Name
  // Cell C8: Reporting date
  console.log('=== 1. MONARCH OVERNIGHT FUND ===');
  console.log('File Name:', fileName);
  console.log('File Path:', filePath);
  console.log('File Size:', stats.size, 'bytes');
  console.log('SHA-256:', hash);
  console.log('Worksheet:', sheetName);

  // Find exact cells
  let dateCell = null;
  let dateVal = null;
  let nameCell = null;
  let nameVal = null;
  let aumCell = null;
  let aumVal = null;

  for (const cell in sheet) {
    if (cell.startsWith('!')) continue;
    const v = String(sheet[cell].v || sheet[cell].w || '');
    if (v.includes('September 30, 2026') || v.includes('30-Sep-2026') || v.includes('30/09/2026') || v.includes('September 30, 2024') || v.includes('Portfolio Statement as on')) {
      dateCell = cell;
      dateVal = v;
    }
    if (v.includes('MONARCH OVERNIGHT')) {
      nameCell = cell;
      nameVal = v;
    }
    if (v.includes('7096.85') || (v.includes('GRAND TOTAL') && sheet[cell].v)) {
      aumCell = cell;
      aumVal = v;
    }
  }

  console.log(`Reporting Date Cell: ${dateCell} -> "${dateVal}"`);
  console.log(`Scheme Name Cell: ${nameCell} -> "${nameVal}"`);
  console.log(`Grand Total / AUM Cell: ${aumCell} -> "${aumVal}"`);

  // Print surrounding rows
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('Row 7 (Scheme Name):', JSON.stringify(rows[6]));
  console.log('Row 8 (Date Header):', JSON.stringify(rows[7]));
  console.log('Row 21 (Grand Total):', JSON.stringify(rows[20]));
}

function inspectGroww() {
  const fileName = '78_groww_monthly_portfolio_2024_09.xlsx';
  const filePath = path.join(disclosuresDir, fileName);
  const stats = fs.statSync(filePath);
  const hash = sha256(filePath);

  const wb = xlsx.readFile(filePath);
  const sheetName = 'IB22';
  const sheet = wb.Sheets[sheetName];

  console.log('\n=== 2. GROWW NIFTY EV & NEW AGE AUTO ETF FOF ===');
  console.log('File Name:', fileName);
  console.log('File Path:', filePath);
  console.log('File Size:', stats.size, 'bytes');
  console.log('SHA-256:', hash);
  console.log('Worksheet:', sheetName);

  let dateCell = null;
  let dateVal = null;
  let nameCell = null;
  let nameVal = null;

  for (const cell in sheet) {
    if (cell.startsWith('!')) continue;
    const v = String(sheet[cell].v || sheet[cell].w || '');
    if (v.includes('Portfolio as on') || v.includes('30-SEP-2026') || v.includes('30/09/2026') || v.includes('30-SEP-2024')) {
      dateCell = cell;
      dateVal = v;
    }
    if (v.includes('Groww Nifty EV') && cell.startsWith('B1')) {
      nameCell = cell;
      nameVal = v;
    }
  }

  console.log(`Reporting Date Cell: ${dateCell} -> "${dateVal}"`);
  console.log(`Scheme Name Cell: ${nameCell || 'B1'} -> "${nameVal || sheet['B1']?.v}"`);

  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('Row 1 (Scheme Name):', JSON.stringify(rows[0]));
  console.log('Row 2 (Date Header):', JSON.stringify(rows[1]));
  console.log('Row 25 (ETF Holding):', JSON.stringify(rows[24]));
  console.log('Row 29 (Net Current Assets):', JSON.stringify(rows[28]));
  console.log('Row 31 (Grand Total):', JSON.stringify(rows[30]));
}

function inspectBaroda() {
  const fileName = '69_baroda_bnpparibas_2024_09.xls';
  const filePath = path.join(disclosuresDir, fileName);
  const stats = fs.statSync(filePath);
  const hash = sha256(filePath);

  const wb = xlsx.readFile(filePath);
  const sheetName = 'YR54';
  const sheet = wb.Sheets[sheetName];

  console.log('\n=== 3. BARODA BNP PARIBAS LARGE & MID CAP FUND ===');
  console.log('File Name:', fileName);
  console.log('File Path:', filePath);
  console.log('File Size:', stats.size, 'bytes');
  console.log('SHA-256:', hash);
  console.log('Worksheet:', sheetName);

  let dateCell = null;
  let dateVal = null;
  let nameCell = null;
  let nameVal = null;

  for (const cell in sheet) {
    if (cell.startsWith('!')) continue;
    const v = String(sheet[cell].v || sheet[cell].w || '');
    if (v.includes('Monthly Portfolio Statement as on') || v.includes('September 30, 2026') || v.includes('30-Sep-2026')) {
      dateCell = cell;
      dateVal = v;
    }
    if (v.includes('Baroda BNP Paribas Large') && !nameVal) {
      nameCell = cell;
      nameVal = v;
    }
  }

  console.log(`Reporting Date Cell: ${dateCell} -> "${dateVal}"`);
  console.log(`Scheme Name Cell: ${nameCell} -> "${nameVal}"`);

  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('Row 1 (Scheme Name):', JSON.stringify(rows[0]));
  console.log('Row 3 (Date Header):', JSON.stringify(rows[2]));
  console.log('Row 78 (Grand Total):', JSON.stringify(rows[77]));
}

inspectMonarch();
inspectGroww();
inspectBaroda();
