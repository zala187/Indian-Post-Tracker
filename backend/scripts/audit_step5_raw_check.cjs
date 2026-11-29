const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  const orphanFund = await prisma.$queryRaw`
    SELECT count(*)::int as count FROM fund_holdings WHERE mutual_fund_id NOT IN (SELECT id FROM mutual_funds);
  `;
  const orphanSec = await prisma.$queryRaw`
    SELECT count(*)::int as count FROM fund_holdings WHERE security_id NOT IN (SELECT id FROM securities);
  `;
  console.log('Orphan holdings without fund:', orphanFund[0].count);
  console.log('Orphan holdings without security:', orphanSec[0].count);

  const syncLogs = await prisma.batchSyncLog.findMany({
    where: { id: { in: [2274, 2275, 2276, 2277, 2278, 2279] } },
    include: { mutualFund: { select: { schemeCode: true, schemeName: true } } }
  });
  console.log(`\nFound ${syncLogs.length} sync logs:`);
  syncLogs.forEach(l => {
    console.log(`Log [${l.id}]: Fund [${l.mutualFund?.schemeCode}] ${l.mutualFund?.schemeName} | Status: ${l.status} | Records: ${l.recordsProcessed} | Source: ${l.source} | Duration: ${l.executionTimeMs}ms`);
  });

  await prisma.$disconnect();
}

main().catch(console.error);
