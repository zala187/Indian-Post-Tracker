const { parseDisclosureWorkbook } = require('../backend/src/scraper/excelParser.js');
const path = require('path');

function checkHolding(filePath, sheetName) {
  const res = parseDisclosureWorkbook(path.resolve(filePath), { sheetName });
  const h0 = res.holdings[0];
  console.log(`\n${path.basename(filePath)} [${sheetName || 'default'}]:`);
  console.log(`  Holdings count: ${res.holdings.length}`);
  console.log(`  Holding[0]: ${h0.name} (${h0.isin})`);
  console.log(`  Qty: ${h0.quantity}`);
  console.log(`  Value INR: ₹${(h0.marketValueInInr).toLocaleString('en-IN')}`);
  console.log(`  Value Cr: ₹${(h0.marketValueInInr / 10000000).toFixed(4)} Cr`);
  console.log(`  Weight: ${h0.percentageOfNav}%`);
  const totalValCr = res.holdings.reduce((sum, h) => sum + (h.marketValueInInr || 0), 0) / 10000000;
  const totalWeight = res.holdings.reduce((sum, h) => sum + (h.percentageOfNav || 0), 0);
  console.log(`  Total Portfolio Value: ₹${totalValCr.toFixed(2)} Cr`);
  console.log(`  Total Portfolio Weight Sum: ${totalWeight.toFixed(2)}%`);
}

checkHolding('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx', 'LIQUID');
checkHolding('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx', 'QLTEVF');
checkHolding('backend/data/verified-disclosures/44_samco_flexicap_2026_10.xlsx');
checkHolding('backend/data/verified-disclosures/49_zerodha_nifty50_2026_10.xlsx');
checkHolding('backend/data/verified-disclosures/47_helios_flexicap_2026_10.xlsx');
