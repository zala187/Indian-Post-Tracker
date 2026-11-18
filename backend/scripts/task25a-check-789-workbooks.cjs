const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// 1. SBI Large Cap (Scheme 7, AMFI 119598)
console.log('=== 1. SBI Large Cap Fund (AMFI 119598) ===');
const wbSbi = xlsx.readFile(path.join(dir, 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx'));
const wsSbi = wbSbi.Sheets['SBLUECHIP'];
const rowsSbi = xlsx.utils.sheet_to_json(wsSbi, { header: 1 });
for (let i = 0; i < Math.min(25, rowsSbi.length); i++) {
  const line = (rowsSbi[i] || []).join(' | ');
  if (/net asset|benchmark|nav|total|manager/i.test(line)) {
    console.log(`  Row ${i}: ${line}`);
  }
}
for (let i = Math.max(0, rowsSbi.length - 15); i < rowsSbi.length; i++) {
  const line = (rowsSbi[i] || []).join(' | ');
  if (/net asset|benchmark|nav|total|grand/i.test(line)) {
    console.log(`  Tail Row ${i}: ${line}`);
  }
}

// 2. HDFC Large Cap (Scheme 9, AMFI 119018)
console.log('\n=== 2. HDFC Large Cap Fund (AMFI 119018) ===');
const wbHdfc = xlsx.readFile(path.join(dir, 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx'));
const wsHdfc = wbHdfc.Sheets['HDFCT2'];
const rowsHdfc = xlsx.utils.sheet_to_json(wsHdfc, { header: 1 });
for (let i = 0; i < Math.min(25, rowsHdfc.length); i++) {
  const line = (rowsHdfc[i] || []).join(' | ');
  if (/net asset|benchmark|nav|total|manager/i.test(line)) {
    console.log(`  Row ${i}: ${line}`);
  }
}
for (let i = Math.max(0, rowsHdfc.length - 15); i < rowsHdfc.length; i++) {
  const line = (rowsHdfc[i] || []).join(' | ');
  if (/net asset|benchmark|nav|total|grand/i.test(line)) {
    console.log(`  Tail Row ${i}: ${line}`);
  }
}

// 3. Nippon Growth Mid Cap (Scheme 8, AMFI 118668)
console.log('\n=== 3. Nippon India Growth Mid Cap Fund (AMFI 118668) ===');
const wbNippon = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const wsNippon = wbNippon.Sheets['GF'];
const rowsNippon = xlsx.utils.sheet_to_json(wsNippon, { header: 1 });
for (let i = 0; i < Math.min(25, rowsNippon.length); i++) {
  const line = (rowsNippon[i] || []).join(' | ');
  if (/net asset|benchmark|nav|total|manager/i.test(line)) {
    console.log(`  Row ${i}: ${line}`);
  }
}
for (let i = Math.max(0, rowsNippon.length - 15); i < rowsNippon.length; i++) {
  const line = (rowsNippon[i] || []).join(' | ');
  if (/net asset|benchmark|nav|total|grand/i.test(line)) {
    console.log(`  Tail Row ${i}: ${line}`);
  }
}
