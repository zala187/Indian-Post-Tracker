const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xls') || f.endsWith('.xlsx') || f.endsWith('.txt'));

console.log('=== SHA-256 PROVENANCE CHECKSUMS ===\n');
for (const file of files) {
  const p = path.join(dir, file);
  const data = fs.readFileSync(p);
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  const size = fs.statSync(p).size;
  console.log(`${file} | Size: ${size} bytes | SHA-256: ${hash}`);
}
