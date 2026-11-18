const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const scriptPath = path.resolve(__dirname, '../scripts/task24e-proposed-import-script.cjs');
console.log('Exact File Path:', scriptPath);

const content = fs.readFileSync(scriptPath, 'utf8');
const hash = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
console.log('SHA-256 Hash:', hash);

const lines = content.split('\n');
console.log(`Total lines: ${lines.length}`);

// Print lines with line numbers
lines.forEach((l, idx) => {
  console.log(`${String(idx + 1).padStart(3, ' ')}: ${l}`);
});
