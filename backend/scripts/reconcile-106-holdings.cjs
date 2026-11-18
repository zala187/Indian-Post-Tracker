const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== INVESTIGATING THE EXACT 106-HOLDING DIFFERENCE ===\n');

  // Let's get all sync logs for all funds
  const logs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'asc' },
    include: { mutualFund: true }
  });

  console.log(`Total sync logs in database: ${logs.length}`);

  // Let's see all logs per fund
  const fundLogs = new Map();
  for (const log of logs) {
    if (!log.mutualFundId) continue;
    if (!fundLogs.has(log.mutualFundId)) {
      fundLogs.set(log.mutualFundId, []);
    }
    fundLogs.get(log.mutualFundId).push(log);
  }

  // Identify funds that have multiple sync logs with different recordsProcessed
  console.log('\n--- Funds with multiple sync logs or record count changes ---');
  for (const [fundId, logsArr] of fundLogs.entries()) {
    const fund = logsArr[0].mutualFund;
    const recordCounts = logsArr.map(l => ({
      id: l.id,
      records: l.recordsProcessed,
      status: l.status,
      time: l.startedAt?.toISOString(),
      source: l.source
    }));

    const uniqueCounts = new Set(recordCounts.map(r => r.records));
    if (uniqueCounts.size > 1 || recordCounts.length > 1) {
      console.log(`\nFund [${fund?.schemeCode}] ${fund?.schemeName} (ID: ${fundId}):`);
      recordCounts.forEach(r => console.log(`  Log ${r.id}: ${r.records} records | Status: ${r.status} | Date: ${r.time} | Source: ${r.source?.slice(0, 45)}`));
    }
  }

  await prisma.$disconnect();
}

main().catch(console.error);
