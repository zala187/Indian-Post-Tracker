const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const PROD_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker?schema=public';

const testPrisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });
const prodPrisma = new PrismaClient({ datasources: { db: { url: PROD_DB_URL } } });

async function getMetrics(prisma, dbName) {
  const currentDb = await prisma.$queryRawUnsafe('SELECT current_database();');
  const actualDb = currentDb[0].current_database;

  const totalHoldings = await prisma.fundHolding.count();
  const totalFunds = await prisma.mutualFund.count();
  const verifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  // Check duplicate holding tuples
  const duplicates = await prisma.$queryRawUnsafe(`
    SELECT mutual_fund_id, security_id, portfolio_month, count(*)
    FROM fund_holdings
    GROUP BY mutual_fund_id, security_id, portfolio_month
    HAVING count(*) > 1;
  `);

  // Check orphan holdings
  const orphans = await prisma.$queryRawUnsafe(`
    SELECT count(*)::int as count
    FROM fund_holdings h
    LEFT JOIN mutual_funds m ON m.id = h.mutual_fund_id
    LEFT JOIN securities s ON s.id = h.security_id
    WHERE m.id IS NULL OR s.id IS NULL;
  `);

  return {
    dbName,
    actualDb,
    totalHoldings,
    totalFunds,
    verifiedFunds,
    unavailableFunds,
    totalSecurities,
    totalSyncLogs,
    duplicateTuples: duplicates.length,
    orphanHoldings: orphans[0].count
  };
}

async function main() {
  console.log('=== RECORDING PRE-WAVE 2 BASELINE METRICS ===\n');

  const testMetrics = await getMetrics(testPrisma, 'mf_tracker_task4_isolated');
  const prodMetrics = await getMetrics(prodPrisma, 'mf_tracker');

  console.log('Isolated Test Database Baseline:');
  console.table([testMetrics]);

  console.log('\nProduction Database Baseline (STRICT READ-ONLY):');
  console.table([prodMetrics]);

  await testPrisma.$disconnect();
  await prodPrisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
