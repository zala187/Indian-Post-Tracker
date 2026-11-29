const xlsx = require('xlsx');
const path = require('path');

const dir = path.join(__dirname, '../data/verified-disclosures');

async function main() {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');

  console.log('================================================================');
  console.log('   WAVE 1 PRE-INGESTION PARSING & FINANCIAL RECONCILIATION      ');
  console.log('================================================================\n');

  // 1. Zerodha Nifty LargeMidcap 250 Index Fund
  const z1 = parseDisclosureWorkbook(path.join(dir, '49_zerodha_largemid250_2026_10.xlsx'), {
    defaultPortfolioMonth: '2026-10-31',
    sheetName: 'ZN250'
  });
  console.log('1. ZERODHA LARGEMIDCAP 250 (Scheme 152156):');
  console.log(`   Positions: ${z1.holdings.length}`);
  console.log(`   Disclosed AUM: ₹${z1.metadata.disclosedAumCrores} Cr`);
  const z1Val = z1.holdings.reduce((s, h) => s + (h.marketValueInInr || 0), 0);
  const z1Wt = z1.holdings.reduce((s, h) => s + (h.percentageOfNav || 0), 0);
  console.log(`   Holdings Valuation Sum: ₹${z1Val.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR (₹${(z1Val / 1e7).toFixed(4)} Cr)`);
  console.log(`   Holdings Weight Sum: ${z1Wt.toFixed(4)}%\n`);

  // 2. Zerodha ELSS Tax Saver Nifty LargeMidcap 250 Index Fund
  const z2 = parseDisclosureWorkbook(path.join(dir, '49_zerodha_elss_2026_10.xlsx'), {
    defaultPortfolioMonth: '2026-10-31',
    sheetName: 'ZELSS'
  });
  console.log('2. ZERODHA ELSS TAX SAVER (Scheme 152157):');
  console.log(`   Positions: ${z2.holdings.length}`);
  console.log(`   Disclosed AUM: ₹${z2.metadata.disclosedAumCrores} Cr`);
  const z2Val = z2.holdings.reduce((s, h) => s + (h.marketValueInInr || 0), 0);
  const z2Wt = z2.holdings.reduce((s, h) => s + (h.percentageOfNav || 0), 0);
  console.log(`   Holdings Valuation Sum: ₹${z2Val.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR (₹${(z2Val / 1e7).toFixed(4)} Cr)`);
  console.log(`   Holdings Weight Sum: ${z2Wt.toFixed(4)}%\n`);

  // 3. Groww Multi Asset Allocation Fund
  const g1 = parseDisclosureWorkbook(path.join(dir, '78_groww_monthly_portfolio_2024_09.xlsx'), {
    defaultPortfolioMonth: '2026-09-30',
    sheetName: 'IB49'
  });
  console.log('3. GROWW MULTI ASSET ALLOCATION (Scheme 153821):');
  console.log(`   Positions: ${g1.holdings.length}`);
  console.log(`   Disclosed AUM: ₹${g1.metadata.disclosedAumCrores} Cr`);
  const g1Val = g1.holdings.reduce((s, h) => s + (h.marketValueInInr || 0), 0);
  const g1Wt = g1.holdings.reduce((s, h) => s + (h.percentageOfNav || 0), 0);
  console.log(`   Holdings Valuation Sum: ₹${g1Val.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR (₹${(g1Val / 1e7).toFixed(4)} Cr)`);
  console.log(`   Holdings Weight Sum: ${g1Wt.toFixed(4)}%\n`);

  // 4. Groww Arbitrage Fund
  const g2 = parseDisclosureWorkbook(path.join(dir, '78_groww_monthly_portfolio_2024_09.xlsx'), {
    defaultPortfolioMonth: '2026-09-30',
    sheetName: 'IB67'
  });
  console.log('4. GROWW ARBITRAGE (Scheme 154320):');
  console.log(`   Positions: ${g2.holdings.length}`);
  console.log(`   Disclosed AUM: ₹${g2.metadata.disclosedAumCrores} Cr`);
  const g2Val = g2.holdings.reduce((s, h) => s + (h.marketValueInInr || 0), 0);
  const g2Wt = g2.holdings.reduce((s, h) => s + (h.percentageOfNav || 0), 0);
  console.log(`   Holdings Valuation Sum: ₹${g2Val.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR (₹${(g2Val / 1e7).toFixed(4)} Cr)`);
  console.log(`   Holdings Weight Sum: ${g2Wt.toFixed(4)}%\n`);

  // 5. Tata Corporate Bond Fund
  const t1 = parseDisclosureWorkbook(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'), {
    defaultPortfolioMonth: '2024-09-30',
    sheetName: 'TCORPBF'
  });
  console.log('5. TATA CORPORATE BOND FUND (Scheme 149355):');
  console.log(`   Positions: ${t1.holdings.length}`);
  console.log(`   Disclosed AUM: ₹${t1.metadata.disclosedAumCrores} Cr`);
  const t1Val = t1.holdings.reduce((s, h) => s + (h.marketValueInInr || 0), 0);
  const t1Wt = t1.holdings.reduce((s, h) => s + (h.percentageOfNav || 0), 0);
  console.log(`   Holdings Valuation Sum: ₹${t1Val.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR (₹${(t1Val / 1e7).toFixed(4)} Cr)`);
  console.log(`   Holdings Weight Sum: ${t1Wt.toFixed(4)}%\n`);
}

main().catch(console.error);
