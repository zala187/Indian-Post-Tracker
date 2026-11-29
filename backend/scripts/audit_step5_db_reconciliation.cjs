/**
 * PROMPT 6A - Audit Script 5:
 * Database Reconciliation, Security Breakdown, and Orphan Checks
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  console.log('=== 1. VERIFYING INGESTED HOLDINGS EXCLUSIVITY ===\n');

  const wave1Codes = ['152156', '152157', '153905', '153821', '154320', '149355'];
  const wave1Funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: wave1Codes } },
    select: { id: true, schemeCode: true, schemeName: true }
  });
  const wave1FundIds = wave1Funds.map(f => f.id);

  // Check all holdings in the database created after baseline
  const recentHoldings = await prisma.fundHolding.findMany({
    where: {
      mutualFundId: { in: wave1FundIds }
    },
    select: { id: true, mutualFundId: true, securityId: true }
  });
  console.log(`Holdings belonging to the 6 Wave 1 funds: ${recentHoldings.length}`);

  // Check if ANY holdings were created for funds outside Wave 1
  const allHoldingsCount = await prisma.fundHolding.count();
  console.log(`Total database holdings count: ${allHoldingsCount}`);
  console.log(`Baseline holdings (105,511) + Wave 1 (820) = ${105511 + 820}`);
  console.log(`Is count exact match? ${allHoldingsCount === 105511 + 820 ? 'YES (106,331)' : 'NO'}`);

  // Check new securities
  console.log('\n=== 2. VERIFYING MASTER SECURITIES DELTA (+86) ===');
  const allSecurities = await prisma.security.count();
  console.log(`Total master securities: ${allSecurities}`);
  console.log(`Baseline securities: 3,732`);
  console.log(`Delta: ${allSecurities - 3732}`);

  // Check securities created or updated during Wave 1
  const recentSecs = await prisma.security.findMany({
    where: {
      fundHoldings: {
        some: {
          mutualFundId: { in: wave1FundIds }
        }
      }
    },
    select: { id: true, isin: true, name: true, assetType: true, sector: true }
  });
  console.log(`Securities linked to Wave 1 funds: ${recentSecs.length}`);

  // Check synthetic securities
  const synSecs = recentSecs.filter(s => s.isin.startsWith('SYN-') || s.isin.startsWith('DERIV-'));
  console.log(`Synthetic / Derivative securities linked to Wave 1 (${synSecs.length}):`);
  synSecs.forEach(s => console.log(`  - [${s.isin}] ${s.name} (${s.assetType}, ${s.sector})`));

  // Check orphaned holdings (holdings with no valid mutualFund or security)
  console.log('\n=== 3. ORPHAN AND INTEGRITY CHECKS ===');
  const orphanHoldingsFund = await prisma.fundHolding.count({
    where: { mutualFund: null }
  });
  const orphanHoldingsSec = await prisma.fundHolding.count({
    where: { security: null }
  });
  console.log(`Orphan holdings without fund: ${orphanHoldingsFund}`);
  console.log(`Orphan holdings without security: ${orphanHoldingsSec}`);

  // Check batch sync logs 2274-2279
  console.log('\n=== 4. BATCH SYNC LOGS 2274-2279 ===');
  const syncLogs = await prisma.batchSyncLog.findMany({
    where: { id: { in: [2274, 2275, 2276, 2277, 2278, 2279] } },
    include: { mutualFund: { select: { schemeCode: true, schemeName: true } } }
  });
  syncLogs.forEach(l => {
    console.log(`Log [${l.id}]: Fund [${l.mutualFund?.schemeCode}] ${l.mutualFund?.schemeName} | Status: ${l.status} | Records: ${l.recordsProcessed} | Source: ${l.source} | Duration: ${l.executionTimeMs}ms`);
  });

  await prisma.$disconnect();
}

main().catch(console.error);
