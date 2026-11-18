const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');

const idx = str.search(/\b10\s+0\s+obj\b/);
console.log('Index:', idx);
if (idx !== -1) {
  const end = str.indexOf('endobj', idx);
  const raw = str.substring(idx, end);
  console.log('Raw obj:', raw.slice(0, 300));
}
