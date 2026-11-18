const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();
const { AMC_STATUTORY_REGISTRY } = require('../backend/src/scraper/sourceRegistry.js');

async function reconcile() {
  console.log('Fetching all 14,430 schemes from mf_tracker_v2...');
  const allFunds = await prisma.mutualFund.findMany({
    include: {
      amc: true,
      _count: { select: { holdings: true, syncLogs: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Fetched: ${allFunds.length} total schemes.`);

  // Define known sets
  const UNAVAILABLE_AMCS = ['jio-blackrock-mf', 'the-wealth-company-mf', 'angel-one-mf', 'il-fs-mf', 'choice-mf', 'lakshya-mf'];
  const PDF_ONLY_AMCS = ['abakkus-mf', 'alphagrep-mf', 'ask-mf', 'unifi-mf', 'carnelian-mf'];

  const HISTORICAL_ONLY_CODES = new Set(['150774', '148818', '145244']);
  const STATUTORY_VARIANCE_CODES = new Set(['152378', '152914', '153905']);
  const MULTI_CURRENCY_CODES = new Set(['114032', '149591', '129332', '149257', '105952', '149021']);
  const CODE_MISMATCH_CODES = new Set(['154706', '144414', '118671']);

  const counts = {
    PORTFOLIO_VERIFIED: 0,
    OFFICIAL_DISCLOSURE_AVAILABLE: 0,
    DISCLOSURE_UNAVAILABLE: 0,
    SCHEME_IDENTITY_UNRESOLVED: 0,
    MANUAL_REVIEW_REQUIRED: 0,
    HISTORICAL_DISCLOSURE_ONLY: 0,
    OTHER_UNVERIFIED: 0,
  };

  const amcBreakdown = {};

  for (const f of allFunds) {
    const amcCode = f.amc?.code || 'unknown';
    if (!amcBreakdown[amcCode]) {
      amcBreakdown[amcCode] = {
        name: f.amc?.name,
        total: 0,
        PORTFOLIO_VERIFIED: 0,
        OFFICIAL_DISCLOSURE_AVAILABLE: 0,
        DISCLOSURE_UNAVAILABLE: 0,
        SCHEME_IDENTITY_UNRESOLVED: 0,
        MANUAL_REVIEW_REQUIRED: 0,
        HISTORICAL_DISCLOSURE_ONLY: 0,
        OTHER_UNVERIFIED: 0,
      };
    }
    amcBreakdown[amcCode].total++;

    let category = null;

    // 1. Verified
    if (f.portfolioStatus === 'PORTFOLIO_VERIFIED' || f._count.holdings > 0) {
      category = 'PORTFOLIO_VERIFIED';
    }
    // 2. Historical only (stale reporting period)
    else if (HISTORICAL_ONLY_CODES.has(f.schemeCode)) {
      category = 'HISTORICAL_DISCLOSURE_ONLY';
    }
    // 3. Disclosure Unavailable (nascent / unreleased / quarantined)
    else if (UNAVAILABLE_AMCS.includes(amcCode)) {
      category = 'DISCLOSURE_UNAVAILABLE';
    }
    // 4. Manual Review: PDF-only format OR weight variance OR multi-currency FX
    else if (PDF_ONLY_AMCS.includes(amcCode) || STATUTORY_VARIANCE_CODES.has(f.schemeCode) || MULTI_CURRENCY_CODES.has(f.schemeCode)) {
      category = 'MANUAL_REVIEW_REQUIRED';
    }
    // 5. Scheme identity unresolved (known alias mismatch or closed FMP series tranches)
    else if (CODE_MISMATCH_CODES.has(f.schemeCode)) {
      category = 'SCHEME_IDENTITY_UNRESOLVED';
    }
    // Check if fund is a closed-ended FMP or Interval fund with series identifier in name/category
    else if (
      (f.category || '').toLowerCase().includes('interval') ||
      (f.category || '').toLowerCase().includes('close ended') ||
      (f.schemeName || '').toLowerCase().includes(' fmp ') ||
      (f.schemeName || '').toLowerCase().includes(' fixed maturity ') ||
      (f.schemeName || '').toLowerCase().includes(' interval fund') ||
      (f.schemeName || '').toLowerCase().includes(' series -') ||
      (f.schemeName || '').toLowerCase().includes(' series ')
    ) {
      category = 'SCHEME_IDENTITY_UNRESOLVED';
    }
    // 6. Official Disclosure Available (standard open-ended funds in AMCs publishing Excel workbooks)
    else {
      category = 'OFFICIAL_DISCLOSURE_AVAILABLE';
    }

    counts[category]++;
    amcBreakdown[amcCode][category]++;
  }

  console.log('\n=== RECONCILIATION SUMMARY ===');
  console.log(counts);
  const sumCounts = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`Total classified: ${sumCounts} / Expected: ${allFunds.length}`);
  console.log(`Discrepancy: ${sumCounts - allFunds.length}`);

  console.log('\n=== AMC COUNT CHECK ===');
  console.log(`Total AMCs: ${Object.keys(amcBreakdown).length}`);
  const sumAmcTotals = Object.values(amcBreakdown).reduce((s, a) => s + a.total, 0);
  console.log(`Total schemes across all AMCs: ${sumAmcTotals}`);

  await prisma.$disconnect();
}

reconcile().catch(console.error);
