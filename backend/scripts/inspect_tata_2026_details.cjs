/**
 * PROMPT 6B - Step 1: Deep Inspection of Tata October 2026 Disclosure Workbook
 */

const xlsx = require('xlsx');
const fs = require('fs');
const crypto = require('crypto');

const filePath = 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx';

function main() {
  console.log('=== 1. FILE & CRYPTOGRAPHIC PROVENANCE ===');
  if (!fs.existsSync(filePath)) {
    console.error('File does not exist:', filePath);
    process.exit(1);
  }

  const stat = fs.statSync(filePath);
  const buf = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');

  console.log(`File: ${filePath}`);
  console.log(`Size: ${stat.size} bytes`);
  console.log(`Modified: ${stat.mtime.toISOString()}`);
  console.log(`SHA-256 Calculated: ${hash}`);
  const expectedHash = '895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0';
  console.log(`SHA-256 Expected:   ${expectedHash}`);
  console.log(`SHA-256 Match: ${hash.toLowerCase() === expectedHash.toLowerCase() ? 'EXACT MATCH (VERIFIED)' : 'MISMATCH'}\n`);

  console.log('=== 2. WORKBOOK INSPECTION & TCORPBF SHEET ===');
  const wb = xlsx.readFile(filePath);
  console.log(`Total Sheets: ${wb.SheetNames.length}`);
  console.log(`Contains TCORPBF: ${wb.SheetNames.includes('TCORPBF')}`);

  const ws = wb.Sheets['TCORPBF'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`TCORPBF Total Rows: ${data.length}`);

  console.log('\n--- Header Rows (0 to 25) ---');
  for (let r = 0; r <= 25; r++) {
    if (data[r] && data[r].some(Boolean)) {
      console.log(`Row ${r}:`, JSON.stringify(data[r].filter(x => x !== null && x !== undefined)));
    }
  }

  console.log('\n--- NAV & Plan Rows (checking for 149355 / 149361) ---');
  for (let r = 120; r < Math.min(data.length, 180); r++) {
    const row = data[r];
    if (row && row.some(x => typeof x === 'string' && (x.includes('NAV') || x.includes('GROWTH') || x.includes('IDCW') || x.includes('DIRECT') || x.includes('REGULAR')))) {
      console.log(`Row ${r}:`, JSON.stringify(row.filter(Boolean)));
    }
  }

  console.log('\n--- Summary / Totals Rows ---');
  for (let r = 100; r < Math.min(data.length, 160); r++) {
    const row = data[r];
    if (row && row.some(x => typeof x === 'string' && (x.includes('TOTAL') || x.includes('Total') || x.includes('NET ASSETS') || x.includes('TREPS') || x.includes('REPO') || x.includes('CASH')))) {
      console.log(`Row ${r}:`, JSON.stringify(row.filter(Boolean)));
    }
  }
}

main();
