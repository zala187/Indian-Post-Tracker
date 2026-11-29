/**
 * PROMPT 6A - Audit Script 3:
 * Inspect backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx
 */

const xlsx = require('xlsx');
const fs = require('fs');
const crypto = require('crypto');

const tata2026Path = 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx';

if (fs.existsSync(tata2026Path)) {
  const buf = fs.readFileSync(tata2026Path);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  console.log('Found tata_all_schemes_2026_10.xlsx:');
  console.log('  SHA-256:', hash);
  console.log('  Size:', buf.length, 'bytes');

  const wb = xlsx.readFile(tata2026Path);
  console.log('  Sheets count:', wb.SheetNames.length);
  console.log('  Has TCORPBF sheet?', wb.SheetNames.includes('TCORPBF'));

  const matchingSheets = wb.SheetNames.filter(s => s.toLowerCase().includes('corp') || s.toLowerCase().includes('bond'));
  console.log('  Sheets matching corp/bond:', matchingSheets);

  if (wb.SheetNames.includes('TCORPBF')) {
    const ws = wb.Sheets['TCORPBF'];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log('  TCORPBF Rows count:', data.length);
    for (let r = 0; r < 25; r++) {
      if (data[r] && data[r].length > 0) {
        console.log(`    Row ${r}:`, data[r].slice(0, 5));
      }
    }
  } else {
    console.log('  All sheets:', wb.SheetNames.slice(0, 30));
  }
} else {
  console.log('File does not exist:', tata2026Path);
}
