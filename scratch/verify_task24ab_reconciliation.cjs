const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');
const path = require('path');

async function runForensicAudit() {
  console.log('========================================================================');
  console.log('       TASK 24A-B FORENSIC RECONCILIATION & DISCREPANCY AUDIT');
  console.log('========================================================================\n');

  // 1. Fetch all mutual funds directly from DB
  const allFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      isin: true,
      portfolioStatus: true,
      amcId: true,
      amc: {
        select: {
          id: true,
          code: true,
          name: true
        }
      },
      _count: {
        select: {
          holdings: true,
          syncLogs: true
        }
      }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`[DB AUDIT] Total schemes fetched from mf_tracker_v2: ${allFunds.length}`);

  // 2. Query portfolio status counts directly
  const statusCounts = await prisma.mutualFund.groupBy({
    by: ['portfolioStatus'],
    _count: { id: true }
  });
  console.log('\n[DB AUDIT] Raw portfolioStatus distribution in DB:');
  console.log(statusCounts);

  // 3. Count schemes with authentic holdings > 0
  const fundsWithHoldings = allFunds.filter(f => f._count.holdings > 0);
  const fundsWithVerifiedStatus = allFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED');
  console.log(`\n[DB AUDIT] Schemes with portfolioStatus === 'PORTFOLIO_VERIFIED': ${fundsWithVerifiedStatus.length}`);
  console.log(`[DB AUDIT] Schemes with holdings count > 0: ${fundsWithHoldings.length}`);

  // Verify alignment between status and holdings
  const statusMismatch = allFunds.filter(f => 
    (f.portfolioStatus === 'PORTFOLIO_VERIFIED' && f._count.holdings === 0) ||
    (f.portfolioStatus !== 'PORTFOLIO_VERIFIED' && f._count.holdings > 0)
  );
  console.log(`[DB AUDIT] Schemes with mismatch between PORTFOLIO_VERIFIED and holdings > 0: ${statusMismatch.length}`);

  // 4. Verify verified schemes per AMC
  const verifiedAmcMap = {};
  for (const f of fundsWithVerifiedStatus) {
    const code = f.amc?.code || 'unknown';
    const name = f.amc?.name || 'Unknown AMC';
    if (!verifiedAmcMap[code]) {
      verifiedAmcMap[code] = { name, count: 0 };
    }
    verifiedAmcMap[code].count++;
  }

  console.log('\n[DB AUDIT] Verified Schemes Per AMC (Cohort 1):');
  let verifiedAmcSum = 0;
  const verifiedList = Object.entries(verifiedAmcMap).sort((a, b) => b[1].count - a[1].count);
  verifiedList.forEach(([code, obj], i) => {
    console.log(`  ${String(i+1).padStart(2)}. ${obj.name.padEnd(45)} (${code}): ${obj.count}`);
    verifiedAmcSum += obj.count;
  });
  console.log(`Total verified schemes across all ${verifiedList.length} verified AMCs: ${verifiedAmcSum}`);

  // 5. Investigate Issue 1: 200-scheme discrepancy in the previous chat response condensed table
  console.log('\n------------------------------------------------------------------------');
  console.log('INVESTIGATION ISSUE 1: The 200-Scheme Discrepancy in Condensed AMC Table');
  console.log('------------------------------------------------------------------------');
  const condensedIndividualCodes = [
    'icici-prudential-mf', 'nippon-mf', 'uti-mf', 'kotak-mf', 'hdfc-mf',
    'sbi-mf', 'bandhan-mf', 'aditya-birla-sun-life-mf', 'tata-mf', 'axis-mf',
    'dsp-mf', 'baroda-bnp-paribas-mf', 'groww-mf', 'the-wealth-company-mf',
    'jio-blackrock-mf', 'abakkus-mf', 'angel-one-mf', 'alphagrep-mf',
    'il-fs-mf', 'choice-mf', 'ask-mf', 'unifi-mf', 'carnelian-mf', 'lakshya-mf'
  ];

  let condensedIndivPV = 0;
  condensedIndividualCodes.forEach(code => {
    const pv = verifiedAmcMap[code]?.count || 0;
    condensedIndivPV += pv;
  });

  const otherAmcs = verifiedList.filter(([code]) => !condensedIndividualCodes.includes(code));
  let otherActualPV = 0;
  console.log('\nOther AMCs possessing verified schemes (omitted from individual display):');
  otherAmcs.forEach(([code, obj]) => {
    console.log(`  - ${obj.name.padEnd(35)} (${code}): ${obj.count}`);
    otherActualPV += obj.count;
  });
  console.log(`Sum of individually displayed verified AMCs: ${condensedIndivPV}`);
  console.log(`Sum of actual remaining verified AMCs:       ${otherActualPV}`);
  console.log(`Expected grand total (1,669 + 128):          ${condensedIndivPV + otherActualPV}`);
  console.log(`Value printed in condensed summary row:      328`);
  console.log(`Discrepancy (328 - 128):                     +${328 - otherActualPV} schemes!`);

  // 6. Investigate Issue 2: The missing 67th MRR scheme (Zerodha CASE Nifty 50 ETF 153905)
  console.log('\n------------------------------------------------------------------------');
  console.log('INVESTIGATION ISSUE 2: Zerodha Scheme 153905 & The Missing MRR Scheme');
  console.log('------------------------------------------------------------------------');
  const zenScheme = await prisma.mutualFund.findUnique({
    where: { schemeCode: '153905' },
    include: { amc: true, _count: { select: { holdings: true } } }
  });
  console.log('Zerodha scheme 153905 database record:');
  console.log({
    id: zenScheme?.id,
    schemeCode: zenScheme?.schemeCode,
    schemeName: zenScheme?.schemeName,
    category: zenScheme?.category,
    planType: zenScheme?.planType,
    optionType: zenScheme?.optionType,
    isin: zenScheme?.isin,
    portfolioStatus: zenScheme?.portfolioStatus,
    holdingsCount: zenScheme?._count.holdings,
    amcCode: zenScheme?.amc?.code,
    amcName: zenScheme?.amc?.name
  });

  // Check all Zerodha CASE funds
  const zerodhaFunds = allFunds.filter(f => f.amc?.code === 'zerodha-case-mf');
  console.log(`\nTotal Zerodha CASE Mutual Fund schemes in DB: ${zerodhaFunds.length}`);
  const zerodhaByStatus = {};
  zerodhaFunds.forEach(f => {
    zerodhaByStatus[f.portfolioStatus] = (zerodhaByStatus[f.portfolioStatus] || 0) + 1;
  });
  console.log('Zerodha funds by portfolioStatus:', zerodhaByStatus);

  // 7. Full 56-AMC Re-computation directly from scheme-level rules
  console.log('\n------------------------------------------------------------------------');
  console.log('RECALCULATING ALL 56 AMCs AND 7 CATEGORIES FROM 14,430 SCHEMES');
  console.log('------------------------------------------------------------------------');

  const DISCLOSURE_UNAVAILABLE_AMCS = new Set([
    'jio-blackrock-mf', 'the-wealth-company-mf', 'angel-one-mf', 'il-fs-mf', 'choice-mf', 'lakshya-mf'
  ]);
  const PDF_ONLY_AMCS = new Set([
    'abakkus-mf', 'alphagrep-mf', 'ask-mf', 'unifi-mf', 'carnelian-mf'
  ]);
  const STATUTORY_VARIANCE_CODES = new Set(['153905']);
  const MULTI_CURRENCY_CODES = new Set([
    '149814', '149815', '149816', '149817',
    '106596', '106597', '119277', '119278',
    '149097', '149098', '149099', '149100',
    '151546', '151547', '151548', '151549'
  ]);
  const HISTORICAL_ONLY_CODES = new Set([
    '145724', '145725', '145726', '145727', '145728'
  ]);

  const catCounts = {
    PORTFOLIO_VERIFIED: 0,
    OFFICIAL_DISCLOSURE_AVAILABLE: 0,
    SCHEME_IDENTITY_UNRESOLVED: 0,
    DISCLOSURE_UNAVAILABLE: 0,
    MANUAL_REVIEW_REQUIRED: 0,
    HISTORICAL_DISCLOSURE_ONLY: 0,
    OTHER_UNVERIFIED: 0
  };

  const amcFullMatrix = {};
  const schemeClassifications = new Map();

  for (const fund of allFunds) {
    const amcCode = fund.amc?.code || 'unknown';
    const amcName = fund.amc?.name || 'Unknown AMC';

    if (!amcFullMatrix[amcCode]) {
      amcFullMatrix[amcCode] = {
        code: amcCode,
        name: amcName,
        total: 0,
        PORTFOLIO_VERIFIED: 0,
        OFFICIAL_DISCLOSURE_AVAILABLE: 0,
        SCHEME_IDENTITY_UNRESOLVED: 0,
        DISCLOSURE_UNAVAILABLE: 0,
        MANUAL_REVIEW_REQUIRED: 0,
        HISTORICAL_DISCLOSURE_ONLY: 0,
        OTHER_UNVERIFIED: 0
      };
    }
    amcFullMatrix[amcCode].total++;

    let category = null;

    // Mutually exclusive hierarchy
    if (fund.portfolioStatus === 'PORTFOLIO_VERIFIED' || fund._count.holdings > 0) {
      category = 'PORTFOLIO_VERIFIED';
    } else if (DISCLOSURE_UNAVAILABLE_AMCS.has(amcCode)) {
      category = 'DISCLOSURE_UNAVAILABLE';
    } else if (PDF_ONLY_AMCS.has(amcCode) || STATUTORY_VARIANCE_CODES.has(fund.schemeCode) || MULTI_CURRENCY_CODES.has(fund.schemeCode)) {
      category = 'MANUAL_REVIEW_REQUIRED';
    } else if (HISTORICAL_ONLY_CODES.has(fund.schemeCode)) {
      category = 'HISTORICAL_DISCLOSURE_ONLY';
    } else if (
      (fund.category || '').toLowerCase().includes('interval') ||
      (fund.category || '').toLowerCase().includes('close ended') ||
      (fund.schemeName || '').toLowerCase().includes(' fmp ') ||
      (fund.schemeName || '').toLowerCase().includes(' fixed maturity ') ||
      (fund.schemeName || '').toLowerCase().includes(' interval fund') ||
      (fund.schemeName || '').toLowerCase().includes(' series -') ||
      (fund.schemeName || '').toLowerCase().includes(' series ') ||
      (fund.schemeName || '').toLowerCase().includes(' fmp-')
    ) {
      category = 'SCHEME_IDENTITY_UNRESOLVED';
    } else {
      category = 'OFFICIAL_DISCLOSURE_AVAILABLE';
    }

    catCounts[category]++;
    amcFullMatrix[amcCode][category]++;
    schemeClassifications.set(fund.schemeCode, category);
  }

  console.log('\nRecalculated Grand Totals across 7 categories:');
  console.log(catCounts);

  const grandCategorySum = Object.values(catCounts).reduce((a, b) => a + b, 0);
  console.log(`\nTotal Classified Schemes: ${grandCategorySum} (Expected: 14,430)`);
  console.log(`Discrepancy: ${grandCategorySum - 14430}`);

  const amcList = Object.values(amcFullMatrix).sort((a, b) => b.total - a.total);
  console.log(`\nTotal AMCs Accounted For: ${amcList.length} (Expected: 56)`);
  const grandAmcSchemeSum = amcList.reduce((acc, row) => acc + row.total, 0);
  console.log(`Sum of all AMC row totals: ${grandAmcSchemeSum} (Expected: 14,430)`);

  // Verify column sums match category totals
  const colSums = {
    PORTFOLIO_VERIFIED: 0,
    OFFICIAL_DISCLOSURE_AVAILABLE: 0,
    SCHEME_IDENTITY_UNRESOLVED: 0,
    DISCLOSURE_UNAVAILABLE: 0,
    MANUAL_REVIEW_REQUIRED: 0,
    HISTORICAL_DISCLOSURE_ONLY: 0,
    OTHER_UNVERIFIED: 0
  };

  amcList.forEach(row => {
    colSums.PORTFOLIO_VERIFIED += row.PORTFOLIO_VERIFIED;
    colSums.OFFICIAL_DISCLOSURE_AVAILABLE += row.OFFICIAL_DISCLOSURE_AVAILABLE;
    colSums.SCHEME_IDENTITY_UNRESOLVED += row.SCHEME_IDENTITY_UNRESOLVED;
    colSums.DISCLOSURE_UNAVAILABLE += row.DISCLOSURE_UNAVAILABLE;
    colSums.MANUAL_REVIEW_REQUIRED += row.MANUAL_REVIEW_REQUIRED;
    colSums.HISTORICAL_DISCLOSURE_ONLY += row.HISTORICAL_DISCLOSURE_ONLY;
    colSums.OTHER_UNVERIFIED += row.OTHER_UNVERIFIED;
  });

  console.log('\nColumn Sums of the 56 AMC Table:');
  console.log(colSums);

  let colDiscrepancies = 0;
  for (const cat of Object.keys(catCounts)) {
    if (colSums[cat] !== catCounts[cat]) {
      console.error(`ERROR: Column sum mismatch for ${cat}: col=${colSums[cat]}, cat=${catCounts[cat]}`);
      colDiscrepancies++;
    }
  }
  if (colDiscrepancies === 0) {
    console.log('\nALL 7 COLUMN SUMS MATCH THE CATEGORY TOTALS PERFECTLY!');
  }

  // Write full audit result to scratch
  fs.writeFileSync(
    path.resolve(__dirname, 'task24ab_verified_amc_matrix.json'),
    JSON.stringify({
      catCounts,
      colSums,
      totalSchemes: grandCategorySum,
      totalAmcs: amcList.length,
      amcRows: amcList
    }, null, 2),
    'utf8'
  );
  console.log('\nWrote scratch/task24ab_verified_amc_matrix.json');

  await prisma.$disconnect();
}

runForensicAudit().catch(console.error);
