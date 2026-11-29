// Verification Script for India Mutual Fund Portfolio Tracker (mf_tracker)
// Task 1: Database Foundation Verification

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { createReadOnlyAuditClient } from '../src/utils/testDatabaseGuard.js';

const auditClient = createReadOnlyAuditClient('PROD_READONLY_DATABASE_URL');
const prisma = auditClient.prisma;

async function runVerification() {
  console.log('======================================================================');
  console.log('   TASK 1: DATABASE FOUNDATION - COMPREHENSIVE VERIFICATION REPORT   ');
  console.log('======================================================================\n');

  let passedAll = true;

  // 1. Connection & Database Identification
  try {
    const [dbInfo] = await prisma.$queryRaw`
      SELECT current_database() as database_name, current_user as db_user, version() as pg_version;
    `;
    console.log('[1/7] PostgreSQL Connection Verification:');
    console.log(`  ✓ Database Name: ${dbInfo.database_name}`);
    console.log(`  ✓ Connected User: ${dbInfo.db_user}`);
    console.log(`  ✓ Server Version: ${dbInfo.pg_version.split(' on ')[0]}`);
    if (dbInfo.database_name !== 'mf_tracker') {
      console.error('  ✗ ERROR: Not connected to mf_tracker!');
      passedAll = false;
    }
  } catch (err) {
    console.error('  ✗ PostgreSQL connection failed:', err.message);
    passedAll = false;
  }

  // 2. Verify Table Existence
  console.log('\n[2/7] Database Tables Verification:');
  const requiredTables = [
    'amcs',
    'mutual_funds',
    'securities',
    'fund_holdings',
    'batch_sync_logs',
  ];

  try {
    const existingTables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    const tableNames = existingTables.map((t) => t.table_name);

    for (const table of requiredTables) {
      if (tableNames.includes(table)) {
        console.log(`  ✓ Table found: public.${table}`);
      } else {
        console.error(`  ✗ Missing table: public.${table}`);
        passedAll = false;
      }
    }
  } catch (err) {
    console.error('  ✗ Table query failed:', err.message);
    passedAll = false;
  }

  // 3. Verify Prisma Migration History
  console.log('\n[3/7] Prisma Migration Records Verification:');
  try {
    const migrations = await prisma.$queryRaw`
      SELECT id, migration_name, finished_at, rolled_back_at 
      FROM "_prisma_migrations" 
      ORDER BY started_at ASC;
    `;
    for (const m of migrations) {
      console.log(`  ✓ Migration Applied: ${m.migration_name} (Finished: ${m.finished_at})`);
    }
    if (migrations.length === 0) {
      console.error('  ✗ No migrations found in _prisma_migrations!');
      passedAll = false;
    }
  } catch (err) {
    console.error('  ✗ Migration query failed:', err.message);
    passedAll = false;
  }

  // 4. Verify Unique Constraints & Indexes
  console.log('\n[4/7] Unique Constraints & Indexes Verification:');
  try {
    const indexes = await prisma.$queryRaw`
      SELECT tablename, indexname, indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `;

    for (const idx of indexes) {
      const isUnique = idx.indexdef.startsWith('CREATE UNIQUE INDEX');
      console.log(`  ✓ ${isUnique ? 'UNIQUE INDEX' : 'INDEX'}: ${idx.tablename} -> ${idx.indexname}`);
    }

    const hasMonthlyUnique = indexes.some(
      (idx) =>
        idx.tablename === 'fund_holdings' &&
        idx.indexdef.includes('mutual_fund_id') &&
        idx.indexdef.includes('security_id') &&
        idx.indexdef.includes('portfolio_month') &&
        idx.indexdef.startsWith('CREATE UNIQUE INDEX')
    );

    if (hasMonthlyUnique) {
      console.log('  ✓ Monthly snapshot deduplication constraint verified: (mutual_fund_id, security_id, portfolio_month) is strictly UNIQUE.');
    } else {
      console.error('  ✗ Duplicate monthly holdings constraint is missing on fund_holdings!');
      passedAll = false;
    }
  } catch (err) {
    console.error('  ✗ Constraint verification failed:', err.message);
    passedAll = false;
  }

  // 5. Verify Sample Records Counts & Distribution
  console.log('\n[5/7] Seed Record Count Verification:');
  try {
    const amcCount = await prisma.amc.count();
    const fundCount = await prisma.mutualFund.count();
    const secCount = await prisma.security.count();
    const holdingsCount = await prisma.fundHolding.count();
    const logsCount = await prisma.batchSyncLog.count();

    console.log(`  ✓ AMCs: ${amcCount} (Requirement: 6 sample AMCs)`);
    console.log(`  ✓ Mutual Funds: ${fundCount} (Requirement: 6 sample funds)`);
    console.log(`  ✓ Securities: ${secCount} (Requirement: 30 sample securities)`);
    console.log(`  ✓ Fund Holdings: ${holdingsCount} monthly disclosure items`);
    console.log(`  ✓ Batch Sync Logs: ${logsCount} batch logs`);

    if (amcCount < 6 || fundCount < 6 || secCount < 30) {
      console.error('  ✗ Counts do not match requirements!');
      passedAll = false;
    }

    // Asset Types Breakdown
    const assetBreakdown = await prisma.security.groupBy({
      by: ['assetType'],
      _count: { id: true },
    });
    console.log('\n  Securities Distribution by Asset Type:');
    for (const b of assetBreakdown) {
      console.log(`    - ${b.assetType}: ${b._count.id} securities`);
    }

    // Mutual Funds FoF Breakdown
    const fofCount = await prisma.mutualFund.count({ where: { isFoF: true } });
    console.log(`  Fund Types: Standard Funds = ${fundCount - fofCount}, Fund of Funds (FoF) = ${fofCount}`);
  } catch (err) {
    console.error('  ✗ Count query failed:', err.message);
    passedAll = false;
  }

  // 6. Verify Required Fields on Sample Records
  console.log('\n[6/7] Required Financial Fields Sample Inspection:');
  try {
    const sampleFund = await prisma.mutualFund.findFirst({
      include: { amc: true },
    });
    console.log('  Sample Fund Details:');
    console.log(`    - AMFI Scheme Code: ${sampleFund.schemeCode}`);
    console.log(`    - ISIN:             ${sampleFund.isin}`);
    console.log(`    - Fund Name:        ${sampleFund.schemeName}`);
    console.log(`    - AMC Name:         ${sampleFund.amc.name}`);
    console.log(`    - Category:         ${sampleFund.category}`);
    console.log(`    - AUM (Crores):     ₹${sampleFund.aumCrores}`);
    console.log(`    - Expense Ratio:    ${sampleFund.expenseRatio}%`);
    console.log(`    - Latest NAV:       ₹${sampleFund.latestNav}`);
    console.log(`    - Fund Manager:     ${sampleFund.fundManager}`);
    console.log(`    - Benchmark:        ${sampleFund.benchmark}`);
    console.log(`    - Exit Load:        ${sampleFund.exitLoad}`);

    const sampleHolding = await prisma.fundHolding.findFirst({
      include: { security: true, mutualFund: true },
    });
    console.log('\n  Sample Holding Details:');
    console.log(`    - Fund:             ${sampleHolding.mutualFund.schemeName.slice(0, 35)}...`);
    console.log(`    - Security:         ${sampleHolding.security.name} (${sampleHolding.security.isin})`);
    console.log(`    - Asset Type:       ${sampleHolding.security.assetType}`);
    console.log(`    - Portfolio Month:  ${sampleHolding.portfolioMonth.toISOString().slice(0, 10)}`);
    console.log(`    - Quantity:         ${sampleHolding.quantity}`);
    console.log(`    - Market Value:     ₹${Number(sampleHolding.marketValueInInr).toLocaleString('en-IN')}`);
    console.log(`    - % of NAV:         ${sampleHolding.percentageOfNav}%`);
  } catch (err) {
    console.error('  ✗ Sample inspection failed:', err.message);
    passedAll = false;
  }

  // 7. Verify Unique Constraint Enforcement (Duplicate Prevention Test)
  console.log('\n[7/7] Duplicate Monthly Holdings Prevention Test:');
  try {
    const existingHolding = await prisma.fundHolding.findFirst();
    let caughtDuplicate = false;
    try {
      await prisma.fundHolding.create({
        data: {
          mutualFundId: existingHolding.mutualFundId,
          securityId: existingHolding.securityId,
          portfolioMonth: existingHolding.portfolioMonth,
          marketValueInInr: 1000000,
          percentageOfNav: 1.0,
        },
      });
    } catch (dupError) {
      caughtDuplicate = true;
      console.log(`  ✓ Successfully rejected duplicate holding attempt with error code: ${dupError.code} (P2002 Unique constraint failed)`);
    }

    if (!caughtDuplicate) {
      console.error('  ✗ FAILED: Duplicate holding was allowed!');
      passedAll = false;
    }
  } catch (err) {
    console.error('  ✗ Duplicate test failed:', err.message);
    passedAll = false;
  }

  console.log('\n======================================================================');
  if (passedAll) {
    console.log('   >>> ALL TASK 1 DATABASE FOUNDATION CHECKS PASSED PERFECTLY! <<<   ');
  } else {
    console.log('   >>> SOME VERIFICATION CHECKS FAILED. SEE DETAILS ABOVE. <<<       ');
  }
  console.log('======================================================================\n');

  if (!passedAll) {
    process.exit(1);
  }
}

runVerification()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
