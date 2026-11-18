const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function inspectV2Data() {
  const clientV2 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
  });

  try {
    const totalFunds = await clientV2.mutualFund.count();
    const verifiedFunds = await clientV2.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    const totalHoldings = await clientV2.fundHolding.count();
    const totalSecurities = await clientV2.security.count();
    const totalAmcs = await clientV2.amc.count();
    const totalSyncLogs = await clientV2.batchSyncLog.count();

    console.log('=== mf_tracker_v2 STATS ===');
    console.log(`Total AMCs:              ${totalAmcs}`);
    console.log(`Total Mutual Funds:      ${totalFunds}`);
    console.log(`Verified Portfolio Funds:${verifiedFunds}`);
    console.log(`Total Holdings:          ${totalHoldings}`);
    console.log(`Total Securities:        ${totalSecurities}`);
    console.log(`Total Sync Logs:         ${totalSyncLogs}`);

    const sampleVerified = await clientV2.mutualFund.findMany({
      where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        aumCrores: true,
        category: true,
        _count: { select: { holdings: true } }
      },
      take: 5
    });
    console.log('\nSample verified funds in mf_tracker_v2:');
    console.log(sampleVerified);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await clientV2.$disconnect();
  }
}

inspectV2Data();
