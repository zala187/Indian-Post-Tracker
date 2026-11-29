const { PrismaClient } = require('@prisma/client');
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

const prodPrisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker?schema=public' } }
});

const rawTestUrl = process.env.TEST_DATABASE_URL || 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
assertTestDatabase(rawTestUrl, 'pre_wave1_baseline.cjs');

const testPrisma = new PrismaClient({
  datasources: { db: { url: rawTestUrl } }
});

async function main() {
  console.log('=== PRODUCTION DB BASELINE (mf_tracker) ===');
  const prodHoldings = await prodPrisma.fundHolding.count();
  const prodFunds = await prodPrisma.mutualFund.count();
  const prodVerified = await prodPrisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const prodSecurities = await prodPrisma.security.count();
  const prodLogs = await prodPrisma.batchSyncLog.count();
  const prodMeta = await prodPrisma.mutualFund.count({ where: { fundManager: { not: null } } });
  console.log(JSON.stringify({ prodHoldings, prodFunds, prodVerified, prodSecurities, prodLogs, prodMeta }, null, 2));

  console.log('\n=== TEST DB BASELINE (mf_tracker_task4_isolated) ===');
  const testHoldings = await testPrisma.fundHolding.count();
  const testFunds = await testPrisma.mutualFund.count();
  const testVerified = await testPrisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const testSecurities = await testPrisma.security.count();
  const testLogs = await testPrisma.batchSyncLog.count();
  const testMeta = await testPrisma.mutualFund.count({ where: { fundManager: { not: null } } });
  console.log(JSON.stringify({ testHoldings, testFunds, testVerified, testSecurities, testLogs, testMeta }, null, 2));

  // Check the 5 target schemes in test DB
  const targetCodes = ['152156', '152157', '153821', '154320', '149355'];
  const targets = await testPrisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log('\n=== TARGET SCHEMES IN TEST DB (MUST BE UNAVAILABLE WITH 0 HOLDINGS) ===');
  console.log(JSON.stringify(targets, null, 2));

  for (const t of targets) {
    if (t.portfolioStatus === 'PORTFOLIO_VERIFIED' || t._count.holdings > 0) {
      throw new Error(`Target scheme ${t.schemeCode} is already verified or has holdings!`);
    }
  }

  await prodPrisma.$disconnect();
  await testPrisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
