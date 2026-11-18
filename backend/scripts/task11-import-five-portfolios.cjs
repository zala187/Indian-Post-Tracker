// Task 11 — Import Five Verified Official Portfolios
// Database: mf_tracker_v2 | As-Of Month: 2026-09-30
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const EXPECTED_HASHES = {
  '62_capitalmind_cmflexi_2024_09.xlsx': '9688438ED36E38D500D10428A5B5F41B8BB8B1313A1DD51C6380EF41B7E761C4',
  'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls': 'F8B25CEDEECDD9912E0B4B19F74714FC849BAE4DAE0CB494C4863FDE42A178D1'
};

const APPROVED_MAPPINGS = [
  {
    amfiCode: '153738',
    expectedName: 'Capitalmind Flexi Cap Fund',
    expectedIsin: 'INF226401018',
    planType: 'Direct',
    optionType: 'Growth',
    file: '62_capitalmind_cmflexi_2024_09.xlsx',
    sheet: 'CMFLEXI_30th September 2026',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118778',
    expectedName: 'Nippon India Small Cap Fund',
    expectedIsin: 'INF204K01K15',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'SC',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118632',
    expectedName: 'Nippon India Large Cap Fund',
    expectedIsin: 'INF204K01XI3',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'EA',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118650',
    expectedName: 'Nippon India Multi Cap Fund',
    expectedIsin: 'INF204K01XF9',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'EO',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118589',
    expectedName: 'Nippon India Banking & Financial Services Fund',
    expectedIsin: 'INF204K01XO1',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'BF',
    targetMonth: '2026-09-30'
  }
];

function getFileSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  return hashSum.digest('hex').toUpperCase();
}

