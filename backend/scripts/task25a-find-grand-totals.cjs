const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// SBI Bluechip
const wbSbi = xlsx.readFile(path.join(dir, 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx'));
const wsSbi = wbSbi.Sheets['SBLUECHIP'];
const rowsSbi = xlsx.utils.sheet_to_json(wsSbi, { header: 1 });
console.log('--- SBI Bluechip rows 140 to 180 ---');
for (let i = 140; i < Math.min(185, rowsSbi.length); i++) {
  const line = (rowsSbi[i] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
  if (line) console.log(`Row ${i}: ${line}`);
}

// HDFC Large Cap
const wbHdfc = xlsx.readFile(path.join(dir, 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx'));
const wsHdfc = wbHdfc.Sheets['HDFCT2'];
const rowsHdfc = xlsx.utils.sheet_to_json(wsHdfc, { header: 1 });
console.log('\n--- HDFC Large Cap rows 120 to 154 ---');
for (let i = 120; i < rowsHdfc.length; i++) {
  const line = (rowsHdfc[i] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
  if (line) console.log(`Row ${i}: ${line}`);
}

// Nippon GF
const wbNippon = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const wsNippon = wbNippon.Sheets['GF'];
const rowsNippon = xlsx.utils.sheet_to_json(wsNippon, { header: 1 });
console.log('\n--- Nippon GF rows 140 to 175 ---');
for (let i = 140; i < Math.min(175, rowsNippon.length); i++) {
  const line = (rowsNippon[i] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
  if (line) console.log(`Row ${i}: ${line}`);
}
