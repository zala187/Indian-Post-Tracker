const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/NAVAll.txt');
const raw = fs.readFileSync(filePath, 'utf-8');
const lines = raw.split(/\r?\n/);

let currentAmc = '';
let currentCategory = '';
const isinMap = new Map();

for (let line of lines) {
  line = line ? line.trim() : '';
  if (!line) continue;
  if (line.startsWith('Scheme Code;ISIN')) continue;
  if (line.startsWith('Open Ended') || line.startsWith('Close Ended') || line.startsWith('Interval Fund')) {
    currentCategory = line;
    continue;
  }
  if (!line.includes(';')) {
    currentAmc = line;
    continue;
  }
  const parts = line.split(';');
  if (parts.length >= 5) {
    const code = parts[0].trim();
    const isin = parts[1] && parts[1].trim() !== '-' ? parts[1].trim() : null;
    const name = parts[3] ? parts[3].trim() : '';
    if (isin) {
      if (!isinMap.has(isin)) {
        isinMap.set(isin, []);
      }
      isinMap.get(isin).push({ code, name, amc: currentAmc, category: currentCategory, rawLine: line });
    }
  }
}

const duplicates = [];
for (const [isin, entries] of isinMap.entries()) {
  if (entries.length > 1) {
    duplicates.push({ isin, count: entries.length, entries });
  }
}

console.log('Total unique ISINs:', isinMap.size);
console.log('Duplicate ISINs count:', duplicates.length);
duplicates.forEach((d, i) => {
  console.log(`\n=== Duplicate Pair #${i + 1}: ${d.isin} (${d.count} schemes) ===`);
  d.entries.forEach(e => {
    console.log(`  Code: ${e.code} | AMC: ${e.amc} | Name: "${e.name}" | Category: ${e.category}`);
  });
});
