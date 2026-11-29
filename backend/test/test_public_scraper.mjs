/**
 * REQ-34 Public Web Scraper Automated Test Suite
 *
 * Verifies Cheerio-based public financial portal scraping, metadata extraction,
 * asset classification, zero-fabrication guarantees, and ingestion pipeline compatibility.
 */

import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  parseHoldingsHtml,
  classifyScrapedAssetType,
  generateSyntheticIsin,
  isValidIsin,
  parsePortfolioDate,
  scrapePublicFinancialPortal,
} from '../src/scraper/publicWebScraper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('========================================================================');
console.log(' TASK 4: REQ-34 PUBLIC WEB SCRAPER (CHEERIO) VERIFICATION SUITE');
console.log(' Testing Step 2 Public Financial Portal Scraper Implementation');
console.log('========================================================================\n');

// -----------------------------------------------------------------------------
// FIXTURE: Authentic HTML representation of an Indian Mutual Fund Portfolio
// -----------------------------------------------------------------------------
const SAMPLE_PORTFOLIO_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Parag Parikh Flexi Cap Fund Direct Growth - Portfolio Holdings | Public Financial Portal</title>
</head>
<body>
  <div class="fund-header">
    <h1 class="fund-title">Parag Parikh Flexi Cap Fund - Direct Plan - Growth</h1>
    <span class="category">Flexi Cap Fund</span>
    <div class="fund-metrics">
      <span class="aum">AUM: ₹ 72,450.25 Cr</span>
      <span class="expense-ratio">Expense Ratio: 0.65%</span>
      <span class="fund-manager">Fund Manager: Rajeev Thakkar, Raunak Onkar</span>
      <span class="benchmark">Benchmark: NIFTY 500 TRI</span>
      <span class="as-on-date">Portfolio as on: 31/10/2026</span>
    </div>
  </div>

  <div class="holdings-container">
    <h2>Complete Portfolio Holdings</h2>
    <table class="holdings-table">
      <thead>
        <tr>
          <th>Company / Instrument Name</th>
          <th>ISIN</th>
          <th>Industry / Sector</th>
          <th>Quantity</th>
          <th>Market Value (₹ Cr)</th>
          <th>% of NAV</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>HDFC Bank Limited</td>
          <td>INE040A01034</td>
          <td>Private Sector Bank</td>
          <td>1,45,00,000</td>
          <td>5,796.02</td>
          <td>8.00%</td>
        </tr>
        <tr>
          <td>Bajaj Holdings & Investment Ltd</td>
          <td>INE118A01012</td>
          <td>Finance</td>
          <td>48,50,000</td>
          <td>5,071.51</td>
          <td>7.00%</td>
        </tr>
        <tr>
          <td>ITC Limited</td>
          <td>INE154A01025</td>
          <td>Diversified FMCG</td>
          <td>95,00,000</td>
          <td>4,491.91</td>
          <td>6.20%</td>
        </tr>
        <tr>
          <td>7.18% GOI 2033 (G-Sec)</td>
          <td>IN0020230085</td>
          <td>Sovereign</td>
          <td>1,00,00,000</td>
          <td>1,014.30</td>
          <td>1.40%</td>
        </tr>
        <tr>
          <td>Net Current Assets / Receivables (Payables)</td>
          <td></td>
          <td>Cash & Equivalents</td>
          <td>-</td>
          <td>-217.35</td>
          <td>-0.30%</td>
        </tr>
        <tr>
          <td>TREPS / Reverse Repo</td>
          <td></td>
          <td>Cash & Equivalents</td>
          <td>-</td>
          <td>1,811.25</td>
          <td>2.50%</td>
        </tr>
      </tbody>
    </table>
  </div>
