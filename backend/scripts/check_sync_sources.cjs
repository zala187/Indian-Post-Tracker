const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const syncLogs = await prisma.batchSyncLog.findMany({
    where: { status: 'SUCCESS' },
    select: {
      source: true,
      recordsProcessed: true,
      portfolioMonth: true,
      mutualFund: {
        select: {
          schemeCode: true,
          schemeName: true,
          amc: { select: { code: true, name: true } }
        }
      }
    }
  });

  const sourceMap = {};
  for (const log of syncLogs) {
    const src = log.source || 'UNKNOWN';
    const mainFile = src.split(' ')[0] || src;
    if (!sourceMap[mainFile]) {
      sourceMap[mainFile] = { count: 0, schemes: new Set(), totalHoldings: 0, sampleSrc: src };
    }
    sourceMap[mainFile].count++;
    if (log.mutualFund) {
      sourceMap[mainFile].schemes.add(log.mutualFund.schemeCode);
    }
    sourceMap[mainFile].totalHoldings += log.recordsProcessed || 0;
  }

  console.log('=== SYNC LOG SOURCES BREAKDOWN ===');
  for (const [k, v] of Object.entries(sourceMap)) {
    console.log(`${k} -> Logs: ${v.count} | Unique Schemes: ${v.schemes.size} | Total Holdings: ${v.totalHoldings}`);
    console.log(`  Sample source: ${v.sampleSrc.slice(0, 100)}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
