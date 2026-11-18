const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');

const filePath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');

function sha256(file) {
  const buf = fs.readFileSync(file);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

console.log('================================================================================');
console.log('TASK 24F: FORENSIC INVESTIGATION OF BARODA SOURCE FILE');
console.log('File: 69_baroda_bnpparibas_2024_09.xls');
console.log('================================================================================\n');

const stats = fs.statSync(filePath);
console.log('FILE SYSTEM & HASH EVIDENCE:');
console.log(`- Path:           ${filePath}`);
console.log(`- Size:           ${stats.size} bytes (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
console.log(`- SHA-256 Hash:   ${sha256(filePath)}`);
console.log(`- Last Modified:  ${stats.mtime.toISOString()}\n`);

const wb = xlsx.readFile(filePath, { cellDates: true });
console.log('WORKBOOK OLE PROPERTIES:');
console.log(JSON.stringify(wb.Props, null, 2));

const targetSheets = [
  { sheet: 'T0ME38', name: 'Dividend Yield' },
  { sheet: 'T0ME05', name: 'ELSS Tax Saver' },
  { sheet: 'T0ME25', name: 'Flexi Cap' },
  { sheet: 'T0ME20', name: 'Focused' },
  { sheet: 'YR54',   name: 'Large & Mid Cap' },
  { sheet: 'T0ME04', name: 'Large Cap' },
  { sheet: 'T0ME02', name: 'Mid Cap' },
  { sheet: 'YR04',   name: 'Multi Cap' },
  { sheet: 'T0ME19', name: 'Aggressive Hybrid' },
  { sheet: 'T0ME18', name: 'Arbitrage' },
];

console.log('\n--------------------------------------------------------------------------------');
console.log('AUDITING ALL 10 TARGET SHEETS FOR REPORTING DATE & CONTENT EVIDENCE');
console.log('--------------------------------------------------------------------------------');

const sheetEvidence = [];

for (const item of targetSheets) {
  const ws = wb.Sheets[item.sheet];
  if (!ws) {
    console.error(`ERROR: Sheet ${item.sheet} missing!`);
    continue;
  }

  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const row0 = (rows[0] || []).filter(c => c !== null && c !== undefined).join(' | ');
  const row2 = (rows[2] || []).filter(c => c !== null && c !== undefined).join(' | ');

  // Find footnote performance link
  let perfLink = null;
  let futureMaturities = [];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;
    const rowStr = row.join(' ');
    if (rowStr.includes('http') || rowStr.includes('Performance_of_Schemes')) {
      const cell = row.find(c => typeof c === 'string' && c.includes('http'));
      if (cell) perfLink = cell.trim();
    }

    // Check for maturity dates in instrument names (e.g. 2027, 2028, 2031, 2034)
    for (const c of row) {
      if (typeof c === 'string' && /(?:202[7-9]|203[0-9]|204[0-9]|205[0-9])/.test(c)) {
        if (futureMaturities.length < 3) futureMaturities.push(c.trim());
      }
    }
  }

  console.log(`\n[Sheet: ${item.sheet} | ${item.name}]`);
  console.log(`  Row 0 Title:     ${row0}`);
  console.log(`  Row 2 Date:      ${row2}`);
  console.log(`  Perf Link:       ${perfLink}`);
  console.log(`  Maturity Sample: ${futureMaturities.slice(0, 2).join('; ') || 'N/A (Pure Equity)'}`);

  sheetEvidence.push({
    sheet: item.sheet,
    name: item.name,
    row0Title: row0,
    row2Date: row2,
    perfLink,
    futureMaturitiesSample: futureMaturities.slice(0, 3)
  });
}

// Check other sheets in the workbook (e.g. T0MD28, T0MD09, Index)
console.log('\n--------------------------------------------------------------------------------');
console.log('INDEX SHEET & DEBT SHEETS EVIDENCE');
console.log('--------------------------------------------------------------------------------');
const indexWs = wb.Sheets['Index'];
if (indexWs) {
  const indexRows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
  console.log(`Index sheet rows count: ${indexRows.length}`);
  console.log('Sample Index rows:');
  for (let i = 0; i < Math.min(10, indexRows.length); i++) {
    console.log(`  Row ${i}:`, indexRows[i]);
  }
}

// Check T0MD28 (Index Fund)
const debtWs = wb.Sheets['T0MD28'];
if (debtWs) {
  const dRows = xlsx.utils.sheet_to_json(debtWs, { header: 1 });
  console.log(`\nT0MD28 Row 2 Date:`, dRows[2]);
  console.log(`T0MD28 Row 6 (8.36% SGS 12/12/2028):`, dRows[6]);
}

fs.writeFileSync(path.resolve(__dirname, '../data/backups/task24f_baroda_evidence.json'), JSON.stringify({
  file: '69_baroda_bnpparibas_2024_09.xls',
  size: stats.size,
  sha256: sha256(filePath),
  props: wb.Props,
  targetSheetsEvidence: sheetEvidence
}, null, 2));

console.log('\nEvidence written to backend/data/backups/task24f_baroda_evidence.json');
