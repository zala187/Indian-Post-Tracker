const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
console.log('Loading workbook:', filePath);
const wb = xlsx.readFile(filePath);

console.log('Sheet names:', wb.SheetNames);

for (const sName of wb.SheetNames) {
  const ws = wb.Sheets[sName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n======================================================`);
  console.log(`Sheet: "${sName}" — Total Rows: ${rows.length}`);
  console.log(`======================================================`);
  console.log('First 20 rows:');
  rows.slice(0, 20).forEach((r, idx) => console.log(`Row ${idx}:`, JSON.stringify(r)));

  console.log('\nSearch for ISIN "INF109K012B0" or "120377" or "ISIN" headers:');
  rows.forEach((r, idx) => {
    const rowStr = JSON.stringify(r);
    if (rowStr.includes('INF109') || rowStr.includes('120377') || rowStr.includes('ISIN') || rowStr.includes('Direct Plan')) {
      console.log(`Match at Row ${idx}:`, rowStr);
    }
  });

  console.log('\nSearch for section headers (Equity, Debt, Derivatives, Cash, Net Current Assets):');
  rows.forEach((r, idx) => {
    const firstCell = String(r[0] || '').trim();
    if (
      /equity|debt|derivative|futures|options|cash|treps|net current|commercial paper|certificate|treasury|bonds|debentures/i.test(firstCell) &&
      !r[1] // typically headers have empty second cell
    ) {
      console.log(`Section at Row ${idx}: "${firstCell}"`);
    }
  });

  console.log('\nLast 15 rows:');
  rows.slice(-15).forEach((r, idx) => console.log(`Row ${rows.length - 15 + idx}:`, JSON.stringify(r)));
}
