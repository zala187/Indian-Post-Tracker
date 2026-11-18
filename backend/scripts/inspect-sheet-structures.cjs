const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');

function testSheetParsing() {
  console.log('=== Deep Inspection of Sheet Structures for SBI, Tata, Nippon, Baroda, Groww ===\n');

  // 1. SBI: sheet 'SLMF' (SBI Large and Midcap Fund)
  const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
  const slmfWs = sbiWb.Sheets['SLMF'];
  const slmfRows = xlsx.utils.sheet_to_json(slmfWs, { header: 1 });
  console.log(`SBI 'SLMF': total rows = ${slmfRows.length}`);
  console.log('  Top 8 rows:');
  for (let i = 0; i < Math.min(8, slmfRows.length); i++) {
    console.log(`    [Row ${i}]:`, slmfRows[i].filter(x => x !== null && x !== undefined && String(x).trim() !== ''));
  }
  console.log('  Bottom 8 rows:');
  for (let i = Math.max(0, slmfRows.length - 8); i < slmfRows.length; i++) {
    console.log(`    [Row ${i}]:`, slmfRows[i].filter(x => x !== null && x !== undefined && String(x).trim() !== ''));
  }

  // 2. Tata: sheet 'TBFSF' (TATA BANKING & FINANCIAL SERVICES FUND)
  const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
  const tbfsfWs = tataWb.Sheets['TBFSF'];
  const tbfsfRows = xlsx.utils.sheet_to_json(tbfsfWs, { header: 1 });
  console.log(`\nTata 'TBFSF': total rows = ${tbfsfRows.length}`);
  console.log('  Top 12 rows:');
  for (let i = 0; i < Math.min(12, tbfsfRows.length); i++) {
    console.log(`    [Row ${i}]:`, tbfsfRows[i].filter(x => x !== null && x !== undefined && String(x).trim() !== ''));
  }
  console.log('  Bottom 8 rows:');
  for (let i = Math.max(0, tbfsfRows.length - 8); i < tbfsfRows.length; i++) {
    console.log(`    [Row ${i}]:`, tbfsfRows[i].filter(x => x !== null && x !== undefined && String(x).trim() !== ''));
  }
}

testSheetParsing();
