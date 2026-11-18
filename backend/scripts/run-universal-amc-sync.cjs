// Universal AMC Ingestion Pipeline Runner
// Target Database: mf_tracker_v2
const { PrismaClient } = require('@prisma/client');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    targetAmc: null,
    limit: null,
    delayMs: 0,
    allPlans: true, // Default to true for authentic 1,000+ scheme expansion
  };

  for (const arg of args) {
    if (arg.startsWith('--amc=')) {
      options.targetAmc = arg.split('=')[1].trim();
    } else if (arg.startsWith('--limit=')) {
      options.limit = parseInt(arg.split('=')[1], 10);
    } else if (arg.startsWith('--delay=')) {
      options.delayMs = parseInt(arg.split('=')[1], 10);
    } else if (arg === '--all-plans') {
      options.allPlans = true;
    } else if (arg === '--direct-only') {
      options.allPlans = false;
    }
  }

  return options;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runUniversalSync() {
  const options = parseArgs();
  console.log('======================================================================');
  console.log('       UNIVERSAL AMC MONTHLY PORTFOLIO INGESTION PIPELINE            ');
  console.log('   Target Database: mf_tracker_v2 | Pacing: ' + options.delayMs + 'ms');
  if (options.targetAmc) console.log('   Filtering to single AMC: ' + options.targetAmc);
  console.log('======================================================================\n');

  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');
  const { ingestFundHoldingsSnapshot, logSyncFailure } = await import('../src/scraper/ingestionService.js');

  // 1. Identify and protect all existing 60 verified records
  const existingVerified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { schemeCode: true, schemeName: true },
  });
  const preservedCodes = new Set(existingVerified.map((f) => f.schemeCode));
  console.log(`[Safety Check] Preserving ${preservedCodes.size} already-verified schemes without modification.\n`);

  let activeAdapters = adapterRegistry.getActiveAdaptersWithWorkbooks();
  if (options.targetAmc) {
    activeAdapters = activeAdapters.filter((a) => a.amcCode === options.targetAmc);
    if (activeAdapters.length === 0) {
      console.error(`No active adapter with workbooks found for AMC code: ${options.targetAmc}`);
      process.exit(1);
    }
  }

  const overallStats = {
    totalEvaluated: 0,
    preservedCount: 0,
    newlyVerifiedCount: 0,
    excludedCount: 0,
    totalHoldingsAdded: 0,
    byAmc: {},
  };

  for (const adapter of activeAdapters) {
    console.log(`\n------------------------------------------------------------`);
    console.log(`Processing AMC: ${adapter.amcName} [${adapter.amcCode}]`);
    console.log(`Source File: ${adapter.primaryFileName} | URL: ${adapter.disclosureUrl}`);
    console.log(`------------------------------------------------------------`);

    const discovered = await adapter.discoverSchemes(prisma, { allPlans: options.allPlans });
    console.log(`  Discovered ${discovered.length} candidate mappings (allPlans=${options.allPlans}).`);

    const amcStats = {
      evaluated: 0,
      preserved: 0,
      verified: 0,
      excluded: 0,
      holdingsAdded: 0,
    };

    const parsedSheetCache = new Map();

    for (const item of discovered) {
      if (options.limit && amcStats.verified >= options.limit) {
        console.log(`  Hit safety limit of ${options.limit} verified schemes for this AMC.`);
        break;
      }

      overallStats.totalEvaluated++;
      amcStats.evaluated++;
      const code = item.scheme.schemeCode;

      // Rule: strictly preserve existing verified records
      if (preservedCodes.has(code)) {
        amcStats.preserved++;
        overallStats.preservedCount++;
        continue;
      }

      // Parse and validate using the AMC adapter (cached by fileName:sheetName)
      try {
        const cacheKey = `${item.fileName}:${item.sheetName}`;
        let sheetData = parsedSheetCache.get(cacheKey);

        if (!sheetData) {
          const filePath = adapter.getWorkbookPath(item.fileName);
          const parsed = adapter.parsePortfolio(filePath, {
            sheetName: item.sheetName,
            fileName: item.fileName,
            defaultPortfolioMonth: item.reportingDate,
            benchmark: item.benchmark,
            expenseRatio: item.expenseRatio,
          });

          const validation = adapter.validateHoldings(parsed.holdings, {
            category: item.scheme.category,
          });

          sheetData = { parsed, validation };
          parsedSheetCache.set(cacheKey, sheetData);
        }

        const { parsed, validation } = sheetData;

        if (!validation.valid) {
          amcStats.excluded++;
          overallStats.excludedCount++;
          console.log(`  ⊘ Excluded ${code} (${item.sheetName}): ${validation.reason}`);

          await logSyncFailure({
            schemeCode: code,
            portfolioMonth: item.reportingDate,
            status: 'FAILED',
            reason: validation.reason,
            sourceUrl: `${item.fileName} [${item.sheetName}]`,
          });
          continue;
        }

        // Valid statutory portfolio: Ingest atomically into mf_tracker_v2
        const ingestionRes = await ingestFundHoldingsSnapshot({
          schemeCode: code,
          amcCode: adapter.amcCode,
          amcName: adapter.amcName,
          schemeName: item.scheme.schemeName,
          category: item.scheme.category,
          portfolioMonth: item.reportingDate,
          holdings: parsed.holdings,
          aumCrores: parsed.metadata.disclosedAumCrores || null,
          expenseRatio: item.scheme.expenseRatio || parsed.metadata.expenseRatio || null,
          benchmark: item.benchmark || parsed.metadata.benchmark || null,
          turnoverRatio: parsed.metadata.turnoverRatio !== undefined ? parsed.metadata.turnoverRatio : null,
          planType: item.scheme.planType,
          optionType: item.scheme.optionType,
          isin: item.scheme.isin,
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          sourceUrl: adapter.disclosureUrl,
          fileName: item.fileName,
          sheetName: item.sheetName,
          sourceType: 'OFFICIAL_AMC_DISCLOSURE',
        });

        amcStats.verified++;
        overallStats.newlyVerifiedCount++;
        amcStats.holdingsAdded += ingestionRes.holdingsCount;
        overallStats.totalHoldingsAdded += ingestionRes.holdingsCount;

        console.log(`  ✓ Ingested ${code} (${item.sheetName}): ${ingestionRes.holdingsCount} holdings | AUM: ₹${parsed.metadata.disclosedAumCrores || 'N/A'} Cr | Weight: ${validation.totalWeight.toFixed(2)}%`);

        if (options.delayMs > 0) {
          await sleep(options.delayMs);
        }
      } catch (err) {
        amcStats.excluded++;
        overallStats.excludedCount++;
        console.log(`  ✗ Error processing ${code} (${item.sheetName}): ${err.message}`);

        await logSyncFailure({
          schemeCode: code,
          portfolioMonth: item.reportingDate,
          status: 'FAILED',
          reason: `Ingestion error: ${err.message}`,
          sourceUrl: `${item.fileName} [${item.sheetName}]`,
        });
      }
    }

    overallStats.byAmc[adapter.amcCode] = amcStats;
    console.log(`Summary for ${adapter.amcCode}: ${amcStats.verified} New Verified, ${amcStats.preserved} Preserved, ${amcStats.excluded} Excluded.`);
  }

  // 2. Report on other registered AMCs without local workbooks
  const allRegisteredAdapters = adapterRegistry.getAllAdapters();
  const unverifiedAmcs = allRegisteredAdapters.filter((a) => !a.hasLocalWorkbook());
  console.log(`\n======================================================`);
  console.log(`UNVERIFIED AMCS (${unverifiedAmcs.length} AMCs pending statutory workbook download):`);
  for (const a of unverifiedAmcs.slice(0, 10)) {
    console.log(`  - ${a.amcName} (${a.amcCode}) -> Portal: ${a.disclosureUrl || a.portalUrl}`);
  }
  if (unverifiedAmcs.length > 10) {
    console.log(`  ... and ${unverifiedAmcs.length - 10} more AMCs registered in statutory registry.`);
  }

  console.log('\n======================================================================');
  console.log('               UNIVERSAL INGESTION EXECUTION SUMMARY                  ');
  console.log('======================================================================');
  console.log(`Total Candidates Evaluated:    ${overallStats.totalEvaluated}`);
  console.log(`Existing Verified Preserved:   ${overallStats.preservedCount}`);
  console.log(`Newly Verified Schemes:        ${overallStats.newlyVerifiedCount}`);
  console.log(`Total Verified Schemes Now:    ${overallStats.preservedCount + overallStats.newlyVerifiedCount}`);
  console.log(`Newly Ingested Holdings:       ${overallStats.totalHoldingsAdded}`);
  console.log(`Ineligible / Excluded Schemes: ${overallStats.excludedCount}`);
  console.log('======================================================================\n');

  await prisma.$disconnect();
}

runUniversalSync().catch(console.error);
