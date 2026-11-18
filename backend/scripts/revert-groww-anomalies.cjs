const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function revertAnomalies() {
  const badCodes = ['154320', '154323', '153821', '153852'];
  console.log(`Reverting ${badCodes.length} anomalous Groww schemes with corrupted weights in source workbook...`);

  await prisma.$transaction(async (tx) => {
    for (const code of badCodes) {
      const fund = await tx.mutualFund.findUnique({ where: { schemeCode: code } });
      if (!fund) continue;

      // Delete holdings for this fund
      const del = await tx.fundHolding.deleteMany({
        where: { mutualFundId: fund.id },
      });

      // Update fund status
      await tx.mutualFund.update({
        where: { id: fund.id },
        data: {
          portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
          aumCrores: null,
        },
      });

      // Log failure in batch sync log
      await tx.batchSyncLog.create({
        data: {
          mutualFundId: fund.id,
          portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
          syncType: 'MONTHLY_HOLDINGS',
          status: 'FAILED',
          recordsProcessed: 0,
          source: '78_groww_monthly_portfolio_2024_09.xlsx',
          errorMessage: 'Excluded: Source workbook worksheet contains corrupted percentage weights (< 99.0%). Incomplete source disclosure.',
          completedAt: new Date(),
        },
      });

      console.log(`  ✓ Reverted ${code} (${fund.schemeName}): deleted ${del.count} invalid holdings, set PORTFOLIO_UNAVAILABLE, aumCrores = NULL.`);
    }
  });

  console.log('Reversal complete.');
  await prisma.$disconnect();
}

revertAnomalies().catch(console.error);
