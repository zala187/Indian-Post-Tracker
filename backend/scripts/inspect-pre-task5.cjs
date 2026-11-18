const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function inspect() {
  const funds = await prisma.mutualFund.findMany({
    orderBy: { schemeCode: 'asc' },
    include: {
      amc: true,
      _count: { select: { holdings: true } }
    }
  });

  console.log('--- Current Mutual Funds in mf_tracker_v2 ---');
  for (const f of funds) {
    console.log(`Scheme ${f.schemeCode}: ${f.schemeName} | AMC: ${f.amc.name} | Holdings: ${f._count.holdings} | ISIN: ${f.isin}`);
  }

  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  console.log('\n--- Summary Counts ---');
  console.log(`Total Funds: ${funds.length}`);
  console.log(`Total Holdings: ${totalHoldings}`);
  console.log(`Total Securities: ${totalSecurities}`);
  console.log(`Total Sync Logs: ${totalSyncLogs}`);

  // Check for duplicates
  const duplicates = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
    FROM "fund_holdings"
    GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
    HAVING COUNT(*) > 1;
  `;
  console.log(`Duplicates in fund_holdings: ${duplicates.length}`);

  await prisma.$disconnect();
}

inspect().catch(err => {
  console.error(err);
  process.exit(1);
});
