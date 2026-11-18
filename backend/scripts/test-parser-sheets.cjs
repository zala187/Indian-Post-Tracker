const path = require('path');

async function test() {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');

  const sheets = ['PH', 'PS', 'ME', 'SE', 'LE'];
  for (const s of sheets) {
    console.log(`\nTesting parseDisclosureWorkbook for Sheet ${s}:`);
    const res = parseDisclosureWorkbook(filePath, { sheetName: s, defaultPortfolioMonth: '2026-09-30' });
    console.log(`  Holdings count: ${res.holdings.length}`);
    const sumPct = res.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const sumVal = res.holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    console.log(`  Sum Pct: ${sumPct.toFixed(4)}%`);
    console.log(`  Sum Val: ₹${(sumVal / 1e7).toFixed(2)} Cr`);
    const isinSet = new Set(res.holdings.map(h => h.isin));
    console.log(`  Unique ISINs: ${isinSet.size} / ${res.holdings.length}`);
    const misclassified = res.holdings.filter(h => (h.name.toLowerCase().includes('treps') || h.name.toLowerCase().includes('repo')) && h.assetType === 'EQUITY');
    console.log(`  Misclassified Repo: ${misclassified.length}`);
    console.log(`  First 2:`, res.holdings.slice(0, 2).map(h => ({ isin: h.isin, name: h.name, pct: h.percentageOfNav, type: h.assetType })));
    console.log(`  Last 2:`, res.holdings.slice(-2).map(h => ({ isin: h.isin, name: h.name, pct: h.percentageOfNav, type: h.assetType })));
  }
}

test().catch(console.error);
