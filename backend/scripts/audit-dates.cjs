const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function checkDates() {
  console.log('================================================================================');
  console.log('TASK 22: AUDITING SYSTEM DATES IN POSTGRESQL mf_tracker_v2');
  console.log('================================================================================\n');

  // 1. Latest NAV Date across all mutual_funds
  const latestNavRecord = await prisma.mutualFund.findFirst({
    where: { navDate: { not: null } },
    orderBy: { navDate: 'desc' },
    select: { navDate: true, schemeCode: true, schemeName: true }
  });
  console.log('1. Latest NAV Date in mutual_funds:');
  console.log(`   navDate: ${latestNavRecord?.navDate ? latestNavRecord.navDate.toISOString().slice(0, 10) : 'None'}`);
  console.log(`   Scheme: ${latestNavRecord?.schemeName} (${latestNavRecord?.schemeCode})`);

  // Distinct NAV dates distribution
  const navDates = await prisma.$queryRaw`
    SELECT nav_date, COUNT(*) as count
    FROM mutual_funds
    WHERE nav_date IS NOT NULL
    GROUP BY nav_date
    ORDER BY nav_date DESC
    LIMIT 5;
  `;
  console.log('\n   Top NAV Dates in Master:');
  navDates.forEach(d => console.log(`   - ${d.nav_date ? new Date(d.nav_date).toISOString().slice(0, 10) : 'null'}: ${d.count} schemes`));

  // 2. Portfolio Disclosure Months in fund_holdings
  const holdingMonths = await prisma.$queryRaw`
    SELECT portfolio_month, COUNT(*) as count
    FROM fund_holdings
    GROUP BY portfolio_month
    ORDER BY portfolio_month DESC;
  `;
  console.log('\n2. Portfolio Disclosure Months in fund_holdings:');
  holdingMonths.forEach(m => console.log(`   - ${m.portfolio_month ? new Date(m.portfolio_month).toISOString().slice(0, 10) : 'null'}: ${m.count} holdings`));

  // 3. Batch Sync Log dates
  const latestSyncLog = await prisma.batchSyncLog.findFirst({
    where: { status: 'SUCCESS' },
    orderBy: { startedAt: 'desc' },
    select: { id: true, startedAt: true, completedAt: true, portfolioMonth: true, syncType: true, source: true }
  });
  console.log('\n3. Latest Successful BatchSyncLog:');
  console.log(`   ID: ${latestSyncLog?.id}`);
  console.log(`   StartedAt: ${latestSyncLog?.startedAt ? latestSyncLog.startedAt.toISOString() : 'None'}`);
  console.log(`   PortfolioMonth: ${latestSyncLog?.portfolioMonth ? latestSyncLog.portfolioMonth.toISOString().slice(0, 10) : 'None'}`);
  console.log(`   SyncType: ${latestSyncLog?.syncType}`);
  console.log(`   Source: ${latestSyncLog?.source}`);

  const totalLogs = await prisma.batchSyncLog.count();
  console.log(`   Total Logs: ${totalLogs}`);

  await prisma.$disconnect();
}

checkDates().catch(console.error);
