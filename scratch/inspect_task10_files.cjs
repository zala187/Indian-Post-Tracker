const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function checkFile(relPath) {
  const full = path.resolve(relPath);
  console.log('Path:', full);
  console.log('Exists:', fs.existsSync(full));
  if (fs.existsSync(full)) {
    const buf = fs.readFileSync(full);
    console.log('Size:', buf.length);
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    console.log('SHA256:', hash);
  }
}

console.log('--- BARODA ---');
checkFile('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');

console.log('\n--- HELIOS ---');
checkFile('backend/data/evidence-task6/helios_flexicap_sid.pdf');
