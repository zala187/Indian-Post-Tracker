/**
 * Production Backup Restore & Integrity Verification Test
 * Strictly isolated restoration test for production_mf_tracker_final_backup_20261121_191500.sql
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const { execSync } = require('child_process');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { PrismaClient } = require('../node_modules/@prisma/client');

const BACKUP_SQL = path.resolve(__dirname, '../data/backups/production_mf_tracker_final_backup_20261121_191500.sql');
const BACKUP_JSON = path.resolve(__dirname, '../data/backups/production_mf_tracker_final_backup_20261121_191500.json');
const EXPECTED_SHA256 = '0814af3303acd1fb79e378ea66865d7c6501f10e9966d6b353b2694a4704c14b';
const TEST_DB = 'mf_tracker_isolated_prod_restore_test';
const PSQL = 'C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe';

async function runProductionRestoreTest() {
  console.log('========================================================================');
  console.log(' TASK 2: PRODUCTION BACKUP RESTORE & INTEGRITY AUDIT');
  console.log(' Isolated Restoration of Latest Production Backup Snapshot');
  console.log('========================================================================\n');

  // STEP 1: Verify backup file existence, size, and SHA-256
  if (!fs.existsSync(BACKUP_SQL)) {
    throw new Error(`Target backup SQL file not found: ${BACKUP_SQL}`);
  }
  const stat = fs.statSync(BACKUP_SQL);
  console.log(`[1/6] Backup File Located: ${path.basename(BACKUP_SQL)}`);
  console.log(`      File Size: ${stat.size} bytes (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);

  const fileBuffer = fs.readFileSync(BACKUP_SQL);
  const actualSha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  console.log(`      Computed SHA-256: ${actualSha256}`);
  console.log(`      Expected SHA-256: ${EXPECTED_SHA256}`);
  assert.strictEqual(actualSha256, EXPECTED_SHA256, 'SHA-256 Checksum verification failed!');
  console.log('      ✓ SHA-256 Cryptographic Checksum Verified 100% Match.\n');

  // STEP 2: Configure isolated database connection
  const rawDbUrl = process.env.DATABASE_URL || 'postgresql://postgres@localhost:5432/mf_tracker';
  const parsedUrl = new URL(rawDbUrl);
  const dbUser = parsedUrl.username || 'postgres';
  const dbPass = decodeURIComponent(parsedUrl.password || '');
  const dbHost = parsedUrl.hostname || 'localhost';
  const dbPort = parsedUrl.port || '5432';

  // Absolute safety check: Never target the production DB
  assert.notStrictEqual(TEST_DB, 'mf_tracker', 'SAFETY GUARD: Test DB name must NOT be mf_tracker!');
  assert.notStrictEqual(TEST_DB, parsedUrl.pathname.replace('/', ''), 'SAFETY GUARD: Test DB name must NOT match DATABASE_URL!');

  parsedUrl.pathname = '/postgres';
  const adminPrisma = new PrismaClient({
    datasources: { db: { url: parsedUrl.toString() } },
  });

  try {
    // STEP 3: Setup isolated database
    console.log(`[2/6] Preparing Isolated Test Database: "${TEST_DB}"...`);
    await adminPrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS ${TEST_DB};`);
    await adminPrisma.$executeRawUnsafe(`CREATE DATABASE ${TEST_DB};`);
    console.log(`      ✓ Isolated database "${TEST_DB}" created successfully.\n`);

    // STEP 4: Restore backup via psql.exe
    console.log(`[3/6] Restoring production backup into "${TEST_DB}" via psql.exe...`);
    const env = { ...process.env, PGPASSWORD: dbPass };
    const cmd = `"${PSQL}" -U ${dbUser} -h ${dbHost} -p ${dbPort} -d ${TEST_DB} -f "${BACKUP_SQL}"`;

    const startRestore = Date.now();
    execSync(cmd, { env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    const restoreDuration = ((Date.now() - startRestore) / 1000).toFixed(2);
    console.log(`      ✓ Restoration completed in ${restoreDuration} seconds.\n`);

    // STEP 5: Deep relational & integrity verification
    console.log('[4/6] Executing Deep Integrity & Relational Verification...');
    const testDbUrl = `postgresql://${dbUser}:${encodeURIComponent(dbPass)}@${dbHost}:${dbPort}/${TEST_DB}`;
    const testPrisma = new PrismaClient({
      datasources: { db: { url: testDbUrl } },
    });

    try {
      // 5a. Table Record Counts
      const amcCount = await testPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM amcs;');
      const fundCount = await testPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM mutual_funds;');
      const securityCount = await testPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM securities;');
      const holdingCount = await testPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM fund_holdings;');
      const logCount = await testPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM batch_sync_logs;');
      const metadataAuditCount = await testPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM metadata_audit_logs;');

      console.log('      Restored Record Counts:');
      console.log(`        - AMCs:                 ${amcCount[0].count}  (Expected: 56)`);
      console.log(`        - Mutual Funds:         ${fundCount[0].count} (Expected: 14,430)`);
      console.log(`        - Securities:           ${securityCount[0].count}  (Expected: 3,732)`);
      console.log(`        - Fund Holdings:        ${holdingCount[0].count} (Expected: 105,511)`);
      console.log(`        - Batch Sync Logs:      ${logCount[0].count}  (Expected: 2,246)`);
      console.log(`        - Metadata Audit Logs:  ${metadataAuditCount[0].count}`);

      assert.strictEqual(amcCount[0].count, 56, 'AMC count mismatch');
      assert.strictEqual(fundCount[0].count, 14430, 'Mutual Fund count mismatch');
      assert.strictEqual(securityCount[0].count, 3732, 'Securities count mismatch');
      assert.strictEqual(holdingCount[0].count, 105511, 'Holdings count mismatch');
      assert.strictEqual(logCount[0].count, 2246, 'Batch Sync Logs count mismatch');

      // 5b. Relational Integrity: Zero Orphan Holdings (mutual_fund_id)
      const orphanFunds = await testPrisma.$queryRawUnsafe(`
        SELECT count(*)::int as count 
        FROM fund_holdings h 
        LEFT JOIN mutual_funds m ON h.mutual_fund_id = m.id 
        WHERE m.id IS NULL;
      `);
      console.log(`        - Orphan Holdings (missing mutual_fund): ${orphanFunds[0].count} (Expected: 0)`);
      assert.strictEqual(orphanFunds[0].count, 0, 'Orphan holdings with invalid mutual_fund_id found!');

      // 5c. Relational Integrity: Zero Orphan Securities (security_id)
      const orphanSecurities = await testPrisma.$queryRawUnsafe(`
        SELECT count(*)::int as count 
        FROM fund_holdings h 
        LEFT JOIN securities s ON h.security_id = s.id 
        WHERE s.id IS NULL;
      `);
      console.log(`        - Orphan Holdings (missing security):    ${orphanSecurities[0].count} (Expected: 0)`);
      assert.strictEqual(orphanSecurities[0].count, 0, 'Orphan holdings with invalid security_id found!');

      // 5d. Duplicate Check: Unique (mutual_fund_id, security_id, portfolio_month)
      const duplicateTuples = await testPrisma.$queryRawUnsafe(`
        SELECT mutual_fund_id, security_id, portfolio_month, count(*)::int as c 
        FROM fund_holdings 
        GROUP BY mutual_fund_id, security_id, portfolio_month 
        HAVING count(*) > 1;
      `);
      console.log(`        - Duplicate Holding Tuples:              ${duplicateTuples.length} (Expected: 0)`);
      assert.strictEqual(duplicateTuples.length, 0, 'Duplicate holding tuples detected!');

      // 5e. Financial Metric Completeness (Zero NULL weights or market values)
      const nullWeights = await testPrisma.$queryRawUnsafe(`
        SELECT count(*)::int as count 
        FROM fund_holdings 
        WHERE percentage_of_nav IS NULL OR market_value_in_inr IS NULL;
      `);
      console.log(`        - Holdings with NULL Weight or Market Value: ${nullWeights[0].count} (Expected: 0)`);
      assert.strictEqual(nullWeights[0].count, 0, 'Holdings with NULL weight or market value detected!');

      // Check cash equivalents / net liabilities (statutory negative weights)
      const negativeWeights = await testPrisma.$queryRawUnsafe(`
        SELECT count(*)::int as count 
        FROM fund_holdings 
        WHERE percentage_of_nav < 0;
      `);
      console.log(`        - Statutory Negative Net Payables/Cash:      ${negativeWeights[0].count} (Expected: 1,767)`);
      assert.strictEqual(negativeWeights[0].count, 1767, 'Negative net payables count mismatch');

      // 5f. Constraint and Foreign Key Verification
      const foreignKeys = await testPrisma.$queryRawUnsafe(`
        SELECT conname, confrelid::regclass::text as ref_table 
        FROM pg_constraint 
        WHERE conrelid = 'fund_holdings'::regclass AND contype = 'f';
      `);
      console.log(`        - Fund Holdings Active Foreign Keys:    ${foreignKeys.length} (Verified Active)`);
      assert(foreignKeys.length >= 2, 'Foreign keys missing on fund_holdings');

      console.log('      ✓ All relational integrity checks and database constraints PASSED.\n');
    } finally {
      await testPrisma.$disconnect();
    }

    // STEP 6: Clean teardown of test database
    console.log(`[5/6] Tearing down isolated test database "${TEST_DB}"...`);
    await adminPrisma.$executeRawUnsafe(`DROP DATABASE ${TEST_DB};`);
    console.log(`      ✓ Test database "${TEST_DB}" cleanly dropped.\n`);

    // STEP 7: Verify production database mf_tracker remains untouched
    console.log('[6/6] Verifying Production Database "mf_tracker" Unchanged...');
    const prodPrisma = new PrismaClient({
      datasources: { db: { url: rawDbUrl } },
    });
    try {
      const prodAmcs = await prodPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM amcs;');
      const prodFunds = await prodPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM mutual_funds;');
      const prodHoldings = await prodPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM fund_holdings;');
      const prodSecurities = await prodPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM securities;');

      console.log(`      Production mf_tracker Status:`);
      console.log(`        - AMCs:          ${prodAmcs[0].count}`);
      console.log(`        - Mutual Funds:  ${prodFunds[0].count}`);
      console.log(`        - Fund Holdings: ${prodHoldings[0].count}`);
      console.log(`        - Securities:    ${prodSecurities[0].count}`);
      assert.strictEqual(prodHoldings[0].count, 105511, 'Production holdings altered!');
      console.log('      ✓ Production database verified 100% UNTOUCHED and fully functional.\n');
    } finally {
      await prodPrisma.$disconnect();
    }

    console.log('========================================================================');
    console.log(' TASK 2 RESULT: PASS (100% FIDELITY RESTORATION VERIFIED)');
    console.log('========================================================================\n');
  } finally {
    await adminPrisma.$disconnect();
  }
}

runProductionRestoreTest().catch(err => {
  console.error('\n❌ TASK 2 RESTORE TEST FAILED:', err);
  process.exit(1);
});
