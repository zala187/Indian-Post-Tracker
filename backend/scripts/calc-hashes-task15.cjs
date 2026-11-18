const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls') || f.endsWith('.csv') || f.endsWith('.txt'));

console.log('Computing SHA-256 and sizes for all disclosure files:\n');
for (const file of files) {
  const filePath = path.join(dir, file);
  const data = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  console.log(`FILE: ${file}`);
  console.log(`  Size:    ${data.length} bytes`);
  console.log(`  SHA-256: ${hash}`);
  console.log('');
}
