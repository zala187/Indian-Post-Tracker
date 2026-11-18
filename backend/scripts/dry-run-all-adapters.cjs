const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');

async function dryRunAllAdapters() {
  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');
  const activeAdapters = adapterRegistry.getActiveAdaptersWithWorkbooks();

  console.log('=== DRY-RUN AUDIT ACROSS ALL 10 ACTIVE AMC ADAPTERS ===\n');

  // Load existing 60 verified schemes
  const existingVerified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { schemeCode: true },
  });
  const verifiedCodes = new Set(existingVerified.map((f) => f.schemeCode));
  console.log(`Existing verified schemes in DB: ${verifiedCodes.size} (These are strictly preserved)\n`);

  const results = {
    totalEvaluated: 0,
    alreadyVerifiedPreserved: 0,
    validNewCandidates: 0,
    invalidCandidates: 0,
    byAmc: {},
  };

  for (const adapter of activeAdapters) {
    console.log(`Auditing AMC: ${adapter.amcName} (${adapter.amcCode})...`);
    const discovered = await adapter.discoverSchemes(prisma);
    console.log(`  Discovered ${discovered.length} potential scheme mappings.`);

    const amcStats = {
      total: discovered.length,
      preserved: 0,
      valid: 0,
      invalid: 0,
      invalidReasons: [],
    };

    for (const item of discovered) {
      results.totalEvaluated++;
      const code = item.scheme.schemeCode;

      if (verifiedCodes.has(code)) {
        amcStats.preserved++;
        results.alreadyVerifiedPreserved++;
        continue;
      }

      // Test parsing
      try {
        const filePath = adapter.getWorkbookPath(item.fileName);
        const parsed = adapter.parsePortfolio(filePath, {
          sheetName: item.sheetName,
          defaultPortfolioMonth: item.reportingDate,
          benchmark: item.benchmark,
          expenseRatio: item.expenseRatio,
        });

        const validation = adapter.validateHoldings(parsed.holdings, {
          category: item.scheme.category,
        });

        if (validation.valid) {
          amcStats.valid++;
          results.validNewCandidates++;
        } else {
          amcStats.invalid++;
          results.invalidCandidates++;
          if (amcStats.invalidReasons.length < 3) {
            amcStats.invalidReasons.push(`${code} (${item.sheetName}): ${validation.reason}`);
          }
        }
      } catch (err) {
        amcStats.invalid++;
        results.invalidCandidates++;
        if (amcStats.invalidReasons.length < 3) {
          amcStats.invalidReasons.push(`${code} (${item.sheetName}): ${err.message}`);
        }
      }
    }

    results.byAmc[adapter.amcCode] = amcStats;
    console.log(`  Result for ${adapter.amcCode}: ${amcStats.preserved} Preserved, ${amcStats.valid} Valid New, ${amcStats.invalid} Excluded/Invalid`);
    if (amcStats.invalidReasons.length > 0) {
      console.log(`    Sample exclusion reasons:`, amcStats.invalidReasons.slice(0, 2));
    }
  }

  console.log('\n======================================================');
  console.log('DRY-RUN AUDIT SUMMARY:');
  console.log(`  Total Candidates Evaluated: ${results.totalEvaluated}`);
  console.log(`  Existing Verified Preserved: ${results.alreadyVerifiedPreserved}`);
  console.log(`  Valid New Candidates Ready: ${results.validNewCandidates}`);
  console.log(`  Ineligible / Excluded:      ${results.invalidCandidates}`);
  console.log('======================================================\n');

  await prisma.$disconnect();
}

dryRunAllAdapters().catch(console.error);
