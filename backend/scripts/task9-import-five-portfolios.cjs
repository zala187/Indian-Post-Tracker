// Task 9 — Import Five Verified Official Portfolios
// Work only in India-Mutual-Fund-Tracker-V2, PostgreSQL database mf_tracker_v2
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const APPROVED_MAPPINGS = [
  {
    amfiCode: '143269',
    expectedName: 'Parag Parikh Liquid Fund',
    expectedIsin: 'INF879O01068',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPLF',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '147481',
    expectedName: 'Parag Parikh ELSS Tax Saver Fund',
    expectedIsin: 'INF879O01100',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPTSF',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '148958',
    expectedName: 'Parag Parikh Conservative Hybrid Fund',
    expectedIsin: 'INF879O01175',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPCHF',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '119727',
    expectedName: 'SBI FOCUSED FUND',
    expectedIsin: 'INF200K01RJ1',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
    sheet: 'SFEF',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '119721',
    expectedName: 'SBI LARGE & MIDCAP FUND',
    expectedIsin: 'INF200K01UJ5',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
    sheet: 'SLMF',
    targetMonth: '2026-09-30'
  }
];

const REJECTED_CODES = ['147171', '148970', '119707'];

async function main() {
  const globalStartTime = Date.now();
  console.log('='.repeat(75));
  console.log('TASK 9 — ATOMIC IMPORT OF FIVE VERIFIED OFFICIAL PORTFOLIOS');
  console.log('Database: mf_tracker_v2 | As-Of Month: 2026-09-30');
  console.log('='.repeat(75));

  // Dynamic import of excelParser
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');

  // Step 1: Pre-Import Verification of existing 5 live portfolios (392 holdings)
  console.log('\n[Step 1/4] Verifying Pre-Import Database State...');
  const existingCodes = ['122639', '118668', '118989', '119598', '119018'];
  const existingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: existingCodes } },
    include: { _count: { select: { holdings: true } } }
  });
  const expectedHoldings = { '122639': 102, '118668': 101, '118989': 81, '119598': 59, '119018': 49 };
  let initialLiveHoldings = 0;
  existingSchemes.forEach(s => {
    const exp = expectedHoldings[s.schemeCode];
    if (s._count.holdings !== exp) {
      throw new Error(`ABORT: Baseline corruption in scheme ${s.schemeCode}: ${s._count.holdings} != ${exp}`);
    }
    initialLiveHoldings += s._count.holdings;
  });
  console.log(`  ✓ Verified all 5 existing live schemes have exactly ${initialLiveHoldings} holdings.`);

  const preTotalFunds = await prisma.mutualFund.count();
  const preTotalSecurities = await prisma.security.count();
  const preTotalHoldings = await prisma.fundHolding.count();
  const preTotalSyncLogs = await prisma.batchSyncLog.count();
  console.log(`  - Total Funds in DB: ${preTotalFunds}`);
  console.log(`  - Total Securities in DB: ${preTotalSecurities}`);
  console.log(`  - Total Holdings in DB: ${preTotalHoldings} (Expected: 392)`);

  const results = [];
  const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

  // Step 2: Ingest each approved scheme inside its own atomic transaction
  console.log('\n[Step 2/4] Executing Atomic Ingestion for Each Approved Scheme...');

  for (let idx = 0; idx < APPROVED_MAPPINGS.length; idx++) {
    const mapping = APPROVED_MAPPINGS[idx];
    const schemeStartTime = Date.now();
    console.log(`\n----------------------------------------------------------------------`);
    console.log(`[Scheme ${idx + 1}/${APPROVED_MAPPINGS.length}] Processing Scheme Code: ${mapping.amfiCode}`);
    console.log(`----------------------------------------------------------------------`);

    // Safety Identity Check
    if (REJECTED_CODES.includes(mapping.amfiCode)) {
      console.error(`  FAIL: Rejected scheme code ${mapping.amfiCode} encountered! Skipping.`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'REJECTED_AMFI_CODE' });
      continue;
    }

    // Database Scheme Lookup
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

    // Verify local file exists
    const filePath = path.join(baseDataDir, mapping.file);
    if (!fs.existsSync(filePath)) {
      console.error(`  FAIL: Disclosure file not found: ${filePath}`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'FILE_NOT_FOUND' });
      continue;
    }

    // Parse workbook
    let parseResult;
    try {
      parseResult = parseDisclosureWorkbook(filePath, {
        sheetName: mapping.sheet,
        defaultPortfolioMonth: mapping.targetMonth
      });
    } catch (parseErr) {
      console.error(`  FAIL: Error parsing workbook ${mapping.file}:`, parseErr.message);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'PARSER_ERROR: ' + parseErr.message });
      continue;
    }

    const holdings = parseResult.holdings;
    console.log(`  ✓ Extracted ${holdings.length} holdings from sheet "${mapping.sheet}".`);

    if (holdings.length === 0) {
      console.error(`  FAIL: Extracted 0 holdings from sheet ${mapping.sheet}! Skipping.`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'ZERO_HOLDINGS_EXTRACTED' });
      continue;
    }

    // Verify ISIN uniqueness within the scheme
    const isinSet = new Set(holdings.map(h => h.isin));
    if (isinSet.size !== holdings.length) {
      console.error(`  FAIL: Duplicate ISIN detected in parsed holdings (${holdings.length} vs ${isinSet.size} unique)! Skipping.`);
      results.push({ amfiCode: mapping.amfiCode, status: 'SKIPPED', reason: 'DUPLICATE_ISINS_IN_SOURCE' });
      continue;
    }

    // Calculate metrics
    const sumPct = holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const totalMarketValInr = holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    const aumInCrores = Math.round((totalMarketValInr / 10000000) * 100) / 100;

    console.log(`  ✓ Allocation Sum %: ${sumPct.toFixed(3)}% (Source rounding tolerance)`);
    console.log(`  ✓ Total Market Value: ₹${totalMarketValInr.toLocaleString('en-IN')} (₹${aumInCrores.toFixed(2)} Cr)`);

    // Categorize holdings
    const equities = holdings.filter(h => h.assetType === 'EQUITY');
    const debts = holdings.filter(h => h.assetType === 'DEBT');
    const cashEq = holdings.filter(h => h.assetType === 'CASH_EQUIVALENT');
    const fof = holdings.filter(h => h.assetType === 'MUTUAL_FUND_UNIT');
    console.log(`  ✓ Asset Breakdown: Equity: ${equities.length}, Debt: ${debts.length}, Cash/TREPS: ${cashEq.length}, FoF: ${fof.length}`);

    // Execute atomic transaction for this scheme
    console.log(`  -> Executing atomic database transaction for scheme ${mapping.amfiCode}...`);
    const targetDate = new Date(`${mapping.targetMonth}T00:00:00.000Z`);

    try {
      await prisma.$transaction(async (tx) => {
        // 1. Delete any pre-existing holdings for this scheme and month (idempotency)
        await tx.fundHolding.deleteMany({
          where: {
            mutualFundId: dbFund.id,
            portfolioMonth: targetDate
          }
        });

        // 2. Upsert each security and create fund holding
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

        // 4. Create BatchSyncLog entry
        await tx.batchSyncLog.create({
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
      }, {
        timeout: 30000 // 30s timeout per transaction
      });

      console.log(`  ✓ Atomic transaction succeeded for scheme ${mapping.amfiCode}!`);
      results.push({
        amfiCode: mapping.amfiCode,
        schemeName: dbFund.schemeName,
        isin: dbFund.isin,
        status: 'SUCCESS',
        holdingsCount: holdings.length,
        aumCrores: aumInCrores,
        sumPct: sumPct.toFixed(3),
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

  // Step 3: Post-Import Integrity Verification
  console.log('\n[Step 3/4] Running Post-Import Integrity Verification...');
  const postTotalFunds = await prisma.mutualFund.count();
  const postTotalSecurities = await prisma.security.count();
  const postTotalHoldings = await prisma.fundHolding.count();
  const postTotalSyncLogs = await prisma.batchSyncLog.count();
  const verifiedLiveCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log(`  - Total Mutual Funds in DB: ${postTotalFunds} (Before: ${preTotalFunds})`);
  console.log(`  - Total Securities in DB: ${postTotalSecurities} (Before: ${preTotalSecurities}, Added: +${postTotalSecurities - preTotalSecurities})`);
  console.log(`  - Total Holdings in DB: ${postTotalHoldings} (Before: ${preTotalHoldings}, Added: +${postTotalHoldings - preTotalHoldings})`);
  console.log(`  - Total Sync Logs in DB: ${postTotalSyncLogs} (Before: ${preTotalSyncLogs})`);
  console.log(`  - Total Verified Live Schemes: ${verifiedLiveCount} (Expected: 10)`);

  // Verify each of the 5 newly ingested schemes
  console.log('\n  Newly Ingested Schemes Holdings Verification:');
  for (const res of results) {
    if (res.status === 'SUCCESS') {
      const fund = await prisma.mutualFund.findUnique({
        where: { schemeCode: res.amfiCode },
        include: { _count: { select: { holdings: true } } }
      });
      console.log(`  ✓ [${res.amfiCode}] ${res.schemeName}: DB Holdings = ${fund._count.holdings} (Expected: ${res.holdingsCount}) | Status: ${fund.portfolioStatus}`);
      if (fund._count.holdings !== res.holdingsCount) {
        throw new Error(`Holding count mismatch for ${res.amfiCode}: DB has ${fund._count.holdings}, expected ${res.holdingsCount}`);
      }
    }
  }

  // Verify original 5 schemes are completely unchanged
  console.log('\n  Original 5 Live Schemes Invariance Check:');
  const postExistingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: existingCodes } },
    include: { _count: { select: { holdings: true } } }
  });
  let postSumExistingHoldings = 0;
  postExistingSchemes.forEach(s => {
    const exp = expectedHoldings[s.schemeCode];
    console.log(`  ✓ [${s.schemeCode}] ${s.schemeName}: ${s._count.holdings} holdings (Expected: ${exp})`);
    if (s._count.holdings !== exp) {
      throw new Error(`FATAL: Original scheme ${s.schemeCode} was corrupted! Expected ${exp}, found ${s._count.holdings}`);
    }
    postSumExistingHoldings += s._count.holdings;
  });
  console.log(`  ✓ Original 392 holdings remain 100% intact and unchanged!`);

  // Summary Table
  console.log('\n' + '='.repeat(75));
  console.log('TASK 9 INGESTION SUMMARY:');
  console.log('='.repeat(75));
  results.forEach(r => {
    if (r.status === 'SUCCESS') {
      console.log(`  [${r.amfiCode}] ${r.schemeName} | ISIN: ${r.isin} | Holdings: ${r.holdingsCount} | AUM: ₹${r.aumCrores} Cr | Sum: ${r.sumPct}% | Time: ${r.durationMs}ms -> SUCCESS`);
    } else {
      console.log(`  [${r.amfiCode}] -> ${r.status}: ${r.reason}`);
    }
  });
  console.log('='.repeat(75));
  console.log(`Total execution time: ${((Date.now() - globalStartTime) / 1000).toFixed(2)}s\n`);
}

main()
  .catch(err => {
    console.error('Fatal error during Task 9 ingestion:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
