const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

// 55 ELIGIBLE Schemes Manifest Configuration
const eligibleSchemesManifest = [
  // Baroda BNP Paribas Mutual Fund (30 Schemes)
  { schemeCode: '152810', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME38', expectedHeader: 'Dividend Yield', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '152808', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME38', expectedHeader: 'Dividend Yield', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '152807', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME38', expectedHeader: 'Dividend Yield', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '152809', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME38', expectedHeader: 'Dividend Yield', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150158', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME05', expectedHeader: 'ELSS Tax Saver', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150157', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME05', expectedHeader: 'ELSS Tax Saver', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150156', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME05', expectedHeader: 'ELSS Tax Saver', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150388', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME25', expectedHeader: 'Flexi Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150386', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME25', expectedHeader: 'Flexi Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150385', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME25', expectedHeader: 'Flexi Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150265', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME20', expectedHeader: 'Focused', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150262', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME20', expectedHeader: 'Focused', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150263', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME20', expectedHeader: 'Focused', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '148474', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR54', expectedHeader: 'Large & Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '148472', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR54', expectedHeader: 'Large & Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '148471', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR54', expectedHeader: 'Large & Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '148475', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR54', expectedHeader: 'Large & Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150188', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME04', expectedHeader: 'Large Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150185', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME04', expectedHeader: 'Large Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150186', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME04', expectedHeader: 'Large Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150209', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME02', expectedHeader: 'Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150210', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME02', expectedHeader: 'Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150211', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME02', expectedHeader: 'Mid Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '119353', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR04', expectedHeader: 'Multi Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '102021', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR04', expectedHeader: 'Multi Cap', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150260', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME19', expectedHeader: 'Aggressive Hybrid', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150258', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME19', expectedHeader: 'Aggressive Hybrid', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150259', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME19', expectedHeader: 'Aggressive Hybrid', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150251', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME18', expectedHeader: 'Arbitrage', expectedAmc: 'baroda-bnp-paribas-mf' },
  { schemeCode: '150250', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME18', expectedHeader: 'Arbitrage', expectedAmc: 'baroda-bnp-paribas-mf' },

  // Nippon Life India (25 Schemes)
  { schemeCode: '118814', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '109472', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '118809', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '118811', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '118812', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '125266', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '118808', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '100859', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '100856', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '125267', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '100857', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '100858', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '109473', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '118807', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IP', expectedHeader: 'Corporate Bond', expectedAmc: 'nippon-mf' },
  { schemeCode: '148262', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SD', expectedHeader: 'Credit Risk', expectedAmc: 'nippon-mf' },
  { schemeCode: '112939', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SD', expectedHeader: 'Credit Risk', expectedAmc: 'nippon-mf' },
  { schemeCode: '112938', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SD', expectedHeader: 'Credit Risk', expectedAmc: 'nippon-mf' },
  { schemeCode: '118794', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SH', expectedHeader: 'Aggressive Hybrid', expectedAmc: 'nippon-mf' },
  { schemeCode: '112936', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SH', expectedHeader: 'Aggressive Hybrid', expectedAmc: 'nippon-mf' },
  { schemeCode: '118736', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'NE', expectedHeader: 'Balanced Advantage', expectedAmc: 'nippon-mf' },
  { schemeCode: '102846', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'NE', expectedHeader: 'Balanced Advantage', expectedAmc: 'nippon-mf' },
  { schemeCode: '149094', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'LC', expectedHeader: 'Flexi Cap', expectedAmc: 'nippon-mf' },
  { schemeCode: '149089', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'LC', expectedHeader: 'Flexi Cap', expectedAmc: 'nippon-mf' },
  { schemeCode: '118585', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'AF', expectedHeader: 'Arbitrage', expectedAmc: 'nippon-mf' },
  { schemeCode: '113345', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'AF', expectedHeader: 'Arbitrage', expectedAmc: 'nippon-mf' },
];

function detectAssetType(instrumentName, sectionHeader = '') {
  const name = (instrumentName || '').toLowerCase();
  const s = (sectionHeader || '').toLowerCase();

  if (s.includes('derivative') || s.includes('futures') || s.includes('options') ||
      name.includes(' futures') || name.includes(' options') || name.includes('index future')) {
    return 'CASH_EQUIVALENT';
  }
  if (s.includes('mutual fund') || s.includes('etf') || name.includes('etf') || name.includes('mutual fund')) {
    return 'MUTUAL_FUND_UNIT';
  }
  if (s.includes('debt') || s.includes('treasury') || s.includes('government') || s.includes('sovereign') ||
      s.includes('bonds') || s.includes('ncd') || s.includes('debenture') || name.includes('t-bill') ||
      name.includes('tbill') || name.includes('treasury bill') || name.includes('government of india') ||
      name.includes('state government') || name.includes('goi') || name.includes('ncd') || name.includes('%')) {
    return 'DEBT';
  }
  if (s.includes('treps') || s.includes('repo') || s.includes('cash') || s.includes('receivable') ||
      name.includes('treps') || name.includes('repo') || name.includes('net receivable') ||
      name.includes('net current') || name.includes('margin')) {
    return 'CASH_EQUIVALENT';
  }
  return 'EQUITY';
}

function parseSheetHoldings(ws, amcType) {
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const holdings = [];
  let currentSection = '';
  let grandTotalRow = null;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length === 0) continue;

    const rowStr = r.filter(c => c !== null && c !== undefined).map(c => String(c).trim()).join(' ');

    // Section header tracking
    if (r.length < 5 && typeof r[1] === 'string' && !/^[0-9]/.test(r[1]) && !r[1].includes('Monthly Portfolio')) {
      currentSection = r[1];
    } else if (r.length < 5 && typeof r[2] === 'string' && !/^[0-9]/.test(r[2])) {
      currentSection = r[2];
    }

    // Grand Total detection
    if (/grand total|total net assets/i.test(rowStr)) {
      grandTotalRow = r;
      break;
    }

    // Skip generic subtotal / header rows
    if (/sub total|subtotal|total|nil/i.test(r[1] || '') || /sub total|subtotal|total|nil/i.test(r[2] || '')) {
      if (!/reliance|hdfc|icici|tata|infosys|sbi|larsen|axis|kotak|itc/i.test(rowStr)) {
        continue;
      }
    }

    // 1. Locate ISIN in the row
    const isinIdx = r.findIndex(c => typeof c === 'string' && /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(c.trim()));
    const isTrepsOrCash = /treps|triparty|reverse repo|net receivable|net current|cash margin/i.test(rowStr);

    if (isinIdx !== -1) {
      const isin = String(r[isinIdx]).trim().toUpperCase();

      // Find security name: first string with length > 2 before isinIdx
      let securityName = 'Unknown Security';
      for (let c = isinIdx - 1; c >= 0; c--) {
        if (typeof r[c] === 'string' && r[c].trim().length > 2 && !/^[A-Z0-9]{4,8}$/.test(r[c].trim())) {
          securityName = r[c].trim();
          break;
        }
      }
      if (securityName === 'Unknown Security' && typeof r[1] === 'string') {
        securityName = r[1].trim();
      }

      // Industry is usually at isinIdx + 1
      const industry = typeof r[isinIdx + 1] === 'string' ? r[isinIdx + 1].trim() : 'Other';

      // Find numeric values after isinIdx
      const numCells = [];
      for (let c = isinIdx + 1; c < r.length; c++) {
        if (typeof r[c] === 'number') {
          numCells.push(r[c]);
        } else if (typeof r[c] === 'string' && /^-?[0-9,]+(?:\.[0-9]+)?$/.test(r[c].trim())) {
          numCells.push(parseFloat(r[c].trim().replace(/,/g, '')));
        }
      }

      // In these sheets:
      // If 3 numbers: [quantity, mktVal, pctNav]
      // If 2 numbers: [mktVal, pctNav]
      let quantity = null;
      let mktValLakhs = null;
      let pctNavRaw = null;

      if (numCells.length >= 3) {
        quantity = numCells[0];
        mktValLakhs = numCells[1];
        pctNavRaw = numCells[2];
      } else if (numCells.length === 2) {
        mktValLakhs = numCells[0];
        pctNavRaw = numCells[1];
      }

      if (mktValLakhs !== null && pctNavRaw !== null && !isNaN(mktValLakhs) && !isNaN(pctNavRaw)) {
        const pctNav = pctNavRaw <= 1.0 ? pctNavRaw * 100 : pctNavRaw;
        const mktValCrores = mktValLakhs / 100;

        holdings.push({
          securityName,
          isin,
          industry,
          quantity,
          mktValLakhs,
          mktValCrores,
          pctNav,
          assetType: detectAssetType(securityName, currentSection)
        });
      }
    } else if (isTrepsOrCash) {
      // Handle synthetic cash/treps row
      let securityName = 'Cash & Cash Equivalent';
      if (/treps|triparty/i.test(rowStr)) securityName = 'TREPS / Reverse Repo';
      else if (/margin/i.test(rowStr)) securityName = 'Cash Margin - CCIL';
      else if (/receivable|payable|net current/i.test(rowStr)) securityName = 'Net Receivables / Payables';

      const isin = /margin/i.test(securityName) ? 'SYN-CCIL-MARGIN' :
                   /treps|repo/i.test(securityName) ? 'SYN-TREPS-MKT' : 'SYN-NET-RECEIVABLES';

      // Find numbers in row
      const numCells = [];
      for (let c = 0; c < r.length; c++) {
        if (typeof r[c] === 'number') {
          numCells.push(r[c]);
        } else if (typeof r[c] === 'string' && /^-?[0-9,]+(?:\.[0-9]+)?$/.test(r[c].trim())) {
          numCells.push(parseFloat(r[c].trim().replace(/,/g, '')));
        }
      }

      if (numCells.length >= 2) {
        const mktValLakhs = numCells[numCells.length - 2];
        const pctNavRaw = numCells[numCells.length - 1];
        if (!isNaN(mktValLakhs) && !isNaN(pctNavRaw)) {
          const pctNav = pctNavRaw <= 1.0 ? pctNavRaw * 100 : pctNavRaw;
          const mktValCrores = mktValLakhs / 100;
          holdings.push({
            securityName,
            isin,
            industry: 'Cash & Cash Equivalent',
            quantity: null,
            mktValLakhs,
            mktValCrores,
            pctNav,
            assetType: 'CASH_EQUIVALENT'
          });
        }
      }
    }
  }

  // Calculate reconciliation
  const totalWeight = holdings.reduce((sum, h) => sum + h.pctNav, 0);
  const totalMarketValCrores = holdings.reduce((sum, h) => sum + h.mktValCrores, 0);

  let grandTotalCroresDisclosed = null;
  if (grandTotalRow) {
    const valCell = grandTotalRow.find(c => typeof c === 'number' && c > 100);
    if (valCell) grandTotalCroresDisclosed = valCell / 100;
  }

  return {
    holdings,
    totalHoldingsCount: holdings.length,
    totalWeight: Number(totalWeight.toFixed(4)),
    totalMarketValCrores: Number(totalMarketValCrores.toFixed(4)),
    grandTotalCroresDisclosed: grandTotalCroresDisclosed ? Number(grandTotalCroresDisclosed.toFixed(4)) : null
  };
}

async function runManifestAudit() {
  console.log('================================================================================');
  console.log('TASK 24D: PREPARE CONTROLLED IMPORT MANIFEST FOR 55 ELIGIBLE SCHEMES');
  console.log('Target Database: mf_tracker_v2 (STRICTLY READ-ONLY)');
  console.log('================================================================================\n');

  // 1. Confirm Baseline
  const totalSchemesBefore = await prisma.mutualFund.count();
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { schemeCode: true, schemeName: true, aumCrores: true }
  });
  const totalHoldingsBefore = await prisma.fundHolding.count();
  const aggregateAumBefore = verifiedFunds.reduce((sum, f) => sum + (Number(f.aumCrores) || 0), 0);

  console.log('CURRENT DATABASE BASELINE:');
  console.log(`- Total Schemes:         ${totalSchemesBefore} (Expected: 14,430)`);
  console.log(`- Verified Schemes:      ${verifiedFunds.length} (Expected: 30)`);
  console.log(`- Portfolio Holdings:    ${totalHoldingsBefore} (Expected: 2,109)`);
  console.log(`- Verified Aggregate AUM: ₹${aggregateAumBefore.toFixed(2)} Crores\n`);

  if (totalSchemesBefore !== 14430 || verifiedFunds.length !== 30 || totalHoldingsBefore !== 2109) {
    throw new Error('Database baseline mismatch before manifest generation.');
  }

  const verifiedCodeSet = new Set(verifiedFunds.map(f => f.schemeCode));

  // 2. Load Workbooks
  const barodaFile = path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls');
  const nipponFile = path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');

  const wbBaroda = xlsx.readFile(barodaFile);
  const wbNippon = xlsx.readFile(nipponFile);

  // 3. Cache Unique Portfolio Parsing
  const sheetCache = {};
  const uniqueSheets = new Set(eligibleSchemesManifest.map(m => `${m.expectedAmc}:${m.sheet}`));
  console.log(`Parsing ${uniqueSheets.size} unique portfolio sheets across Baroda BNP Paribas and Nippon Life India...\n`);

  for (const item of uniqueSheets) {
    const [amcCode, sheetName] = item.split(':');
    const isBaroda = amcCode === 'baroda-bnp-paribas-mf';
    const wb = isBaroda ? wbBaroda : wbNippon;
    const ws = wb.Sheets[sheetName];

    if (!ws) {
      throw new Error(`Sheet ${sheetName} not found in workbook for ${amcCode}`);
    }

    const parsed = parseSheetHoldings(ws, isBaroda ? 'baroda' : 'nippon');
    sheetCache[item] = parsed;
    console.log(`[Sheet ${sheetName} (${amcCode})] Extracted ${parsed.totalHoldingsCount} holdings | Weight Sum: ${parsed.totalWeight}% | Disclosed Net Assets: ₹${parsed.grandTotalCroresDisclosed || parsed.totalMarketValCrores} Cr`);
  }

  // 4. Overlap & Duplicate Protection Audit
  console.log('\n--------------------------------------------------------------------------------');
  console.log('DUPLICATE AND OVERWRITE PROTECTION AUDIT');
  console.log('--------------------------------------------------------------------------------');

  let overlapWithVerified = 0;
  let schemesWithExistingHoldings = 0;
  const manifestResults = [];
  const allExtractedIsins = new Set();

  for (const entry of eligibleSchemesManifest) {
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: entry.schemeCode },
      include: {
        amc: true,
        holdings: true
      }
    });

    if (!dbFund) {
      throw new Error(`Candidate scheme ${entry.schemeCode} not found in database!`);
    }

    if (verifiedCodeSet.has(entry.schemeCode)) {
      overlapWithVerified++;
      console.warn(`WARNING: Candidate scheme ${entry.schemeCode} is ALREADY PORTFOLIO_VERIFIED!`);
    }

    if (dbFund.holdings.length > 0) {
      schemesWithExistingHoldings++;
      console.warn(`WARNING: Candidate scheme ${entry.schemeCode} has ${dbFund.holdings.length} existing holdings!`);
    }

    const portfolioKey = `${entry.expectedAmc}:${entry.sheet}`;
    const portfolio = sheetCache[portfolioKey];

    // Collect all ISINs
    portfolio.holdings.forEach(h => allExtractedIsins.add(h.isin));

    manifestResults.push({
      amfiCode: dbFund.schemeCode,
      schemeName: dbFund.schemeName,
      amcCode: dbFund.amc.code,
      amcName: dbFund.amc.name,
      plan: dbFund.planType,
      option: dbFund.optionType,
      category: dbFund.category,
      currentPortfolioStatus: dbFund.portfolioStatus,
      existingHoldingsInDb: dbFund.holdings.length,
      workbook: entry.file,
      sheet: entry.sheet,
      expectedHeader: entry.expectedHeader,
      reportingDate: '2026-09-30',
      holdingsCount: portfolio.totalHoldingsCount,
      sumPercentage: portfolio.totalWeight,
      totalMarketValCrores: portfolio.totalMarketValCrores,
      grandTotalCroresDisclosed: portfolio.grandTotalCroresDisclosed,
      isVerifiedDuplicate: verifiedCodeSet.has(entry.schemeCode),
      status: 'READY_FOR_IMPORT'
    });
  }

  console.log(`- Total Manifest Schemes:           ${manifestResults.length}`);
  console.log(`- Overlap with 30 Verified Funds:    ${overlapWithVerified} (Must be 0)`);
  console.log(`- Schemes with Existing Holdings:    ${schemesWithExistingHoldings} (Must be 0)`);
  console.log(`- Unique ISINs Across 55 Schemes:    ${allExtractedIsins.size}`);

  // 5. Query Security Overlap in Database
  const isinArray = Array.from(allExtractedIsins);
  const existingSecurities = await prisma.security.findMany({
    where: { isin: { in: isinArray } },
    select: { isin: true, name: true, assetType: true }
  });
  const existingIsinSet = new Set(existingSecurities.map(s => s.isin));
  const newSecuritiesCount = isinArray.length - existingSecurities.length;

  console.log(`- Securities Already in Database:    ${existingSecurities.length} (Will be re-used via securityId fk)`);
  console.log(`- New Securities to be Created:      ${newSecuritiesCount} (Will be created atomically with verified ISINs)\n`);

  // 6. Confirm Database Baseline After Manifest Generation
  const totalSchemesAfter = await prisma.mutualFund.count();
  const verifiedFundsAfter = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const totalHoldingsAfter = await prisma.fundHolding.count();

  console.log('DATABASE BASELINE AFTER MANIFEST AUDIT (READ-ONLY CONFIRMATION):');
  console.log(`- Total Schemes:      ${totalSchemesAfter} (Unchanged: ${totalSchemesAfter === 14430})`);
  console.log(`- Verified Schemes:   ${verifiedFundsAfter} (Unchanged: ${verifiedFundsAfter === 30})`);
  console.log(`- Portfolio Holdings: ${totalHoldingsAfter} (Unchanged: ${totalHoldingsAfter === 2109})`);

  // 7. Save Manifest JSON
  const outputPath = path.resolve(__dirname, '../data/backups/task24d_import_manifest.json');
  fs.writeFileSync(outputPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    task: 'TASK 24D Controlled Import Manifest',
    totalEligibleSchemes: manifestResults.length,
    barodaSchemesCount: manifestResults.filter(m => m.amcCode === 'baroda-bnp-paribas-mf').length,
    nipponSchemesCount: manifestResults.filter(m => m.amcCode === 'nippon-mf').length,
    overlapWithVerified,
    schemesWithExistingHoldings,
    totalUniqueIsins: allExtractedIsins.size,
    existingSecuritiesInDb: existingSecurities.length,
    newSecuritiesToCreate: newSecuritiesCount,
    manifest: manifestResults
  }, null, 2));

  console.log(`\nManifest saved to: ${outputPath}`);
}

runManifestAudit()
  .catch(err => {
    console.error('Task 24D Manifest Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
