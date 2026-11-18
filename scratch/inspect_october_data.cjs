const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check() {
  // Check schemes with holdings in 2026-10-31
  const octDate = new Date('2026-10-31T00:00:00.000Z');
  const octHoldings = await prisma.fundHolding.findMany({
    where: { portfolioMonth: octDate },
    distinct: ['mutualFundId'],
    select: {
      mutualFundId: true,
      mutualFund: {
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          amc: { select: { code: true, name: true } },
          portfolioStatus: true,
        },
      },
    },
  });

  console.log(`Total distinct schemes with October 31, 2026 holdings: ${octHoldings.length}`);
  const amcBreakdown = {};
  for (const h of octHoldings) {
    const amcName = h.mutualFund?.amc?.name || 'Unknown';
    amcBreakdown[amcName] = (amcBreakdown[amcName] || 0) + 1;
  }
  console.log('October 2026 AMC breakdown:', amcBreakdown);

  // Check sync logs for October 2026
  const octLogs = await prisma.batchSyncLog.findMany({
    where: { portfolioMonth: octDate },
    select: {
      id: true,
      status: true,
      recordsProcessed: true,
      source: true,
      errorMessage: true,
      mutualFund: { select: { schemeCode: true, schemeName: true } },
    },
  });
  console.log(`Total October 2026 sync logs: ${octLogs.length}`);
  const statusCounts = {};
  for (const l of octLogs) {
    statusCounts[l.status] = (statusCounts[l.status] || 0) + 1;
  }
  console.log('October 2026 log status counts:', statusCounts);

  // Check any failed October logs
  const failedOct = octLogs.filter(l => l.status === 'FAILED');
  console.log(`Failed October logs count: ${failedOct.length}`);
  if (failedOct.length > 0) {
    console.log('Sample failed log:', failedOct[0]);
  }

  await prisma.$disconnect();
}

check().catch(console.error);
