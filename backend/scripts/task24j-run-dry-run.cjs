const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { executeControlledAtomicImport } = require('./task24e-proposed-import-script.cjs');

const scriptPath = path.resolve(__dirname, './task24e-proposed-import-script.cjs');
const content = fs.readFileSync(scriptPath, 'utf8');
const hash = crypto.createHash('sha256').update(content, 'utf8').digest('hex');

console.log('Script SHA-256 Hash:', hash);

async function main() {
  console.log('\n--- Running Dry-Run Verification (Read-Only Mode) ---');
  await executeControlledAtomicImport({ execute: false });
}

main().catch(err => {
  console.error('Dry run failed:', err);
  process.exit(1);
});
