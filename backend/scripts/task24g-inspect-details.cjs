const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/backups/task24f_295_securities_evidence.json')));

console.log('--- 1. AUDITING THE 3 MUTUAL FUND UNITS ---');
const mfUnits = data.securities.filter(s => s.mappedAssetType === 'MUTUAL_FUND_UNIT');
mfUnits.forEach(s => console.log(`${s.isin} | ${s.originalSecurityName} | Sheet: ${s.worksheetName} | Rating: ${s.originalIndustryRating}`));

console.log('\n--- 2. AUDITING THE 1 CASH EQUIVALENT ---');
const cash = data.securities.filter(s => s.mappedAssetType === 'CASH_EQUIVALENT');
cash.forEach(s => console.log(`${s.isin} | ${s.originalSecurityName} | Sheet: ${s.worksheetName} | Rating: ${s.originalIndustryRating}`));

console.log('\n--- 3. AUDITING THE 64 EQUITIES ---');
const equities = data.securities.filter(s => s.mappedAssetType === 'EQUITY');
console.log(`Total Equities: ${equities.length}`);
// Check if any equity has coupon or debt terms
const suspiciousEquities = equities.filter(s =>
  /(?:^|\s)[0-9]+(?:\.[0-9]+)?%/.test(s.originalSecurityName) ||
  /bond|debenture|tbill|treasury|g-sec|sovereign|ncd|commercial paper|certificate of deposit/i.test(s.originalSecurityName)
);
console.log('Suspicious Equities with debt terms:', suspiciousEquities.length);
if (suspiciousEquities.length > 0) {
  suspiciousEquities.forEach(s => console.log(s.isin, s.originalSecurityName));
}

// Print sample of equities
console.log('\nSample 10 Equities:');
equities.slice(0, 10).forEach(s => console.log(`  ${s.isin} | ${s.originalSecurityName} | ${s.mappedSector} | Sheet: ${s.worksheetName}`));

console.log('\n--- 4. AUDITING THE 227 DEBT INSTRUMENTS ---');
const debt = data.securities.filter(s => s.mappedAssetType === 'DEBT');
console.log(`Total Debt Instruments: ${debt.length}`);
// Check if any debt has pure equity terms or ISIN ending in 01
const suspiciousDebt = debt.filter(s => {
  const isin = s.isin;
  const isinType = isin.slice(6, 8);
  // ISIN type 01 with no debt terms in name
  if (isinType === '01' && !/(?:[0-9]+%|tbill|treasury|sovereign|government|bond|ncd|debenture)/i.test(s.originalSecurityName)) {
    return true;
  }
  return false;
});
console.log('Suspicious Debt with pure equity ISIN (01) and no debt terms:', suspiciousDebt.length);
if (suspiciousDebt.length > 0) {
  suspiciousDebt.forEach(s => console.log(s.isin, s.originalSecurityName, s.worksheetName));
}
