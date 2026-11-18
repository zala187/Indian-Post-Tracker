const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const manifestPath = path.resolve(__dirname, '../data/backups/task24d_import_manifest.json');
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');
const { parseHoldingsFromSheet } = require('./task24e-proposed-import-script.cjs');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).manifest;

const wbBaroda = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
const wbNippon = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

const schemeReports = [];
let totalExpected = 0;
let totalParsed = 0;
let totalFinalImport = 0;

for (let i = 0; i < manifest.length; i++) {
  const s = manifest[i];
  const isBaroda = s.amcCode === 'baroda-bnp-paribas-mf';
  const wb = isBaroda ? wbBaroda : wbNippon;
  const ws = wb.Sheets[s.sheet];

  const holdings = parseHoldingsFromSheet(ws, s.amcCode);

  // Check duplicate holdings within this scheme
  const seenIsins = new Set();
  let duplicateCount = 0;
  let invalidIsinCount = 0;

  for (const h of holdings) {
    if (seenIsins.has(h.isin)) {
      duplicateCount++;
    }
    seenIsins.add(h.isin);

    const isinValid = /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(h.isin) || h.isin.startsWith('SYN-');
    if (!isinValid) {
      invalidIsinCount++;
    }
  }

  const expected = s.holdingsCount;
  const parsed = holdings.length;
  const finalCount = parsed;

  totalExpected += expected;
  totalParsed += parsed;
  totalFinalImport += finalCount;

  schemeReports.push({
    schemeIndex: i + 1,
    schemeCode: s.amfiCode,
    schemeName: s.schemeName,
    amc: isBaroda ? 'Baroda BNP Paribas' : 'Nippon Life India',
    amcCode: s.amcCode,
    worksheet: s.sheet,
    expectedHoldings: expected,
    parsedHoldings: parsed,
    duplicateHoldings: duplicateCount,
    invalidIsins: invalidIsinCount,
    finalImportCount: finalCount,
    match: expected === parsed && duplicateCount === 0 && invalidIsinCount === 0
  });
}

console.log('=== TASK 24K: 55-SCHEME HOLDINGS RECONCILIATION SUMMARY ===\n');
console.log(`Total Schemes Audited:      ${schemeReports.length}`);
console.log(`Sum of Expected Holdings:   ${totalExpected}`);
console.log(`Sum of Parsed Holdings:     ${totalParsed}`);
console.log(`Sum of Final Import Counts: ${totalFinalImport}`);
console.log(`All 55 Schemes Match:       ${schemeReports.every(r => r.match) ? 'YES (100% EXACT)' : 'NO'}`);

// Breakdown by AMC
const barodaSchemes = schemeReports.filter(r => r.amcCode === 'baroda-bnp-paribas-mf');
const nipponSchemes = schemeReports.filter(r => r.amcCode === 'nippon-mf');

const barodaHoldingsSum = barodaSchemes.reduce((sum, r) => sum + r.finalImportCount, 0);
const nipponHoldingsSum = nipponSchemes.reduce((sum, r) => sum + r.finalImportCount, 0);

console.log('\n--- AMC Level Breakdown ---');
console.log(`Baroda BNP Paribas: ${barodaSchemes.length} schemes -> ${barodaHoldingsSum} holdings (across 10 unique sheets)`);
console.log(`Nippon Life India:  ${nipponSchemes.length} schemes -> ${nipponHoldingsSum} holdings (across 6 unique sheets)`);
console.log(`Total Holdings:     ${barodaHoldingsSum} + ${nipponHoldingsSum} = ${barodaHoldingsSum + nipponHoldingsSum}`);

// Save to JSON
const outJsonPath = path.resolve(__dirname, '../data/backups/task24k_55_schemes_holdings_reconciliation.json');
fs.writeFileSync(outJsonPath, JSON.stringify({
  totalSchemes: schemeReports.length,
  totalExpectedHoldings: totalExpected,
  totalParsedHoldings: totalParsed,
  totalFinalImportHoldings: totalFinalImport,
  barodaHoldingsSum,
  nipponHoldingsSum,
  schemes: schemeReports
}, null, 2), 'utf8');

// Save Markdown Table
let md = '| # | AMFI Code | Scheme Name | AMC | Sheet | Expected | Parsed | Duplicates | Invalid ISINs | Final Import | Status |\n';
md += '| :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n';
schemeReports.forEach(r => {
  md += `| ${r.schemeIndex} | \`${r.schemeCode}\` | ${r.schemeName} | ${r.amc.includes('Baroda') ? 'Baroda' : 'Nippon'} | \`${r.worksheet}\` | ${r.expectedHoldings} | ${r.parsedHoldings} | ${r.duplicateHoldings} | ${r.invalidIsins} | **${r.finalImportCount}** | ${r.match ? '✓ PASS' : '✗ FAIL'} |\n`;
});

const outMdPath = path.resolve(__dirname, '../data/backups/task24k_55_schemes_table.md');
fs.writeFileSync(outMdPath, md, 'utf8');

console.log(`Saved JSON report to: ${outJsonPath}`);
console.log(`Saved Markdown table to: ${outMdPath}`);
