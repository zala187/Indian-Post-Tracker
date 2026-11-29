/**
 * PROMPT 6C - Step 2: Audit Historical Snapshot Preservation and Batch Sync Log 2282
 */

const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function auditSnapshotsAndLogs() {
  console.log('=== 1. FUND RECORD & METADATA (Scheme 149355, ID 137) ===\n');

  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '149355' },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      },
      syncLogs: {
        orderBy: { id: 'desc' }
      }
    }
  });

  console.log(`Scheme Code: ${fund.schemeCode}`);
  console.log(`Scheme Name: ${fund.schemeName}`);
  console.log(`ISIN: ${fund.isin}`);
  console.log(`AMC: [${fund.amc.id}] ${fund.amc.name} (${fund.amc.code})`);
  console.log(`Plan Type: ${fund.planType}`);
  console.log(`Option Type: ${fund.optionType}`);
  console.log(`Portfolio Status: ${fund.portfolioStatus}`);
  console.log(`Latest AUM: ₹${fund.aumCrores} Cr`);
  console.log(`Latest NAV: ₹${fund.latestNav}`);
  console.log(`NAV Date: ${fund.navDate?.toISOString().slice(0, 10)}`);

  console.log('\n=== 2. HISTORICAL VS CURRENT SNAPSHOT BREAKDOWN ===');
  const h2024 = fund.holdings.filter(h => h.portfolioMonth.toISOString().slice(0, 10) === '2024-09-30');
  const h2026 = fund.holdings.filter(h => h.portfolioMonth.toISOString().slice(0, 10) === '2026-10-31');
  const hOther = fund.holdings.filter(h => !['2024-09-30', '2026-10-31'].includes(h.portfolioMonth.toISOString().slice(0, 10)));

  console.log(`Total Holdings Count: ${fund.holdings.length}`);
  console.log(`  - 2024-09-30 Snapshot Holdings: ${h2024.length} (Expected: 88)`);
  console.log(`  - 2026-10-31 Snapshot Holdings: ${h2026.length} (Expected: 56)`);
  console.log(`  - Other Reporting Dates: ${hOther.length} (Expected: 0)`);

  const sumVal2024 = h2024.reduce((s, h) => s + Number(h.marketValueInInr), 0);
  const sumWeight2024 = h2024.reduce((s, h) => s + Number(h.percentageOfNav), 0);
  console.log(`\n2024-09-30 Snapshot Totals:`);
  console.log(`  Market Value Sum: ₹${(sumVal2024 / 1e7).toFixed(4)} Cr (Expected: ₹2241.4819 Cr)`);
  console.log(`  Weight Sum: ${sumWeight2024.toFixed(4)}% (Expected: 100.0000%)`);

  const sumVal2026 = h2026.reduce((s, h) => s + Number(h.marketValueInInr), 0);
  const sumWeight2026 = h2026.reduce((s, h) => s + Number(h.percentageOfNav), 0);
  console.log(`\n2026-10-31 Snapshot Totals:`);
  console.log(`  Market Value Sum: ₹${(sumVal2026 / 1e7).toFixed(4)} Cr (Expected: ₹2628.8005 Cr)`);
  console.log(`  Weight Sum: ${sumWeight2026.toFixed(4)}% (Expected: 100.0000%)`);

  // Check uniqueness of tuples
  const tupleSet = new Set();
  let dupCount = 0;
  for (const h of fund.holdings) {
    const key = `${h.mutualFundId}_${h.securityId}_${h.portfolioMonth.toISOString()}`;
    if (tupleSet.has(key)) dupCount++;
    tupleSet.add(key);
  }
  console.log(`\nDuplicate holding tuples in fund 137: ${dupCount}`);

  console.log('\n=== 3. AUDIT OF BATCH SYNC LOG 2282 ===');
  const log2282 = await prisma.batchSyncLog.findUnique({
    where: { id: 2282 },
    include: { mutualFund: true }
  });

  if (!log2282) {
    console.error('ERROR: BatchSyncLog 2282 not found!');
  } else {
    console.log(`Log ID: ${log2282.id}`);
    console.log(`Mutual Fund ID: ${log2282.mutualFundId} (${log2282.mutualFund?.schemeCode} - ${log2282.mutualFund?.schemeName})`);
    console.log(`Portfolio Month: ${log2282.portfolioMonth?.toISOString().slice(0, 10)}`);
    console.log(`Sync Type: ${log2282.syncType}`);
    console.log(`Status: ${log2282.status}`);
    console.log(`Records Processed: ${log2282.recordsProcessed}`);
    console.log(`Source: ${log2282.source}`);
    console.log(`Execution Time: ${log2282.executionTimeMs}ms`);
    console.log(`Started At: ${log2282.startedAt.toISOString()}`);
    console.log(`Completed At: ${log2282.completedAt?.toISOString()}`);
    console.log(`Error Message: ${log2282.errorMessage || 'NULL (No error)'}`);
  }

  console.log('\n=== 4. AUDIT OF SCHEME 149361 (DIRECT GROWTH) IN DB ===');
  const fundGrowth = await prisma.mutualFund.findUnique({
    where: { schemeCode: '149361' },
    include: {
      amc: true,
      holdings: true,
      syncLogs: true
    }
  });

  if (!fundGrowth) {
    console.log('Fund 149361 not found!');
  } else {
    console.log(`Scheme Code: ${fundGrowth.schemeCode}`);
    console.log(`Scheme Name: ${fundGrowth.schemeName}`);
    console.log(`ISIN: ${fundGrowth.isin}`);
    console.log(`Plan Type: ${fundGrowth.planType}`);
    console.log(`Option Type: ${fundGrowth.optionType}`);
    console.log(`Portfolio Status: ${fundGrowth.portfolioStatus}`);
    console.log(`Holdings in DB: ${fundGrowth.holdings.length}`);
    console.log(`Sync Logs in DB: ${fundGrowth.syncLogs.length}`);
  }

  await prisma.$disconnect();
}

auditSnapshotsAndLogs().catch(console.error);
