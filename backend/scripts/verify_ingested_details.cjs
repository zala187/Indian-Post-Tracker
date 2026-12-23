const { PrismaClient } = require('@prisma/client');

const prismaTest = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  const codes = ['152156', '152157', '153905', '153821', '154320', '149355'];
  console.log('=== VERIFYING INGESTED SCHEMES IN mf_tracker_task4_isolated ===\n');

  for (const code of codes) {
    const fund = await prismaTest.mutualFund.findUnique({
      where: { schemeCode: code },
      include: {
        amc: true,
        holdings: {
          include: { security: true }
        },
        syncLogs: {
          orderBy: { startedAt: 'desc' },
          take: 1
        }
      }
    });

    const sumVal = fund.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
    const sumPct = fund.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);

    console.log(`Fund [${fund.schemeCode}] ${fund.schemeName}:`);
    console.log(`  AMC: [${fund.amc.id}] ${fund.amc.name} (${fund.amc.code})`);
    console.log(`  Status: ${fund.portfolioStatus} | AUM: ₹${fund.aumCrores} Cr`);
    console.log(`  Holdings Count: ${fund.holdings.length}`);
    console.log(`  Sum of Market Value: ₹${(sumVal / 1e7).toFixed(4)} Cr`);
    console.log(`  Sum of Percentage of NAV: ${sumPct.toFixed(4)}%`);
    if (fund.syncLogs.length > 0) {
      const sl = fund.syncLogs[0];
      console.log(`  Latest Sync Log: [${sl.id}] status=${sl.status} processed=${sl.recordsProcessed} source=${sl.source}`);
    }
    console.log('');
  }

  await prismaTest.$disconnect();
}

main().catch(console.error);
