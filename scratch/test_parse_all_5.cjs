const { parseDisclosureWorkbook } = require('../backend/src/scraper/excelParser.js');
const path = require('path');

function testParse(filePath, options = {}) {
  try {
    const res = parseDisclosureWorkbook(path.resolve(filePath), options);
    console.log(`\nParsed ${path.basename(filePath)} [Sheet: ${res.sheetName || 'default'}]:`);
    console.log(`  Reporting Date: ${res.reportingDate}`);
    console.log(`  Total Holdings: ${res.holdings.length}`);
    console.log(`  Calculated AUM (Crores): ${res.calculatedAumCrores}`);
    const sample = res.holdings.slice(0, 3);
    console.log('  Sample Holdings:');
    sample.forEach(h => {
      console.log(`    ${h.isin} | ${h.name} | ${h.assetType} | Qty: ${h.quantity} | Val: ${h.marketValueCrores} Cr | Weight: ${h.percentageOfNav}%`);
    });
    return res;
  } catch (err) {
    console.error(`Error parsing ${filePath}:`, err.message);
    return null;
  }
}

console.log('=== TEST 1: DSP Liquid ===');
testParse('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx', { sheetName: 'LIQUID' });

console.log('=== TEST 2: Quantum Value ===');
testParse('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx', { sheetName: 'QLTEVF' });

console.log('=== TEST 3: Samco Flexi Cap ===');
testParse('backend/data/verified-disclosures/44_samco_flexicap_2026_10.xlsx');

console.log('=== TEST 4: Zerodha Nifty 50 ===');
testParse('backend/data/verified-disclosures/49_zerodha_nifty50_2026_10.xlsx');

console.log('=== TEST 5: Helios Flexi Cap ===');
testParse('backend/data/verified-disclosures/47_helios_flexicap_2026_10.xlsx');