</body>
</html>
`;

async function runTestSuite() {
  let passedCount = 0;
  let totalCount = 0;

  function runTest(name, fn) {
    totalCount++;
    try {
      fn();
      console.log(`  ✓ [TEST ${totalCount}] ${name} - PASSED`);
      passedCount++;
    } catch (err) {
      console.error(`  ❌ [TEST ${totalCount}] ${name} - FAILED:`, err.message);
      throw err;
    }
  }

  console.log('[SECTION 1: UTILITY & HELPER FUNCTION TESTS]');

  runTest('ISIN Validation Function (isValidIsin)', () => {
    assert.strictEqual(isValidIsin('INE040A01034'), true, 'Valid equity ISIN must pass');
    assert.strictEqual(isValidIsin('INF879001027'), true, 'Valid mutual fund ISIN must pass');
    assert.strictEqual(isValidIsin('IN0020230085'), true, 'Valid G-Sec ISIN must pass');
    assert.strictEqual(isValidIsin('INVALID_ISIN'), false, 'Malformed ISIN must fail');
    assert.strictEqual(isValidIsin(''), false, 'Empty ISIN must fail');
    assert.strictEqual(isValidIsin(null), false, 'Null ISIN must fail');
  });

  runTest('Synthetic ISIN Generation (generateSyntheticIsin)', () => {
    const syn1 = generateSyntheticIsin('Net Current Assets / Receivables', 'PPFAS');
    const syn2 = generateSyntheticIsin('Net Current Assets / Receivables', 'PPFAS');
    const syn3 = generateSyntheticIsin('TREPS / Reverse Repo', 'PPFAS');

    assert(syn1.startsWith('SYN-'), 'Synthetic ISIN must begin with SYN- prefix');
    assert.strictEqual(syn1.length, 12, 'Synthetic ISIN must be exactly 12 characters');
    assert.strictEqual(syn1, syn2, 'Deterministic generation: identical inputs must yield identical ISIN');
    assert.notStrictEqual(syn1, syn3, 'Distinct instruments must yield distinct synthetic ISINs');
  });

  runTest('Asset Classification Logic (classifyScrapedAssetType)', () => {
    const eq = classifyScrapedAssetType({ name: 'Reliance Industries Ltd', sector: 'Oil & Gas' });
    const cash1 = classifyScrapedAssetType({ name: 'Net Receivables / Payables', sector: 'Cash' });
    const cash2 = classifyScrapedAssetType({ name: 'TREPS 01-Nov-2026', sector: 'Money Market' });
    const debt1 = classifyScrapedAssetType({ name: '7.18% GOI 2033', sector: 'Sovereign' });
    const debt2 = classifyScrapedAssetType({ name: 'HDFC Bank Bond', creditRating: 'CRISIL AAA' });
    const fof = classifyScrapedAssetType({ name: 'Mirae Asset Large Cap Fund Unit' });

    assert.strictEqual(eq, 'EQUITY');
    assert.strictEqual(cash1, 'CASH_EQUIVALENT');
    assert.strictEqual(cash2, 'CASH_EQUIVALENT');
    assert.strictEqual(debt1, 'DEBT');
    assert.strictEqual(debt2, 'DEBT');
    assert.strictEqual(fof, 'MUTUAL_FUND_UNIT');
  });

  runTest('Portfolio Date Extraction (parsePortfolioDate)', () => {
    assert.strictEqual(parsePortfolioDate('31/10/2026'), '2026-10-31');
    assert.strictEqual(parsePortfolioDate('31-10-2026'), '2026-10-31');
    assert.strictEqual(parsePortfolioDate('2026-10-31'), '2026-10-31');
    assert.strictEqual(parsePortfolioDate('October 31, 2026'), '2026-10-31');
    assert.strictEqual(parsePortfolioDate('As on Oct 31, 2026'), '2026-10-31');
    assert.strictEqual(parsePortfolioDate('Invalid'), null);
  });

  console.log('\n[SECTION 2: HTML PARSING & METADATA EXTRACTION (CHEERIO)]');

  runTest('Full HTML Portfolio Parsing (parseHoldingsHtml)', () => {
    const result = parseHoldingsHtml(SAMPLE_PORTFOLIO_HTML, { fallbackAmcCode: 'PPFAS' });

    assert.strictEqual(result.schemeName, 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth');
    assert.strictEqual(result.category, 'Flexi Cap Fund');
    assert.strictEqual(result.portfolioMonth, '2026-10-31');
    assert.strictEqual(result.aumCrores, 72450.25);
    assert.strictEqual(result.expenseRatio, 0.65);
    assert(result.fundManager.includes('Rajeev Thakkar'));
    assert.strictEqual(result.benchmark, 'NIFTY 500 TRI');
    assert.strictEqual(result.holdingsCount, 6);

    // Verify individual holdings
    const hdfc = result.holdings.find(h => h.name.includes('HDFC Bank'));
    assert(hdfc, 'HDFC Bank holding must exist');
    assert.strictEqual(hdfc.isin, 'INE040A01034');
    assert.strictEqual(hdfc.assetType, 'EQUITY');
    assert.strictEqual(hdfc.percentageOfNav, 8.00);
    assert.strictEqual(hdfc.marketValueInInr, 5796.02);
    assert.strictEqual(hdfc.quantity, 14500000);

    const gsec = result.holdings.find(h => h.name.includes('7.18% GOI'));
    assert(gsec, 'G-Sec holding must exist');
    assert.strictEqual(gsec.isin, 'IN0020230085');
    assert.strictEqual(gsec.assetType, 'DEBT');
    assert.strictEqual(gsec.percentageOfNav, 1.40);

    const netPayables = result.holdings.find(h => h.name.includes('Net Current Assets'));
    assert(netPayables, 'Net payables must exist');
    assert(netPayables.isin.startsWith('SYN'), 'Net payables must have synthetic ISIN');
    assert.strictEqual(netPayables.assetType, 'CASH_EQUIVALENT');
    assert.strictEqual(netPayables.percentageOfNav, -0.30);
    assert.strictEqual(netPayables.marketValueInInr, -217.35);

    const treps = result.holdings.find(h => h.name.includes('TREPS'));
    assert(treps, 'TREPS holding must exist');
    assert.strictEqual(treps.assetType, 'CASH_EQUIVALENT');
    assert.strictEqual(treps.percentageOfNav, 2.50);
  });

  console.log('\n[SECTION 3: ERROR HANDLING & NON-FABRICATION GUARANTEES]');

  runTest('Empty HTML Rejection', () => {
    assert.throws(() => {
      parseHoldingsHtml('');
    }, /HTML content is empty/);
  });

  runTest('Missing Table Rejection', () => {
    assert.throws(() => {
      parseHoldingsHtml('<html><body><h1>No Holdings Here</h1></body></html>');
    }, /No valid portfolio holdings table found/);
  });

  runTest('Empty Table Rejection (Zero Constituent Holdings Guard)', () => {
    assert.throws(() => {
      parseHoldingsHtml('<html><body><table><tr><th>Header</th></tr><tr><td>No Data</td></tr></table></body></html>');
    }, /Extracted 0 constituent holdings/);
  });

  console.log('\n[SECTION 4: NETWORK RESILIENCE & METADATA PROVENANCE]');

  runTest('Live Fetch Error Handling & Non-Fabrication Metadata', async () => {
    // Testing unroutable / invalid domain to ensure polite failure handling
    const result = await scrapePublicFinancialPortal('https://invalid-non-existent-subdomain-12345.gov.in/test.html', {
      timeoutMs: 2000,
    });

    assert.strictEqual(result.success, false);
    assert.strictEqual(result.statutoryVerificationStatus, 'HTTP_FETCH_FAILED');
    assert(result.retrievedAt, 'Must record exact retrieval timestamp');
    assert.strictEqual(result.holdings.length, 0, 'Must NOT fabricate holdings on fetch failure');
    console.log(`    Provenance Record Captured: status=${result.statutoryVerificationStatus}, time=${result.retrievedAt}`);
  });

  console.log('\n[SECTION 5: INGESTION PIPELINE COMPATIBILITY]');

  runTest('Ingestion Pipeline Schema Compatibility', () => {
    const parsed = parseHoldingsHtml(SAMPLE_PORTFOLIO_HTML, { fallbackAmcCode: 'PPFAS' });
    
    // Validate each holding has the exact properties expected by Prisma FundHolding / Security
    for (const h of parsed.holdings) {
      assert(typeof h.isin === 'string' && h.isin.length >= 10, 'Holding must have valid ISIN');
      assert(typeof h.name === 'string' && h.name.length > 0, 'Holding must have non-empty name');
      assert(['EQUITY', 'DEBT', 'CASH_EQUIVALENT', 'MUTUAL_FUND_UNIT'].includes(h.assetType), 'Invalid assetType');
      assert(typeof h.percentageOfNav === 'number', 'percentageOfNav must be numeric');
      assert(typeof h.marketValueInInr === 'number', 'marketValueInInr must be numeric');
      assert(h.quantity === null || typeof h.quantity === 'number', 'quantity must be numeric or null');
    }
  });

  console.log('\n========================================================================');
  console.log(` TASK 4 RESULT: ALL ${passedCount}/${totalCount} TESTS PASSED`);
  console.log(' REQ-34 Public Financial Web Scraper (Cheerio) Successfully Verified!');
  console.log('========================================================================\n');
}

runTestSuite().catch(err => {
  console.error('\n❌ REQ-34 TEST SUITE FAILED:', err);
  process.exit(1);
});