async function main() {
  const globalStartTime = Date.now();
  console.log('='.repeat(75));
  console.log('TASK 11 — ATOMIC IMPORT OF FIVE VERIFIED OFFICIAL AMC PORTFOLIOS');
  console.log('Database: mf_tracker_v2 | As-Of Month: 2026-09-30');
  console.log('='.repeat(75));

  // Dynamic import of excelParser
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');

  // Step 1: Pre-Import Baseline Verification
  console.log('\n[Step 1/5] Verifying Pre-Import Baseline (10 Live Schemes, 687 Holdings)...');
  const live10Codes = [
    '122639', '118668', '118989', '119598', '119018',
    '143269', '147481', '148958', '119727', '119721'
  ];
  const live10Expected = {
    '122639': 102,
    '118668': 101,
    '118989': 81,
    '119598': 59,
    '119018': 49,
    '143269': 44,
    '147481': 50,
    '148958': 80,
    '119727': 31,
    '119721': 90
  };

  const existingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: live10Codes } },
    include: { _count: { select: { holdings: true } } }
  });

  let initialLiveHoldings = 0;
  existingSchemes.forEach(s => {
    const exp = live10Expected[s.schemeCode];
    if (s._count.holdings !== exp) {
      throw new Error(`ABORT: Baseline corruption in scheme ${s.schemeCode}: ${s._count.holdings} != ${exp}`);
    }
    initialLiveHoldings += s._count.holdings;
  });
  console.log(`  ✓ Verified all 10 existing live schemes have exactly ${initialLiveHoldings} holdings.`);

  const preTotalFunds = await prisma.mutualFund.count();
  const preTotalSecurities = await prisma.security.count();
  const preTotalHoldings = await prisma.fundHolding.count();
  const preTotalSyncLogs = await prisma.batchSyncLog.count();
  const preVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const preUnavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log(`  - Total Mutual Funds in DB: ${preTotalFunds}`);
  console.log(`  - Total Securities in DB: ${preTotalSecurities}`);
  console.log(`  - Total Holdings in DB: ${preTotalHoldings} (Expected: 687)`);
  console.log(`  - Total Sync Logs in DB: ${preTotalSyncLogs}`);
  console.log(`  - Verified Live Schemes: ${preVerifiedCount} (Expected: 10)`);
  console.log(`  - Portfolio Unavailable Schemes: ${preUnavailableCount} (Expected: 14420)`);

  const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

  // Step 2: Verify Source Files and SHA-256 Hashes
  console.log('\n[Step 2/5] Verifying Source Workbook SHA-256 Hashes Against Task 10A...');
  for (const [filename, expectedHash] of Object.entries(EXPECTED_HASHES)) {
    const fullPath = path.join(baseDataDir, filename);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Source file missing: ${fullPath}`);
    }
    const actualHash = getFileSha256(fullPath);
    console.log(`  File: ${filename}`);
    console.log(`    Expected Hash: ${expectedHash}`);
    console.log(`    Actual Hash:   ${actualHash}`);
    if (actualHash !== expectedHash) {
      throw new Error(`SHA-256 HASH MISMATCH for ${filename}! Aborting.`);
    }
    console.log(`    ✓ SHA-256 Hash MATCH`);
  }

  // Step 3: Atomic Ingestion for Each Approved Scheme
  console.log('\n[Step 3/5] Executing Atomic Ingestion for Each Scheme...');
  const results = [];

  for (let idx = 0; idx < APPROVED_MAPPINGS.length; idx++) {
    const mapping = APPROVED_MAPPINGS[idx];
    const schemeStartTime = Date.now();
    console.log(`\n----------------------------------------------------------------------`);
    console.log(`[Scheme ${idx + 1}/${APPROVED_MAPPINGS.length}] Ingesting AMFI Code: ${mapping.amfiCode}`);
    console.log(`----------------------------------------------------------------------`);

    // Lookup scheme in DB
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: mapping.amfiCode },
      include: { amc: true, _count: { select: { holdings: true } } }
    });

    if (!dbFund) {
      console.error(`  FAIL: Scheme code ${mapping.amfiCode} not found in database! Skipping.`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'SCHEME_NOT_FOUND_IN_DB' });
      continue;
    }

    console.log(`  - DB Identity: [${dbFund.schemeCode}] "${dbFund.schemeName}" (AMC: ${dbFund.amc.name})`);
    console.log(`  - DB Plan/Option: ${dbFund.planType} / ${dbFund.optionType} | ISIN: ${dbFund.isin}`);

    if (dbFund.isin !== mapping.expectedIsin) {
      console.error(`  FAIL: ISIN mismatch for ${mapping.amfiCode}: DB=${dbFund.isin}, Expected=${mapping.expectedIsin}`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'ISIN_MISMATCH' });
      continue;
    }

    if (dbFund.planType.toLowerCase() !== mapping.planType.toLowerCase() || 
        dbFund.optionType.toLowerCase() !== mapping.optionType.toLowerCase()) {
      console.error(`  FAIL: Plan/Option mismatch for ${mapping.amfiCode}: ${dbFund.planType}/${dbFund.optionType}`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'PLAN_OPTION_MISMATCH' });
      continue;
    }

    // Special check for 118778 (confirm no previous demo data)
    if (mapping.amfiCode === '118778') {
      console.log(`  -> Special audit for 118778: verifying previous demo data is absent...`);
      if (dbFund._count.holdings !== 0) {
        throw new Error(`ABORT: Scheme 118778 unexpectedly has ${dbFund._count.holdings} existing holdings before import!`);
      }
      console.log(`  ✓ Confirmed 118778 currently has 0 holdings and clean master identity.`);
    }

    // Parse disclosure workbook
    const filePath = path.join(baseDataDir, mapping.file);
    let parseResult;
    try {
      parseResult = parseDisclosureWorkbook(filePath, {
        sheetName: mapping.sheet,
        defaultPortfolioMonth: mapping.targetMonth
      });
    } catch (parseErr) {
      console.error(`  FAIL: Error parsing sheet ${mapping.sheet}:`, parseErr.message);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'PARSER_ERROR: ' + parseErr.message });
      continue;
    }

    const holdings = parseResult.holdings;
    console.log(`  ✓ Extracted ${holdings.length} holdings from sheet "${mapping.sheet}".`);

    if (holdings.length === 0) {
      console.error(`  FAIL: 0 holdings extracted! Skipping.`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'ZERO_HOLDINGS_EXTRACTED' });
      continue;
    }

    // Check uniqueness of ISINs
    const isinSet = new Set(holdings.map(h => h.isin));
    if (isinSet.size !== holdings.length) {
      console.error(`  FAIL: Duplicate ISINs within scheme! ${holdings.length} vs ${isinSet.size} unique.`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'DUPLICATE_ISINS_IN_SOURCE' });
      continue;
    }

    // Check for repo/treps misclassification
    const misclassified = holdings.filter(h => {
      const n = (h.name || '').toLowerCase();
      return (n.includes('treps') || n.includes('repo') || n.includes('cash') || n.includes('net current')) && h.assetType === 'EQUITY';
    });
    if (misclassified.length > 0) {
      console.error(`  FAIL: Repo/cash misclassified as EQUITY!`, misclassified);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'MISCLASSIFIED_ASSET_TYPE' });
      continue;
    }

    // Compute metrics
    const sumPct = holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const totalMarketValInr = holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    const aumInCrores = Math.round((totalMarketValInr / 10000000) * 100) / 100;

    console.log(`  ✓ Percentage Allocation Sum: ${sumPct.toFixed(4)}%`);
    console.log(`  ✓ Total Market Value: ₹${totalMarketValInr.toLocaleString('en-IN')} (₹${aumInCrores.toFixed(2)} Cr)`);

    // Verify percentage sum is 100.000%
    if (Math.abs(sumPct - 100.0) > 0.05) {
      console.error(`  FAIL: Percentage allocation sum deviates significantly from 100%! Sum=${sumPct}%`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: `PERCENTAGE_SUM_INVALID: ${sumPct}%` });
      continue;
    }

    // Asset Breakdown
    const equities = holdings.filter(h => h.assetType === 'EQUITY');
    const debts = holdings.filter(h => h.assetType === 'DEBT');
    const cashEq = holdings.filter(h => h.assetType === 'CASH_EQUIVALENT');
    const fof = holdings.filter(h => h.assetType === 'MUTUAL_FUND_UNIT');
    console.log(`  ✓ Asset Types: Equity: ${equities.length}, Debt: ${debts.length}, Cash/TREPS: ${cashEq.length}, FoF: ${fof.length}`);

    // Atomic Database Transaction
    console.log(`  -> Executing atomic database transaction for ${mapping.amfiCode}...`);
    const targetDate = new Date(`${mapping.targetMonth}T00:00:00.000Z`);
    let createdSyncLogId = null;

    try {
      await prisma.$transaction(async (tx) => {
        // 1. Delete any existing holdings for idempotency
        await tx.fundHolding.deleteMany({
          where: {
            mutualFundId: dbFund.id,
            portfolioMonth: targetDate
          }
        });

        // 2. Upsert securities and create holdings
        for (const h of holdings) {
          const security = await tx.security.upsert({
            where: { isin: h.isin },
            create: {
              isin: h.isin,
              name: h.name,
              sector: h.sector || (h.assetType === 'CASH_EQUIVALENT' ? 'Cash & Equivalents' : null),
              assetType: h.assetType,
              creditRating: h.creditRating || null,
            },
            update: {
              ...(h.creditRating ? { creditRating: h.creditRating } : {}),
              ...(h.sector ? { sector: h.sector } : {}),
            }
          });

          await tx.fundHolding.create({
            data: {
              mutualFundId: dbFund.id,
              securityId: security.id,
              portfolioMonth: targetDate,
              quantity: h.quantity !== null && h.quantity !== undefined ? h.quantity : null,
              marketValueInInr: h.marketValueInInr,
              percentageOfNav: h.percentageOfNav,
            }
          });
        }

        // 3. Update MutualFund metadata
        await tx.mutualFund.update({
          where: { id: dbFund.id },
          data: {
            aumCrores: aumInCrores,
            portfolioStatus: 'PORTFOLIO_VERIFIED',
            amfiStatus: 'AMFI_MASTER_VERIFIED',
          }
        });

        // 4. Create BatchSyncLog record
        const log = await tx.batchSyncLog.create({
          data: {
            mutualFundId: dbFund.id,
            portfolioMonth: targetDate,
            syncType: 'MONTHLY_HOLDINGS',
            status: 'SUCCESS',
            recordsProcessed: holdings.length,
            source: `Official AMC Monthly Disclosure - ${mapping.file} (Sheet: ${mapping.sheet})`,
            executionTimeMs: Date.now() - schemeStartTime,
            startedAt: new Date(schemeStartTime),
            completedAt: new Date(),
          }
        });
        createdSyncLogId = log.id;
      }, {
        timeout: 45000 // 45s transaction timeout
      });

      console.log(`  ✓ Transaction succeeded! BatchSyncLog ID: ${createdSyncLogId}`);
      results.push({
        amfiCode: mapping.amfiCode,
        schemeName: dbFund.schemeName,
        isin: dbFund.isin,
        status: 'SUCCESS',
        holdingsCount: holdings.length,
        aumCrores: aumInCrores,
        sumPct: sumPct.toFixed(4),
        syncLogId: createdSyncLogId,
        assetBreakdown: {
          equity: equities.length,
          debt: debts.length,
          cash: cashEq.length,
          fof: fof.length
        },
        durationMs: Date.now() - schemeStartTime
      });
    } catch (txErr) {
      console.error(`  FAIL: Transaction aborted for scheme ${mapping.amfiCode}:`, txErr.message);
      results.push({
        amfiCode: mapping.amfiCode,
        schemeName: dbFund.schemeName,
        status: 'FAILED',
        reason: txErr.message
      });
    }
  }

  // Step 4: Post-Import Integrity Verification
  console.log('\n[Step 4/5] Executing Post-Import Database Verification...');
  const postTotalFunds = await prisma.mutualFund.count();
  const postTotalSecurities = await prisma.security.count();
  const postTotalHoldings = await prisma.fundHolding.count();
  const postTotalSyncLogs = await prisma.batchSyncLog.count();
  const postVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const postUnavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log(`\nDatabase Counts After Task 11:`);
  console.log(`  - Total Mutual Funds: ${postTotalFunds} (Expected: 14430, Unchanged)`);
  console.log(`  - Total Securities: ${postTotalSecurities} (Before: ${preTotalSecurities}, Added: +${postTotalSecurities - preTotalSecurities})`);
  console.log(`  - Total Holdings: ${postTotalHoldings} (Before: ${preTotalHoldings}, Added: +${postTotalHoldings - preTotalHoldings})`);
  console.log(`  - Total Sync Logs: ${postTotalSyncLogs} (Before: ${preTotalSyncLogs}, Added: +${postTotalSyncLogs - preTotalSyncLogs})`);
  console.log(`  - Portfolio Verified Schemes: ${postVerifiedCount} (Expected: 15, Before: 10)`);
  console.log(`  - Portfolio Unavailable Schemes: ${postUnavailableCount} (Expected: 14415, Before: 14420)`);

  // Verify Global Invariants
  if (postTotalFunds !== 14430) {
    throw new Error(`INVARIANT VIOLATION: Total mutual funds changed from 14430 to ${postTotalFunds}!`);
  }
  if (postVerifiedCount !== 15) {
    throw new Error(`INVARIANT VIOLATION: Verified funds count is ${postVerifiedCount}, expected 15!`);
  }
  if (postUnavailableCount !== 14415) {
    throw new Error(`INVARIANT VIOLATION: Unavailable funds count is ${postUnavailableCount}, expected 14415!`);
  }
  if (postTotalHoldings !== 1210) {
    throw new Error(`INVARIANT VIOLATION: Total holdings count is ${postTotalHoldings}, expected 1210 (687 + 523)!`);
  }

  // Verify Original 10 Live Schemes Are 100% Unchanged
  console.log('\n  Checking Original 10 Live Schemes Preservation:');
  const postExistingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: live10Codes } },
    include: { _count: { select: { holdings: true } } }
  });
  let verifiedSumOldHoldings = 0;
  postExistingSchemes.forEach(s => {
    const exp = live10Expected[s.schemeCode];
    if (s._count.holdings !== exp) {
      throw new Error(`CORRUPTION DETECTED in scheme ${s.schemeCode}: ${s._count.holdings} != ${exp}`);
    }
    verifiedSumOldHoldings += s._count.holdings;
  });
  console.log(`  ✓ All original 10 schemes preserved perfectly (${verifiedSumOldHoldings} holdings)!`);

  // Step 5: Summary Table
  console.log('\n[Step 5/5] Ingestion Summary Table:');
  console.log('='.repeat(75));
  results.forEach(r => {
    if (r.status === 'SUCCESS') {
      console.log(`  ✓ [${r.amfiCode}] ${r.schemeName}`);
      console.log(`      ISIN: ${r.isin} | Holdings: ${r.holdingsCount} | AUM: ₹${r.aumCrores} Cr | Sum: ${r.sumPct}% | Log ID: ${r.syncLogId}`);
      console.log(`      Asset Breakdown: Equity: ${r.assetBreakdown.equity}, Debt: ${r.assetBreakdown.debt}, Cash: ${r.assetBreakdown.cash}, FoF: ${r.assetBreakdown.fof}`);
    } else {
      console.log(`  ✗ [${r.amfiCode}] ${r.status} - Reason: ${r.reason}`);
    }
  });
  console.log('='.repeat(75));
  console.log(`TASK 11 ATOMIC INGESTION COMPLETED IN ${Date.now() - globalStartTime} ms.`);
}

main()
  .catch(err => {
    console.error('Fatal error during Task 11 ingestion:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
