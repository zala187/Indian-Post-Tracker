/**
 * PROMPT 6A - Audit Script 2:
 * Cryptographic Hash Verification & Tata Historical Date Investigation
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const reportedHashes = {
  '49_zerodha_largemid250_2026_10.xlsx': 'eb04408adf348690ac86fecd7e29f00bbfe1771da4d119097788ca4c892bbfb9',
  '49_zerodha_elss_2026_10.xlsx': '1232068f8927e91a0a5bb999ceb721e9ffb41fdfc6d83a06d95e5a5b1a6fa126',
  '49_zerodha_nifty50etf_2026_10.xlsx': '602c600ab5cf898516d03ca42578dfc5c7cb9192419c82c219808620aa548be0',
  '78_groww_monthly_portfolio_2024_09.xlsx': '1dc551d757df0b8d13e84e5d4e473312ef349635d1aae3a8d7e400191a4fb505',
  '71_tata_all_schemes_2024_09.xlsx': '4846a63e861a0593950ada6b2b7351a341eeebaf0c7536b4baaf42853c9fbcd9'
};

const dir = 'backend/data/verified-disclosures';

console.log('=== 1. PHYSICAL FILE INSPECTION & SHA-256 HASH RE-CALCULATION ===\n');

for (const [fileName, expectedHash] of Object.entries(reportedHashes)) {
  const fullPath = path.join(dir, fileName);
  if (!fs.existsSync(fullPath)) {
    console.error(`MISSING FILE: ${fullPath}`);
    continue;
  }
  const stat = fs.statSync(fullPath);
  const buf = fs.readFileSync(fullPath);
  const actualHash = crypto.createHash('sha256').update(buf).digest('hex');
  const match = actualHash.toLowerCase() === expectedHash.toLowerCase();

  console.log(`File: ${fileName}`);
  console.log(`  Path: ${fullPath}`);
  console.log(`  Size: ${stat.size} bytes`);
  console.log(`  Last Modified: ${stat.mtime.toISOString()}`);
  console.log(`  Calculated SHA-256: ${actualHash}`);
  console.log(`  Reported SHA-256:   ${expectedHash}`);
  console.log(`  Hash Match: ${match ? 'EXACT MATCH (VERIFIED)' : 'MISMATCH (FAILED)'}\n`);
}

console.log('=== 2. SEARCH FOR ALL TATA FILES IN WORKSPACE ===\n');

function scanDir(base) {
  let results = [];
  try {
    const entries = fs.readdirSync(base, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist') continue;
      const full = path.join(base, ent.name);
      if (ent.isDirectory()) {
        results = results.concat(scanDir(full));
      } else {
        if (ent.name.toLowerCase().includes('tata')) {
          results.push(full);
        }
      }
    }
  } catch (e) {}
  return results;
}

const tataFiles = scanDir('.');
console.log(`Found ${tataFiles.length} files mentioning Tata in workspace:`);
tataFiles.forEach(f => {
  const st = fs.statSync(f);
  console.log(`  - ${f} (${st.size} bytes, modified: ${st.mtime.toISOString().slice(0, 10)})`);
});
