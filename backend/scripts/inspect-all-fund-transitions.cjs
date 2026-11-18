const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const allLogs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'asc' },
    include: { mutualFund: true }
  });

  console.log(`Total logs: ${allLogs.length}`);

  // Let's filter to logs that processed holdings (> 0 records)
  const holdingLogs = allLogs.filter(l => l.recordsProcessed > 0 && l.recordsProcessed < 1000);
  console.log(`Holding logs: ${holdingLogs.length}`);

  // Group by fund
  const byFund = new Map();
  for (const l of holdingLogs) {
    const code = l.mutualFund?.schemeCode || 'unknown';
    if (!byFund.has(code)) {
      byFund.set(code, []);
    }
    byFund.get(code).push({
      logId: l.id,
      recs: l.recordsProcessed,
      status: l.status,
      date: l.startedAt?.toISOString(),
      source: l.source
    });
  }

  for (const [code, logs] of byFund.entries()) {
    const counts = logs.map(x => x.recs);
    const uniqueCounts = [...new Set(counts)];
    if (uniqueCounts.length > 1) {
      console.log(`\nFund [${code}]:`);
      logs.forEach(l => console.log(`  Log ${l.logId}: ${l.recs} recs | ${l.status} | ${l.date} | ${l.source?.slice(0, 50)}`));
    }
  }

  await prisma.$disconnect();
}

main().catch(console.error);
