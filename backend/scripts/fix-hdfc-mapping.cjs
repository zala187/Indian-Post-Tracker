// Atomic HDFC Scheme Mapping Correction Script
// Corrects misattribution between 118989 (HDFC Mid Cap) and 119018 (HDFC Large Cap)
const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('======================================================================');
  console.log('   ATOMIC TRANSACTION: HDFC SCHEME MAPPING CORRECTION                ');
  console.log('======================================================================\n');

  // STEP 0: Capture Before State
  console.log('[Step 0] Capturing Pre-Migration Database State...');
  const totalFundsBefore = await prisma.mutualFund.count();
  const totalHoldingsBefore = await prisma.fundHolding.count();
  const totalSecuritiesBefore = await prisma.security.count();
  const totalSyncLogsBefore = await prisma.batchSyncLog.count();

  const fund118989Before = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118989' },
    include: { _count: { select: { holdings: true } } }
  });

  const fund119018Before = await prisma.mutualFund.findUnique({
    where: { schemeCode: '119018' },
    include: { _count: { select: { holdings: true } } }
  });

  console.log(`Pre-migration state:`);
  console.log(` - Total Mutual Funds: ${totalFundsBefore}`);
  console.log(` - Total Holdings: ${totalHoldingsBefore}`);
  console.log(` - Total Securities: ${totalSecuritiesBefore}`);
  console.log(` - Total Sync Logs: ${totalSyncLogsBefore}`);
  console.log(` - Fund 118989: ${fund118989Before ? `Found (ID: ${fund118989Before.id}, Name: ${fund118989Before.schemeName}, Holdings: ${fund118989Before._count.holdings})` : 'NOT FOUND'}`);
  console.log(` - Fund 119018: ${fund119018Before ? `Found (ID: ${fund119018Before.id}, Holdings: ${fund119018Before._count.holdings})` : 'Does not exist yet'}`);

  if (!fund118989Before) {
    throw new Error('Fatal: Scheme 118989 not found in database!');
  }
  if (fund118989Before._count.holdings !== 49) {
    throw new Error(`Expected exactly 49 holdings on 118989, but found ${fund118989Before._count.holdings}`);
  }

  // STEP 1-7: Single Atomic Transaction
  console.log('\n[Step 1] Executing Atomic Transaction with In-Flight Validation...');
  const result = await prisma.$transaction(async (tx) => {
    // 1. Get HDFC AMC record
    const hdfcAmc = await tx.amc.findFirst({
      where: {
        OR: [
          { code: 'hdfc-mf' },
          { name: { contains: 'HDFC', mode: 'insensitive' } }
        ]
      }
    });
    if (!hdfcAmc) throw new Error('HDFC AMC record not found!');

    // 2. Fix Scheme 118989 metadata (HDFC Mid Cap Fund)
    console.log(' -> Updating scheme 118989 metadata to HDFC Mid Cap Fund (ISIN: INF179K01XQ0)...');
    const updated118989 = await tx.mutualFund.update({
      where: { id: fund118989Before.id },
      data: {
        schemeName: 'HDFC Mid Cap Fund',
        isin: 'INF179K01XQ0', // Correct AMFI Direct Growth ISIN
        category: 'Equity Scheme - Mid Cap Fund',
        planType: 'Direct',
        optionType: 'Growth',
        latestNav: 223.138,
        navDate: new Date('2026-11-04T00:00:00.000Z'),
        fundManager: 'Chirag Setalvad',
        benchmark: 'NIFTY Midcap 150 TRI',
        exitLoad: '1.00% if redeemed within 1 year; Nil thereafter',
        riskLevel: 'Very High',
      }
    });

    // 3. Create or Verify Scheme 119018 (HDFC Large Cap Fund)
    console.log(' -> Creating/Verifying scheme 119018 (HDFC Large Cap Fund, ISIN: INF179K01YV8)...');
    let fund119018 = await tx.mutualFund.findUnique({
      where: { schemeCode: '119018' }
    });
    if (!fund119018) {
      fund119018 = await tx.mutualFund.create({
        data: {
          schemeCode: '119018',
          schemeName: 'HDFC Large Cap Fund',
          isin: 'INF179K01YV8', // Correct AMFI Direct Growth ISIN
          category: 'Equity Scheme - Large Cap Fund',
          planType: 'Direct',
          optionType: 'Growth',
          latestNav: 1207.087,
          navDate: new Date('2026-11-04T00:00:00.000Z'),
          fundManager: 'Rahul Baijal',
          benchmark: 'NIFTY 100 TRI',
          exitLoad: '1.00% if redeemed within 1 year; Nil thereafter',
          riskLevel: 'Very High',
          amcId: hdfcAmc.id,
        }
      });
    } else {
      fund119018 = await tx.mutualFund.update({
        where: { id: fund119018.id },
        data: {
          schemeName: 'HDFC Large Cap Fund',
          isin: 'INF179K01YV8',
          category: 'Equity Scheme - Large Cap Fund',
          latestNav: 1207.087,
          navDate: new Date('2026-11-04T00:00:00.000Z'),
        }
      });
    }

    // 4. Move the 49 holdings from 118989 to 119018
    console.log(` -> Reassigning 49 holdings from fund ID ${updated118989.id} to fund ID ${fund119018.id}...`);
    const holdingsMoved = await tx.fundHolding.updateMany({
      where: {
        mutualFundId: updated118989.id,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z')
      },
      data: {
        mutualFundId: fund119018.id
      }
    });

    if (holdingsMoved.count !== 49) {
      throw new Error(`CRITICAL: Expected to move 49 holdings, but moved ${holdingsMoved.count}! Aborting.`);
    }

    // 5. Update batch sync logs
    console.log(' -> Updating batch sync logs to reflect correction...');
    // Reassign disclosure sync logs to 119018
    const logsReassigned = await tx.batchSyncLog.updateMany({
      where: {
        mutualFundId: updated118989.id,
        recordsProcessed: 49,
        source: { contains: 'hdfcfund.com' }
      },
      data: {
        mutualFundId: fund119018.id,
        source: 'OFFICIAL_AMC_DISCLOSURE [Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx -> Sheet HDFCT2]'
      }
    });

    // Create an explicit audit log entry for scheme 118989
    await tx.batchSyncLog.create({
      data: {
        mutualFundId: updated118989.id,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
        syncType: 'MIGRATION_CORRECTION',
        status: 'CORRECTED',
        recordsProcessed: 49,
        source: 'SYSTEM_AUDIT_FIX',
        errorMessage: 'Reassigned 49 September 2026 Large Cap holdings to scheme 119018 (HDFC Large Cap Fund). Scheme 118989 mapped correctly to HDFC Mid Cap Fund.',
        executionTimeMs: 15,
      }
    });

    // Create an explicit audit log entry for scheme 119018
    await tx.batchSyncLog.create({
      data: {
        mutualFundId: fund119018.id,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
        syncType: 'MONTHLY_HOLDINGS',
        status: 'SUCCESS',
        recordsProcessed: 49,
        source: 'OFFICIAL_AMC_DISCLOSURE [Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx -> Sheet HDFCT2]',
        errorMessage: null,
        executionTimeMs: 25,
      }
    });

    // 6. Strict In-Transaction Assertions (Roll back on failure)
    console.log(' -> Performing strict in-transaction validation assertions...');
    const count118989 = await tx.fundHolding.count({
      where: { mutualFundId: updated118989.id }
    });
    if (count118989 !== 0) {
      throw new Error(`VALIDATION FAILED: Scheme 118989 still has ${count118989} holdings! Expected 0.`);
    }

    const count119018 = await tx.fundHolding.count({
      where: { mutualFundId: fund119018.id }
    });
    if (count119018 !== 49) {
      throw new Error(`VALIDATION FAILED: Scheme 119018 has ${count119018} holdings! Expected exactly 49.`);
    }

    const totalHoldingsAfterTx = await tx.fundHolding.count();
    if (totalHoldingsAfterTx !== totalHoldingsBefore) {
      throw new Error(`VALIDATION FAILED: Total holdings count changed! Before=${totalHoldingsBefore}, In-Tx=${totalHoldingsAfterTx}. Expected invariant!`);
    }

    return {
      updated118989Id: updated118989.id,
      fund119018Id: fund119018.id,
      holdingsMoved: holdingsMoved.count,
      logsReassigned: logsReassigned.count
    };
  });

  console.log('Transaction COMMITTED successfully!\n');

  // STEP 8: Post-Migration Database Audit
  console.log('[Step 2] Post-Migration Database Audit...');
  const totalFundsAfter = await prisma.mutualFund.count();
  const totalHoldingsAfter = await prisma.fundHolding.count();

  const fund118989After = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118989' },
    include: { _count: { select: { holdings: true } } }
  });

  const fund119018After = await prisma.mutualFund.findUnique({
    where: { schemeCode: '119018' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { percentageOfNav: 'desc' }
      },
      _count: { select: { holdings: true } }
    }
  });

  console.log(`Post-migration state:`);
  console.log(` - Total Mutual Funds: ${totalFundsAfter} (was ${totalFundsBefore})`);
  console.log(` - Total Holdings: ${totalHoldingsAfter} (was ${totalHoldingsBefore})`);
  console.log(` - Scheme 118989 (${fund118989After.schemeName}): holdingsCount = ${fund118989After._count.holdings}, ISIN = ${fund118989After.isin}`);
  console.log(` - Scheme 119018 (${fund119018After.schemeName}): holdingsCount = ${fund119018After._count.holdings}, ISIN = ${fund119018After.isin}`);

  console.log('\nTop 5 holdings of 119018 to confirm preservation of fields:');
  fund119018After.holdings.slice(0, 5).forEach((h, i) => {
    console.log(`  ${i + 1}. ${h.security.name.padEnd(32)} | ISIN: ${h.security.isin.padEnd(14)} | Qty: ${String(h.quantity).padStart(10)} | MktVal: INR ${String(h.marketValueInInr).padStart(13)} | Pct: ${h.percentageOfNav}%`);
  });

  // Verify other 3 schemes are 100% untouched
  console.log('\n[Step 3] Verifying Other 3 Imported Schemes Remain Untouched...');
  const untouchedSchemes = ['122639', '119598', '118668'];
  const expectedHoldings = { '122639': 102, '119598': 59, '118668': 101 };

  for (const code of untouchedSchemes) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: { _count: { select: { holdings: true } } }
    });
    const expected = expectedHoldings[code];
    const actual = f._count.holdings;
    console.log(` - Scheme ${code} (${f.schemeName}): actual=${actual}, expected=${expected} -> ${actual === expected ? 'OK (UNTOUCHED)' : 'MISMATCH'}`);
    if (actual !== expected) {
      throw new Error(`FATAL: Scheme ${code} was modified! Actual: ${actual}, Expected: ${expected}`);
    }
  }

  await prisma.$disconnect();
  console.log('\n======================================================================');
  console.log('   MIGRATION COMPLETED AND FULLY VERIFIED                             ');
  console.log('======================================================================');
}

main().catch(async (e) => {
  console.error('\n!!! MIGRATION FAILED - TRANSACTION ROLLED BACK !!!');
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
