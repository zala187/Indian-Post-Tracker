const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

console.log('=== INSPECTION OF CANDIDATE SOURCE FILES ===\n');

// 1. Inspect NIMF Index sheet
try {
  const nimfPath = path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const nimfWb = xlsx.readFile(nimfPath);
  const indexWs = nimfWb.Sheets['Index'];
  const indexRows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
  console.log(`[NIMF Index Sheet] Total rows: ${indexRows.length}`);
  for (let i = 0; i < Math.min(30, indexRows.length); i++) {
    if (indexRows[i] && indexRows[i].length > 0) {
      console.log(`  Row ${i}:`, JSON.stringify(indexRows[i].slice(0, 6)));
    }
  }
} catch (e) {
  console.log('Error reading NIMF:', e.message);
}

// 2. Inspect Motilal Nasdaq 100 FoF
try {
  const moPath = path.join(dir, 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx');
  const moWb = xlsx.readFile(moPath);
  console.log(`\n[Motilal Nasdaq 100 FoF] Sheets: ${moWb.SheetNames.join(', ')}`);
  const ws = moWb.Sheets[moWb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  for (let i = 0; i < Math.min(15, rows.length); i++) {
    if (rows[i] && rows[i].length > 0) {
      console.log(`  Row ${i}:`, JSON.stringify(rows[i].slice(0, 6)));
    }
  }
} catch (e) {
  console.log('Error reading Motilal:', e.message);
}

// 3. Inspect Capitalmind
try {
  const cmPath = path.join(dir, '62_capitalmind_cmflexi_2024_09.xlsx');
  const cmWb = xlsx.readFile(cmPath);
  console.log(`\n[Capitalmind] Sheets: ${cmWb.SheetNames.join(', ')}`);
  const ws = cmWb.Sheets[cmWb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  for (let i = 0; i < Math.min(15, rows.length); i++) {
    if (rows[i] && rows[i].length > 0) {
      console.log(`  Row ${i}:`, JSON.stringify(rows[i].slice(0, 6)));
    }
  }
} catch (e) {
  console.log('Error reading Capitalmind:', e.message);
}

// 4. Inspect SBI All Schemes date
try {
  const sbiPath = path.join(dir, '6_sbi_all_schemes_2024_09.xlsx');
  const sbiWb = xlsx.readFile(sbiPath);
  console.log(`\n[SBI All Schemes] Sheets count: ${sbiWb.SheetNames.length}`);
  const ws = sbiWb.Sheets[sbiWb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    if (rows[i] && rows[i].length > 0) {
      console.log(`  Row ${i}:`, JSON.stringify(rows[i].slice(0, 6)));
    }
  }
} catch (e) {
  console.log('Error reading SBI all:', e.message);
}
