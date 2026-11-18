const { PrismaClient } = require('../node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();
const dryRunFile = path.resolve(__dirname, '../data/backups/task25_dry_run_results.json');

async function executeEnrichment() {
  console.log('======================================================================');
  console.log('          TASK 25: PRODUCTION ENRICHMENT EXECUTION                    ');
  console.log('======================================================================\n');

  if (!fs.existsSync(dryRunFile)) {
    throw new Error(`Dry run results file not found at ${dryRunFile}. Run dry run first.`);
  }

  const { updates } = JSON.parse(fs.readFileSync(dryRunFile, 'utf8'));
  console.log(`Loaded ${updates.length} validated updates from dry-run results.`);

  // Group updates by fund ID
  const updatesByFund = new Map();
  for (const u of updates) {
    if (!updatesByFund.has(u.id)) {
      updatesByFund.set(u.id, {
        id: u.id,
        schemeCode: u.schemeCode,
        schemeName: u.schemeName,
        amc: u.amc,
        fields: {}
      });
    }
    updatesByFund.get(u.id).fields[u.field] = u.newVal;
  }

  console.log(`Unique schemes to update: ${updatesByFund.size}`);

  // Record before metrics
  const beforeAumCount = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const beforeTerCount = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
  const beforeBenchCount = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  const beforeMgrCount = await prisma.mutualFund.count({ where: { fundManager: { not: null } } });
  const beforeExitCount = await prisma.mutualFund.count({ where: { exitLoad: { not: null } } });
  const beforeHoldingsCount = await prisma.fundHolding.count();
  const beforeSecuritiesCount = await prisma.security.count();
  const beforeVerifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log('\n--- BEFORE METRICS ---');
  console.log(`  Holdings:       ${beforeHoldingsCount}`);
  console.log(`  Securities:     ${beforeSecuritiesCount}`);
  console.log(`  Verified Funds: ${beforeVerifiedFunds}`);
  console.log(`  AUM Count:      ${beforeAumCount}`);
  console.log(`  TER Count:      ${beforeTerCount}`);
  console.log(`  Benchmark:      ${beforeBenchCount}`);
  console.log(`  Fund Manager:   ${beforeMgrCount}`);
  console.log(`  Exit Load:      ${beforeExitCount}\n`);

  console.log('Executing database updates in transaction batches...');

  const batchSize = 100;
  const fundEntries = Array.from(updatesByFund.values());
  let processed = 0;

  for (let i = 0; i < fundEntries.length; i += batchSize) {
    const batch = fundEntries.slice(i, i + batchSize);
    await prisma.$transaction(
      batch.map(item =>
        prisma.mutualFund.update({
          where: { id: item.id },
          data: item.fields
        })
      )
    );
    processed += batch.length;
    console.log(`  Processed ${processed} / ${fundEntries.length} schemes...`);
  }

  // Record after metrics
  const afterAumCount = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const afterTerCount = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
  const afterBenchCount = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  const afterMgrCount = await prisma.mutualFund.count({ where: { fundManager: { not: null } } });
  const afterExitCount = await prisma.mutualFund.count({ where: { exitLoad: { not: null } } });
  const afterHoldingsCount = await prisma.fundHolding.count();
  const afterSecuritiesCount = await prisma.security.count();
  const afterVerifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log('\n======================================================================');
  console.log('                       ENRICHMENT COMPLETE                            ');
  console.log('======================================================================');
  console.log('\n--- AFTER METRICS ---');
  console.log(`  Holdings:       ${afterHoldingsCount} (Diff: ${afterHoldingsCount - beforeHoldingsCount})`);
  console.log(`  Securities:     ${afterSecuritiesCount} (Diff: ${afterSecuritiesCount - beforeSecuritiesCount})`);
  console.log(`  Verified Funds: ${afterVerifiedFunds} (Diff: ${afterVerifiedFunds - beforeVerifiedFunds})`);
  console.log(`  AUM Count:      ${afterAumCount} (Diff: ${afterAumCount - beforeAumCount})`);
  console.log(`  TER Count:      ${afterTerCount} (Diff: ${afterTerCount - beforeTerCount})`);
  console.log(`  Benchmark:      ${afterBenchCount} (Diff: +${afterBenchCount - beforeBenchCount})`);
  console.log(`  Fund Manager:   ${afterMgrCount} (Diff: +${afterMgrCount - beforeMgrCount})`);
  console.log(`  Exit Load:      ${afterExitCount} (Diff: +${afterExitCount - beforeExitCount})\n`);

  // Verify holdings preservation
  if (afterHoldingsCount !== 105294) {
    throw new Error(`CRITICAL ERROR: Holdings count altered! Expected 105294, got ${afterHoldingsCount}`);
  }

  // Save audit log of execution
  const executionLog = {
    executedAt: new Date().toISOString(),
    schemesUpdated: fundEntries.length,
    fieldUpdatesCount: updates.length,
    before: {
      aumCount: beforeAumCount,
      terCount: beforeTerCount,
      benchCount: beforeBenchCount,
      mgrCount: beforeMgrCount,
      exitCount: beforeExitCount,
      holdingsCount: beforeHoldingsCount
    },
    after: {
      aumCount: afterAumCount,
      terCount: afterTerCount,
      benchCount: afterBenchCount,
      mgrCount: afterMgrCount,
      exitCount: afterExitCount,
      holdingsCount: afterHoldingsCount
    }
  };

  const logFile = path.resolve(__dirname, '../data/backups/task25_execution_log.json');
  fs.writeFileSync(logFile, JSON.stringify(executionLog, null, 2));
  console.log(`Execution log written to: ${logFile}`);
}

executeEnrichment().catch(console.error).finally(() => prisma.$disconnect());
