const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const codes = ['118989', '119018', '122639', '118668', '119598'];
  
  for (const code of codes) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: {
        syncLogs: {
          orderBy: { startedAt: 'desc' },
          take: 3
        }
      }
    });

    console.log(`\n============================================================`);
    console.log(`Scheme ${code}: ${fund.schemeName}`);
    console.log(`  Turnover Ratio:  ${fund.turnoverRatio}`);
    console.log(`  Portfolio Status: ${fund.portfolioStatus}`);
    console.log(`  Recent Sync Logs (${fund.syncLogs.length}):`);
    fund.syncLogs.forEach((l, idx) => {
      console.log(`  [Log #${idx + 1}] ID=${l.id} | Month=${l.portfolioMonth?.toISOString().slice(0, 10)} | Status=${l.status} | StartedAt=${l.startedAt?.toISOString()}`);
      console.log(`     Source: ${l.source}`);
    });
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
