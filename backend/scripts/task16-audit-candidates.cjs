const fs = require('fs');
const path = require('path');

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

async function testCandidate(candidate) {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const filePath = path.join(baseDataDir, candidate.file);

  console.log(`\n======================================================================`);
  console.log(`CANDIDATE: [${candidate.amfiCode}] ${candidate.schemeName}`);
  console.log(`File: ${candidate.file} | Sheet: ${candidate.sheet}`);
  console.log(`======================================================================`);

  try {
    const res = parseDisclosureWorkbook(filePath, {
      sheetName: candidate.sheet,
      defaultPortfolioMonth: '2026-09-30'
    });

    const holdings = res.holdings;
    const isins = holdings.map(h => h.isin);
    const isinSet = new Set(isins);
    const sumPct = holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const sumVal = holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    const aumCrores = (sumVal / 1e7).toFixed(2);

    const assetCounts = {};
    holdings.forEach(h => assetCounts[h.assetType] = (assetCounts[h.assetType] || 0) + 1);

    const misclassified = holdings.filter(h => {
      const n = (h.name || '').toLowerCase();
      return (n.includes('treps') || n.includes('repo') || n.includes('cash margin') || n.includes('net current')) && h.assetType === 'EQUITY';
    });

    console.log(`  Holdings count: ${holdings.length}`);
    console.log(`  Unique ISINs: ${isinSet.size} / ${holdings.length} (Duplicates: ${holdings.length - isinSet.size})`);
    console.log(`  Sum %: ${sumPct.toFixed(4)}%`);
    console.log(`  AUM: ₹${aumCrores} Cr (₹${sumVal.toLocaleString('en-IN')})`);
    console.log(`  Asset Types:`, JSON.stringify(assetCounts));
    console.log(`  Misclassified Repo: ${misclassified.length}`);
    console.log(`  First 2 holdings:`, holdings.slice(0, 2).map(h => ({ isin: h.isin, name: h.name, pct: h.percentageOfNav, type: h.assetType })));
    console.log(`  Last 2 holdings:`, holdings.slice(-2).map(h => ({ isin: h.isin, name: h.name, pct: h.percentageOfNav, type: h.assetType })));

    return {
      ...candidate,
      holdingsCount: holdings.length,
      sumPct: sumPct.toFixed(4),
      aumCrores,
      assetCounts,
      isClean: isinSet.size === holdings.length && misclassified.length === 0
    };
  } catch (err) {
    console.error(`  FAIL: ${err.message}`);
    return { ...candidate, error: err.message, isClean: false };
  }
}

async function main() {
  const candidates = [
    // 1. Nippon Focused
    {
      amfiCode: '118692',
      schemeName: 'Nippon India Focused Fund',
      isin: 'INF204K01F95',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'LE',
      amc: 'Nippon Life India Asset Management Limited'
    },
    // 2. Nippon Value
    {
      amfiCode: '118784',
      schemeName: 'Nippon India Value Fund',
      isin: 'INF204K01K49',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'SE',
      amc: 'Nippon Life India Asset Management Limited'
    },
    // 3. Nippon Vision
    {
      amfiCode: '118678',
      schemeName: 'Nippon India Vision Large & Mid Cap Fund',
      isin: 'INF204K01F20',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'GS',
      amc: 'Nippon Life India Asset Management Limited'
    },
    // 4. Groww ELSS Tax Saver
    {
      amfiCode: '141808',
      schemeName: 'Groww ELSS Tax Saver Fund',
      isin: 'INF666M01DK7',
      file: '78_groww_monthly_portfolio_2024_09.xlsx',
      sheet: 'IB11',
      amc: 'Groww Mutual Fund'
    },
    // 5. Baroda BNP Paribas Large Cap
    {
      amfiCode: '150187',
      schemeName: 'Baroda BNP Paribas Large Cap Fund',
      isin: 'INF251K01HN7',
      file: '69_baroda_bnpparibas_2024_09.xls',
      sheet: 'T0ME04',
      amc: 'Baroda BNP Paribas Mutual Fund'
    },
    // 6. Baroda BNP Paribas ELSS Tax Saver
    {
      amfiCode: '150159',
      schemeName: 'Baroda BNP Paribas ELSS Tax Saver Fund',
      isin: 'INF251K01HF3',
      file: '69_baroda_bnpparibas_2024_09.xls',
      sheet: 'T0ME05',
      amc: 'Baroda BNP Paribas Mutual Fund'
    },
    // 7. Baroda BNP Paribas Flexi Cap
    {
      amfiCode: '150387',
      schemeName: 'Baroda BNP Paribas Flexi Cap Fund',
      isin: 'INF251K01QZ2',
      file: '69_baroda_bnpparibas_2024_09.xls',
      sheet: 'T0ME25',
      amc: 'Baroda BNP Paribas Mutual Fund'
    }
  ];

  for (const c of candidates) {
    await testCandidate(c);
  }
}

main().catch(console.error);
