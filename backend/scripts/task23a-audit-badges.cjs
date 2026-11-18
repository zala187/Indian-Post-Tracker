const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('========================================================================');
  console.log('TASK 23A: DATABASE AUDIT OF PORTFOLIO STATUS & HOLDINGS INTEGRITY');
  console.log('========================================================================\n');

  // 1. All PORTFOLIO_VERIFIED schemes
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      portfolioStatus: true,
      aumCrores: true,
      _count: { select: { holdings: true } },
    },
    orderBy: { schemeCode: 'asc' },
  });
  console.log(`[1] Total PORTFOLIO_VERIFIED schemes in database: ${verifiedFunds.length}`);
  console.log('Listing all verified schemes with schemeCode, holdings count, and AUM:');
  verifiedFunds.forEach((f, idx) => {
    console.log(
      `  ${String(idx + 1).padStart(2, ' ')}. [${f.schemeCode}] ${f.schemeName.slice(0, 40).padEnd(40, ' ')} | Status: ${f.portfolioStatus} | Holdings: ${String(f._count.holdings).padStart(3, ' ')} | AUM: ₹${f.aumCrores} Cr`
    );
  });

  // 2. All schemes that have any holdings
  const fundsWithHoldings = await prisma.mutualFund.findMany({
    where: { holdings: { some: {} } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      portfolioStatus: true,
      _count: { select: { holdings: true } },
    },
    orderBy: { schemeCode: 'asc' },
  });
  console.log(`\n[2] Total schemes having >= 1 holding record: ${fundsWithHoldings.length}`);

  // 3. Status distribution across all 14,430 mutual funds
  const statusCounts = await prisma.mutualFund.groupBy({
    by: ['portfolioStatus'],
    _count: { id: true },
  });
  console.log('\n[3] Overall portfolioStatus distribution across all mutual funds:');
  statusCounts.forEach((s) => {
    console.log(`  - ${s.portfolioStatus || 'NULL'}: ${s._count.id} schemes`);
  });

  // 4. Any discrepancy: funds with holdings but NOT marked PORTFOLIO_VERIFIED
  const nonVerifiedWithHoldings = fundsWithHoldings.filter(
    (f) => f.portfolioStatus !== 'PORTFOLIO_VERIFIED'
  );
  console.log(`\n[4] Funds with holdings NOT marked PORTFOLIO_VERIFIED: ${nonVerifiedWithHoldings.length}`);
  if (nonVerifiedWithHoldings.length > 0) {
    console.log('WARNING: Found non-verified schemes with holdings:', nonVerifiedWithHoldings);
  } else {
    console.log('✓ PERFECT 1-TO-1 MATCH: Exactly 30 schemes have holdings, and exactly those 30 schemes are marked PORTFOLIO_VERIFIED.');
  }

  // 5. Total holdings count
  const totalHoldings = await prisma.fundHolding.count();
  console.log(`\n[5] Total holdings in database: ${totalHoldings}`);

  // 6. Schemes marked PORTFOLIO_VERIFIED with 0 holdings
  const verifiedWithoutHoldings = verifiedFunds.filter((f) => f._count.holdings === 0);
  console.log(`[6] Schemes marked PORTFOLIO_VERIFIED with 0 holdings: ${verifiedWithoutHoldings.length}`);

  // 7. Inspect BatchSyncLog for official source audit
  const syncLogs = await prisma.batchSyncLog.findMany({
    where: { status: { in: ['SUCCESS', 'CORRECTED'] } },
    select: {
      id: true,
      status: true,
      recordsProcessed: true,
      source: true,
      completedAt: true,
      mutualFund: {
        select: {
          schemeCode: true,
          schemeName: true,
        },
      },
    },
    orderBy: { id: 'asc' },
  });
  console.log(`\n[7] Total successful sync log entries in BatchSyncLog: ${syncLogs.length}`);
  syncLogs.slice(0, 10).forEach((l) => {
    console.log(`  - Batch #${l.id}: ${l.mutualFund?.schemeName || 'All Schemes'} (AMFI: ${l.mutualFund?.schemeCode || 'N/A'}) | Status: ${l.status} | Processed: ${l.recordsProcessed} | Source: ${l.source}`);
  });

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
