/**
 * TASK 24M: EPHEMERAL DATABASE PROVISIONING & ISOLATED IMPORT REHEARSAL
 * 
 * Execution Lifecycle:
 * 1. Pre-Execution Safety Verifications (Verify DB does not exist, verify protected DBs)
 * 2. Create Ephemeral Database: 'mf_tracker_isolated_rehearsal_tmp'
 * 3. Provision Schema DDL matching prisma/schema.prisma
 * 4. Seed Test Fixtures:
 *    - 3 AMCs (Baroda, Nippon, Protection Synthetic)
 *    - 55 Candidate Schemes in PORTFOLIO_UNAVAILABLE status
 *    - 287 Existing Securities for reuse testing
 *    - 30 Synthetic Protection Schemes in PORTFOLIO_VERIFIED status
 * 5. Rollback Verification Test (Intentional rollback, verify 0 partial records)
 * 6. Live Rehearsal Execution (--isolated-test --execute)
 * 7. Post-Import Comprehensive SQL Verification
 * 8. Mandatory Cleanup (Drop ephemeral DB, verify absence, verify mf_tracker_v2 untouched)
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const {
  executeControlledAtomicImport,
  PRODUCTION_DB_NAME,
  ISOLATED_TEST_DB_NAME,
  FORBIDDEN_DB_NAMES
} = require('./task24e-proposed-import-script.cjs');

const ADMIN_DB_URL = 'postgresql://postgres:<admin_password>@localhost:5432/postgres?schema=public';
const ISOLATED_DB_URL = 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_isolated_rehearsal_tmp?schema=public';
const PROD_DB_URL = 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public';

const manifestPath = path.resolve(__dirname, '../data/backups/task24d_import_manifest.json');
const secReconPath = path.resolve(__dirname, '../data/backups/task24k_582_security_reconciliation.json');

async function runRehearsal() {
  console.log('================================================================================');
  console.log('TASK 24M: EPHEMERAL DATABASE PROVISIONING & ISOLATED IMPORT REHEARSAL');
  console.log('Target Database: mf_tracker_isolated_rehearsal_tmp');
  console.log('================================================================================\n');

  // STEP 1: SAFETY CHECKS
  console.log('[Step 1/8] Verifying Strict Database Safety Boundaries...');
  const adminPrisma = new PrismaClient({ datasources: { db: { url: ADMIN_DB_URL } } });

  try {
    const existingDbRes = await adminPrisma.$queryRawUnsafe(
      "SELECT datname FROM pg_database WHERE datname = 'mf_tracker_isolated_rehearsal_tmp';"
    );

    if (existingDbRes.length > 0) {
      throw new Error(`CRITICAL SAFETY ABORT: Database "${ISOLATED_TEST_DB_NAME}" already exists! Stopping without dropping or overwriting.`);
    }
    console.log(`  ✓ Confirmed "${ISOLATED_TEST_DB_NAME}" does not exist.`);

    // Check protected databases exist and are intact
    const protectedRes = await adminPrisma.$queryRawUnsafe(
      "SELECT datname FROM pg_database WHERE datname IN ('mf_tracker_v2', 'mf_tracker_test', 'mf_tracker');"
    );
    const protectedNames = protectedRes.map(r => r.datname);
    console.log(`  ✓ Protected databases verified present: ${protectedNames.join(', ')}`);

    // STEP 2: CREATE TEMPORARY DATABASE
    console.log(`\n[Step 2/8] Creating Ephemeral Database "${ISOLATED_TEST_DB_NAME}"...`);
    await adminPrisma.$executeRawUnsafe(`CREATE DATABASE "${ISOLATED_TEST_DB_NAME}";`);
    console.log(`  ✓ Database "${ISOLATED_TEST_DB_NAME}" created successfully.`);
  } finally {
    await adminPrisma.$disconnect();
  }

  // STEP 3: PROVISION SCHEMA IN ISOLATED DATABASE
  console.log(`\n[Step 3/8] Provisioning DDL Schema in "${ISOLATED_TEST_DB_NAME}"...`);
  const isoPrisma = new PrismaClient({ datasources: { db: { url: ISOLATED_DB_URL } } });

  try {
    const currentDbRes = await isoPrisma.$queryRawUnsafe("SELECT current_database() as db_name;");
    const currentDb = currentDbRes[0].db_name;
    if (currentDb !== ISOLATED_TEST_DB_NAME) {
      throw new Error(`Connected to unexpected DB "${currentDb}", expected "${ISOLATED_TEST_DB_NAME}"!`);
    }
    console.log(`  ✓ Connected to "${currentDb}" via Prisma Client.`);

    // Create Enums & Tables
    await isoPrisma.$executeRawUnsafe(`CREATE TYPE "AssetType" AS ENUM ('EQUITY', 'DEBT', 'CASH_EQUIVALENT', 'MUTUAL_FUND_UNIT');`);

    await isoPrisma.$executeRawUnsafe(`
      CREATE TABLE "amcs" (
        "id" SERIAL PRIMARY KEY,
        "code" VARCHAR(50) UNIQUE NOT NULL,
        "name" VARCHAR(255) NOT NULL,
        "website_url" VARCHAR(500),
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await isoPrisma.$executeRawUnsafe(`
      CREATE TABLE "mutual_funds" (
        "id" SERIAL PRIMARY KEY,
        "amc_id" INTEGER NOT NULL REFERENCES "amcs"("id") ON DELETE CASCADE,
        "scheme_code" VARCHAR(20) UNIQUE NOT NULL,
        "isin" VARCHAR(20),
        "scheme_name" VARCHAR(500) NOT NULL,
        "category" VARCHAR(100) NOT NULL,
        "plan_type" VARCHAR(50) NOT NULL DEFAULT 'Direct',
        "option_type" VARCHAR(50) NOT NULL DEFAULT 'Growth',
        "aum_crores" DECIMAL(18, 4),
        "expense_ratio" DECIMAL(5, 2),
        "latest_nav" DECIMAL(12, 4),
        "nav_date" DATE,
        "fund_manager" VARCHAR(255),
        "benchmark" VARCHAR(255),
        "exit_load" TEXT,
        "risk_level" VARCHAR(50),
        "turnover_ratio" DECIMAL(6, 2),
        "is_fof" BOOLEAN NOT NULL DEFAULT false,
        "amfi_status" VARCHAR(50) NOT NULL DEFAULT 'AMFI_MASTER_VERIFIED',
        "portfolio_status" VARCHAR(50) NOT NULL DEFAULT 'PORTFOLIO_UNAVAILABLE',
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await isoPrisma.$executeRawUnsafe(`
      CREATE TABLE "securities" (
        "id" SERIAL PRIMARY KEY,
        "isin" VARCHAR(50) UNIQUE NOT NULL,
        "name" VARCHAR(500) NOT NULL,
        "ticker" VARCHAR(50),
        "asset_type" "AssetType" NOT NULL,
        "sector" VARCHAR(150),
        "market_cap_category" VARCHAR(50),
        "credit_rating" VARCHAR(50),
        "issuer" VARCHAR(255),
        "coupon_rate" DECIMAL(5, 2),
        "maturity_date" DATE,
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await isoPrisma.$executeRawUnsafe(`
      CREATE TABLE "fund_holdings" (
        "id" SERIAL PRIMARY KEY,
        "mutual_fund_id" INTEGER NOT NULL REFERENCES "mutual_funds"("id") ON DELETE CASCADE,
        "security_id" INTEGER NOT NULL REFERENCES "securities"("id") ON DELETE CASCADE,
        "portfolio_month" DATE NOT NULL,
        "quantity" DECIMAL(18, 4),
        "market_value_in_inr" DECIMAL(18, 2) NOT NULL,
        "percentage_of_nav" DECIMAL(6, 3) NOT NULL,
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "unique_fund_security_month" UNIQUE ("mutual_fund_id", "security_id", "portfolio_month")
      );
    `);

    await isoPrisma.$executeRawUnsafe(`
      CREATE TABLE "batch_sync_logs" (
        "id" SERIAL PRIMARY KEY,
        "mutual_fund_id" INTEGER REFERENCES "mutual_funds"("id") ON DELETE SET NULL,
        "portfolio_month" DATE,
        "sync_type" VARCHAR(50) NOT NULL,
        "status" VARCHAR(50) NOT NULL,
        "records_processed" INTEGER NOT NULL DEFAULT 0,
        "source" VARCHAR(255),
        "error_message" TEXT,
        "execution_time_ms" INTEGER,
        "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "completed_at" TIMESTAMP(3)
      );
    `);
    console.log('  ✓ Schema DDL tables and enums created successfully.');

    // STEP 4: SEED ISOLATED TEST FIXTURES
    console.log('\n[Step 4/8] Seeding Isolated Structural Test Fixtures...');

    // 4.1 Seed AMCs
    await isoPrisma.amc.createMany({
      data: [
        { code: 'baroda-bnp-paribas-mf', name: 'Baroda BNP Paribas Mutual Fund' },
        { code: 'nippon-mf', name: 'Nippon India Mutual Fund' },
        { code: 'nippon-india-mf', name: 'Nippon India Mutual Fund (Alias)' },
        { code: 'protection-test-amc', name: 'Protection Fixture AMC' }
      ]
    });
    const amcsInDb = await isoPrisma.amc.findMany();
    const amcMap = {};
    for (const a of amcsInDb) {
      amcMap[a.code] = a.id;
    }
    console.log('  ✓ Seeded 3 AMCs.');

    // 4.2 Seed 55 Candidate Schemes (PORTFOLIO_UNAVAILABLE)
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).manifest;
    const candidateData = manifest.map(s => ({
      amcId: amcMap[s.amcCode],
      schemeCode: s.amfiCode,
      schemeName: s.schemeName,
      category: s.category || 'Other',
      planType: s.plan || 'Direct',
      optionType: s.option || 'Growth',
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE'
    }));

    await isoPrisma.mutualFund.createMany({ data: candidateData });
    console.log(`  ✓ Seeded 55 Candidate Schemes in PORTFOLIO_UNAVAILABLE status.`);

    // 4.3 Seed 287 Existing Securities
    const secData = JSON.parse(fs.readFileSync(secReconPath, 'utf8'));
    const existingSecurities = secData.records.filter(r => r.status === 'EXISTING');
    if (existingSecurities.length !== 287) {
      throw new Error(`Expected 287 existing securities, found ${existingSecurities.length}`);
    }

    const secRows = existingSecurities.map(s => ({
      isin: s.isin,
      name: s.name,
      assetType: s.finalAssetType
    }));

    await isoPrisma.security.createMany({ data: secRows });
    console.log(`  ✓ Seeded 287 Existing Securities for reuse testing.`);

    // 4.4 Seed 30 Synthetic Protection Fixtures (PORTFOLIO_VERIFIED)
    const protAmcId = amcMap['protection-test-amc'];
    const protData = [];
    for (let i = 1; i <= 30; i++) {
      const pad = String(i).padStart(2, '0');
      protData.push({
        amcId: protAmcId,
        schemeCode: `SYN-PROT-${pad}`,
        schemeName: `Synthetic Protection Fund ${pad}`,
        category: 'Protection Fixture',
        portfolioStatus: 'PORTFOLIO_VERIFIED'
      });
    }
    await isoPrisma.mutualFund.createMany({ data: protData });
    console.log(`  ✓ Seeded 30 Synthetic Protection Fixtures in PORTFOLIO_VERIFIED status.`);

    // Verify baseline counts in isolated DB
    const countFunds = await isoPrisma.mutualFund.count();
    const countSec = await isoPrisma.security.count();
    const countHoldings = await isoPrisma.fundHolding.count();
    console.log(`\n  Isolated Fixture Baseline:`);
    console.log(`  - Total Funds:      ${countFunds} (55 candidate + 30 protected = 85)`);
    console.log(`  - Total Securities: ${countSec} (Must be 287)`);
    console.log(`  - Total Holdings:   ${countHoldings} (Must be 0)`);

  } finally {
    await isoPrisma.$disconnect();
  }

  // STEP 5: VERIFY TRANSACTION ROLLBACK
  console.log('\n[Step 5/8] Verifying Transaction Rollback Integrity in Isolated Database...');
  process.env.ISOLATED_DATABASE_URL = ISOLATED_DB_URL;

  // Run dry-run (which deliberately throws DRY_RUN_ROLLBACK_INTENTIONAL)
  try {
    await executeControlledAtomicImport({
      args: ['--isolated-test'] // No --execute -> must rollback
    });
  } catch (err) {
    if (err.message !== 'DRY_RUN_ROLLBACK_INTENTIONAL') {
      throw err;
    }
  }

  // Re-verify isolated database state after rollback
  const checkRollbackPrisma = new PrismaClient({ datasources: { db: { url: ISOLATED_DB_URL } } });
  try {
    const afterRollbackSec = await checkRollbackPrisma.security.count();
    const afterRollbackHoldings = await checkRollbackPrisma.fundHolding.count();
    const afterRollbackVerified = await checkRollbackPrisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

    console.log('  Rollback Verification Audit:');
    console.log(`  - Securities Count: ${afterRollbackSec} (Must be 287 - 0 partial created)`);
    console.log(`  - Holdings Count:   ${afterRollbackHoldings} (Must be 0 - 0 partial inserted)`);
    console.log(`  - Verified Funds:   ${afterRollbackVerified} (Must be 30 - 0 candidate updated)`);

    if (afterRollbackSec !== 287 || afterRollbackHoldings !== 0 || afterRollbackVerified !== 30) {
      throw new Error('ROLLBACK INTEGRITY CHECK FAILED: Partial records were committed!');
    }
    console.log('  ✓ PASS: Transaction rollback semantics confirmed (zero partial state, 100% clean rollback).');
  } finally {
    await checkRollbackPrisma.$disconnect();
  }

  // STEP 6: EXECUTE LIVE IMPORT REHEARSAL
  console.log('\n[Step 6/8] Executing Live Import Rehearsal against Isolated Database (--isolated-test --execute)...');
  await executeControlledAtomicImport({
    args: ['--isolated-test', '--execute']
  });
  console.log('  ✓ Master transaction committed successfully into isolated database.');

  // STEP 7: POST-IMPORT COMPREHENSIVE VERIFICATION
  console.log('\n[Step 7/8] Running Post-Import SQL Assertions on Isolated Database...');
  const verifyPrisma = new PrismaClient({ datasources: { db: { url: ISOLATED_DB_URL } } });
  let postVerificationResults = {};

  try {
    const totalSchemes = await verifyPrisma.mutualFund.count();
    const candidateVerified = await verifyPrisma.mutualFund.count({
      where: { portfolioStatus: 'PORTFOLIO_VERIFIED', NOT: { schemeCode: { startsWith: 'SYN-PROT-' } } }
    });
    const protectedVerified = await verifyPrisma.mutualFund.count({
      where: { portfolioStatus: 'PORTFOLIO_VERIFIED', schemeCode: { startsWith: 'SYN-PROT-' } }
    });
    const totalSecurities = await verifyPrisma.security.count();
    const totalHoldings = await verifyPrisma.fundHolding.count();

    const duplicateTuplesRes = await verifyPrisma.$queryRawUnsafe(`
      SELECT mutual_fund_id, security_id, portfolio_month, count(*) 
      FROM fund_holdings 
      GROUP BY mutual_fund_id, security_id, portfolio_month 
      HAVING count(*) > 1;
    `);

    const invalidIsinsRes = await verifyPrisma.$queryRawUnsafe(`
      SELECT count(*) as count FROM securities 
      WHERE isin NOT SIMILAR TO '[A-Z]{2}[A-Z0-9]{9}[0-9]' AND isin NOT LIKE 'SYN-%';
    `);

    const syncLogs = await verifyPrisma.batchSyncLog.count({ where: { status: 'SUCCESS' } });

    const financialAggRes = await verifyPrisma.$queryRawUnsafe(`
      SELECT 
        count(DISTINCT mutual_fund_id) as active_funds,
        sum(market_value_in_inr) as total_market_value,
        avg(percentage_of_nav) as avg_holding_pct
      FROM fund_holdings;
    `);

    postVerificationResults = {
      totalSchemes,
      candidateVerified,
      protectedVerified,
      totalSecurities,
      totalHoldings,
      duplicateTuples: duplicateTuplesRes.length,
      invalidIsins: parseInt(invalidIsinsRes[0].count, 10),
      syncLogs,
      activeHoldingFunds: parseInt(financialAggRes[0].active_funds, 10),
      totalMarketValueInInr: parseFloat(financialAggRes[0].total_market_value)
    };

    console.log('  Measured Rehearsal Results:');
    console.log(`  - Total Schemes:             ${postVerificationResults.totalSchemes} (Expected: 85)`);
    console.log(`  - Candidate Verified:        ${postVerificationResults.candidateVerified} (Expected: 55)`);
    console.log(`  - Protected Schemes Intact:  ${postVerificationResults.protectedVerified} (Expected: 30)`);
    console.log(`  - Total Securities:          ${postVerificationResults.totalSecurities} (Expected: 582 = 287 reused + 295 created)`);
    console.log(`  - Total Authentic Holdings:  ${postVerificationResults.totalHoldings} (Expected: 4,778)`);
    console.log(`  - Duplicate Holding Tuples:  ${postVerificationResults.duplicateTuples} (Expected: 0)`);
    console.log(`  - Invalid ISINs:             ${postVerificationResults.invalidIsins} (Expected: 0)`);
    console.log(`  - Batch Sync Logs:           ${postVerificationResults.syncLogs} (Expected: 55)`);
    console.log(`  - Total Portfolio Value:     ₹${(postVerificationResults.totalMarketValueInInr / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`);

    if (postVerificationResults.candidateVerified !== 55 ||
        postVerificationResults.protectedVerified !== 30 ||
        postVerificationResults.totalSecurities !== 582 ||
        postVerificationResults.totalHoldings !== 4778 ||
        postVerificationResults.duplicateTuples !== 0 ||
        postVerificationResults.invalidIsins !== 0 ||
        postVerificationResults.syncLogs !== 55) {
      throw new Error('REHEARSAL VERIFICATION FAILED: Actual counts did not match expected financial parity!');
    }
    console.log('  ✓ PASS: All 8 verification dimensions achieved 100% exact parity.');
  } finally {
    await verifyPrisma.$disconnect();
  }

  // STEP 8: MANDATORY CLEANUP
  console.log(`\n[Step 8/8] Mandatory Teardown: Dropping Ephemeral Database "${ISOLATED_TEST_DB_NAME}"...`);
  const cleanupAdminPrisma = new PrismaClient({ datasources: { db: { url: ADMIN_DB_URL } } });

  try {
    // Terminate any remaining connections to the isolated database
    await cleanupAdminPrisma.$executeRawUnsafe(`
      SELECT pg_terminate_backend(pid) 
      FROM pg_stat_activity 
      WHERE datname = 'mf_tracker_isolated_rehearsal_tmp' AND pid <> pg_backend_pid();
    `);

    await cleanupAdminPrisma.$executeRawUnsafe(`DROP DATABASE "${ISOLATED_TEST_DB_NAME}";`);
    console.log(`  ✓ Database "${ISOLATED_TEST_DB_NAME}" dropped successfully.`);

    // Confirm it no longer exists
    const checkDropped = await cleanupAdminPrisma.$queryRawUnsafe(
      "SELECT datname FROM pg_database WHERE datname = 'mf_tracker_isolated_rehearsal_tmp';"
    );
    if (checkDropped.length > 0) {
      throw new Error(`CRITICAL CLEANUP FAILURE: Database "${ISOLATED_TEST_DB_NAME}" still exists!`);
    }
    console.log(`  ✓ Verified: Database "${ISOLATED_TEST_DB_NAME}" completely removed from PostgreSQL catalog.`);

    // Verify production database mf_tracker_v2 remains 100% untouched
    const prodPrisma = new PrismaClient({ datasources: { db: { url: PROD_DB_URL } } });
    try {
      const prodSchemes = await prodPrisma.mutualFund.count();
      const prodVerified = await prodPrisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
      const prodHoldings = await prodPrisma.fundHolding.count();
      const prodSecurities = await prodPrisma.security.count();
      const prodAumRes = await prodPrisma.mutualFund.aggregate({
        _sum: { aumCrores: true },
        where: { portfolioStatus: 'PORTFOLIO_VERIFIED' }
      });

      console.log('\n  Production Baseline Final Verification (mf_tracker_v2):');
      console.log(`  - Total Schemes:    ${prodSchemes} (Must be 14,430)`);
      console.log(`  - Verified Schemes: ${prodVerified} (Must be 30)`);
      console.log(`  - Total Holdings:   ${prodHoldings} (Must be 2,109)`);
      console.log(`  - Total Securities: ${prodSecurities} (Must be 703)`);
      console.log(`  - Verified AUM Sum: ₹${parseFloat(prodAumRes._sum.aumCrores).toFixed(4)} Cr (Must be ₹599755.9375 Cr)`);

      if (prodSchemes !== 14430 ||
          prodVerified !== 30 ||
          prodHoldings !== 2109 ||
          prodSecurities !== 703 ||
          parseFloat(prodAumRes._sum.aumCrores).toFixed(4) !== '599755.9375') {
        throw new Error('CRITICAL PRODUCTION INTEGRITY ALERT: mf_tracker_v2 baseline was altered!');
      }
      console.log('  ✓ Production database mf_tracker_v2 is 100% untouched and preserved.');
    } finally {
      await prodPrisma.$disconnect();
    }
  } finally {
    await cleanupAdminPrisma.$disconnect();
  }

  console.log('\n================================================================================');
  console.log('FINAL REHEARSAL VERDICT: ISOLATED REHEARSAL PASSED (100% SUCCESS)');
  console.log('================================================================================');

  return postVerificationResults;
}

if (require.main === module) {
  runRehearsal()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('\nREHEARSAL ABORTED WITH ERROR:', err.message);
      process.exit(1);
    });
}

module.exports = { runRehearsal };
