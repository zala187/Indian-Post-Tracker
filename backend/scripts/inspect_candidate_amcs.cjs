const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function check() {
  const statuses = await prisma.mutualFund.groupBy({
    by: ['portfolioStatus'],
    _count: true
  });
  console.log('Overall statuses:', statuses);

  const amcs = await prisma.amc.findMany({
    where: { id: { in: [4, 16, 41, 47, 49, 62] } },
    include: {
      mutualFunds: {
        select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true }
      }
    }
  });

  for (const amc of amcs) {
    console.log(`\nAMC [${amc.id}] ${amc.name} (${amc.code}):`);
    const statusCounts = {};
    for (const f of amc.mutualFunds) {
      statusCounts[f.portfolioStatus] = (statusCounts[f.portfolioStatus] || 0) + 1;
    }
    console.log(`  Total: ${amc.mutualFunds.length}, Breakup:`, statusCounts);
    const nonVerified = amc.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED');
    nonVerified.slice(0, 10).forEach(f => console.log(`    - [${f.schemeCode}] status=${f.portfolioStatus} ${f.isin || 'NO-ISIN'} ${f.schemeName}`));
  }
  await prisma.$disconnect();
}
check().catch(console.error);
