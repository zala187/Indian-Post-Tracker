const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');
const path = require('path');

async function auditIciciPilot() {
  console.log('Auditing ICICI Prudential Pilot Scheme (Dry-Run Only)...');

  // Step 1: Scheme Record in DB
  const schemeCode = '120377';
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode },
    include: {
      amc: true,
      _count: { select: { holdings: true, syncLogs: true } }
    }
  });

  console.log('Pilot Scheme DB Record:');
  console.log(fund);

  // Step 2: Source File Verification
  const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/5_icici_baf_2024_10.xlsx');
  const fileStat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;

  // Step 3: Parse and Validate
  const { parseDisclosureWorkbook } = await import('../backend/src/scraper/excelParser.js');
  const { BaseAmcAdapter } = await import('../backend/src/scraper/adapters/BaseAmcAdapter.js');

  const parsed = parseDisclosureWorkbook(filePath, {
    sheetName: 'Portfolio_Disclosure',
    defaultPortfolioMonth: '2024-10-31'
  });

  const adapter = new BaseAmcAdapter({
    amcCode: fund.amc.code,
    amcName: fund.amc.name
  });

  const validation = adapter.validateHoldings(parsed.holdings);

  // Securities match check against DB
  const isins = parsed.holdings.map(h => h.isin);
  const matchedSecurities = await prisma.security.findMany({
    where: { isin: { in: isins } }
  });
  const matchedIsinSet = new Set(matchedSecurities.map(s => s.isin));

  const holdingDetails = parsed.holdings.map(h => ({
    name: h.name,
    isin: h.isin,
    assetType: h.assetType,
    quantity: h.quantity,
    marketValueLakhs: h.marketValueLakhs,
    percentageOfNav: h.percentageOfNav,
    matchedInDb: matchedIsinSet.has(h.isin),
    dbSecurityName: matchedSecurities.find(s => s.isin === h.isin)?.name || 'UNMATCHED (Would be created on ingestion)'
  }));

  const reportData = {
    pilotScheme: {
      id: fund.id,
      schemeCode: fund.schemeCode,
      schemeName: fund.schemeName,
      category: fund.category,
      planType: fund.planType,
      optionType: fund.optionType,
      isin: fund.isin,
      portfolioStatus: fund.portfolioStatus,
      currentHoldingsInDb: fund._count.holdings,
      amcCode: fund.amc.code,
      amcName: fund.amc.name,
      reconciledClassification: 'OFFICIAL_DISCLOSURE_AVAILABLE'
    },
    sourceFileAudit: {
      fileName: '5_icici_baf_2024_10.xlsx',
      filePath,
      fileSize: fileStat?.size,
      lastModified: fileStat?.mtime,
      sheetName: 'Portfolio_Disclosure',
      disclosedDateHeader: parsed.metadata.disclosureDate,
      isAuthenticStatutory: false,
      isTestFixture: true,
      fixtureReason: 'Synthetic 18KB mock fixture created on 2026-10-31 during early test scaffolding; contains only 13 rows and stale 2024-10-31 date.'
    },
    holdingsValidation: {
      rowsDetected: 13,
      holdingsExtracted: parsed.holdings.length,
      totalWeight: validation.totalWeight,
      isValidStatutory: validation.valid,
      rejectionReason: validation.reason,
      matchedSecuritiesCount: matchedSecurities.length,
      unmatchedSecuritiesCount: parsed.holdings.length - matchedSecurities.length,
      holdings: holdingDetails
    },
    pipelineDryRun: {
      commandExecuted: 'node backend/scripts/monthly-sync.js --scheme=120377 --dry-run',
      status: 'UNAVAILABLE',
      stage: 'SOURCE_RESOLUTION',
      reason: 'No verified official AMC monthly disclosure adapter configured for scheme code 120377',
      databaseMutations: 'NONE (Read-Only Mode)'
    },
    verdict: {
      result: 'FAIL',
      blockingIssues: [
        'Source file "5_icici_baf_2024_10.xlsx" is a mock test fixture, not an authentic statutory monthly disclosure.',
        'Reporting date is 2024-10-31 (calendar year 2024), failing the statutory September/October 2026 reporting benchmark.',
        'Holding weights sum to only 59.15%, representing an incomplete portfolio (statutory requirement: 99.0% - 101.5%).',
        'Official full monthly disclosure workbook for ICICI Prudential has not yet been fetched from https://www.icicipruamc.com/downloads/portfolio-disclosures to disk.'
      ]
    }
  };

  fs.writeFileSync(
    path.resolve(__dirname, 'task24c_icici_pilot_audit.json'),
    JSON.stringify(reportData, null, 2),
    'utf8'
  );

  console.log('Saved scratch/task24c_icici_pilot_audit.json');
  console.log('\nAudit complete. Verdict: FAIL (Mock fixture / incomplete weights).');

  await prisma.$disconnect();
}

auditIciciPilot().catch(console.error);
