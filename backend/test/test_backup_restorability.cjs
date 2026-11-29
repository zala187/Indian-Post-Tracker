// Task 17C: Backup File Integrity & Isolated Database Restoration Test
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { PrismaClient } = require('../node_modules/@prisma/client');

const backupPath = path.resolve(__dirname, '../data/backup/mf_tracker_backup_pre_task17b.sql');
const TEST_DB = 'mf_tracker_test_restore_task17c';
const PSQL = 'C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe';

async function testBackup() {
  console.log('================================================================');
  console.log(' TASK 17C: BACKUP INTEGRITY & RESTORATION AUDIT                 ');
  console.log(' Testing backup validity in isolated temporary database        ');
  console.log('================================================================\n');

  // 1. Verify backup file exists and size
  if (!fs.existsSync(backupPath)) {
    throw new Error(`Backup file not found at ${backupPath}`);
  }
  const stat = fs.statSync(backupPath);
  console.log(`Backup file located: ${backupPath}`);
  console.log(`Backup size: ${stat.size} bytes (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
  assert(stat.size > 10 * 1024 * 1024, 'Backup size must exceed 10 MB');

  // 2. Check header of backup file
  const content = fs.readFileSync(backupPath, 'utf8', { flag: 'r' });
  const lines = content.slice(0, 2000).split('\n').slice(0, 15);
  console.log('\nBackup File Header:');
  console.log(lines.join('\n'));

  // 3. Create isolated temporary database for restoration test
  console.log(`\nCreating isolated test database "${TEST_DB}"...`);
  const adminUrl = new URL(process.env.DATABASE_URL || 'postgresql://localhost:5432/postgres');
  adminUrl.pathname = '/postgres';
  const adminPrisma = new PrismaClient({
    datasources: { db: { url: adminUrl.toString() } },
  });

  try {
    // Drop test DB if exists from previous runs
    await adminPrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS ${TEST_DB};`);
    await adminPrisma.$executeRawUnsafe(`CREATE DATABASE ${TEST_DB};`);
    console.log(`✓ Isolated test database "${TEST_DB}" created.`);

    // 4. Restore backup into isolated test database using psql
    console.log(`Restoring backup into "${TEST_DB}" via psql.exe...`);
    const dbPass = decodeURIComponent(adminUrl.password || '7043');
    const dbUser = adminUrl.username || 'postgres';
    const dbHost = adminUrl.hostname || 'localhost';
    const dbPort = adminUrl.port || '5432';
    const env = { ...process.env, PGPASSWORD: dbPass };
    const cmd = `"${PSQL}" -U ${dbUser} -h ${dbHost} -p ${dbPort} -d ${TEST_DB} -f "${backupPath}"`;
    
    const output = execSync(cmd, { env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    console.log('✓ Restoration into isolated test database completed.');

    // 5. Connect to restored database and verify counts
    const testDbPrisma = new PrismaClient({
      datasources: { db: { url: `postgresql://${dbUser}:${encodeURIComponent(dbPass)}@${dbHost}:${dbPort}/${TEST_DB}` } },
    });

    try {
      const amcs = await testDbPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM amcs;');
      const funds = await testDbPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM mutual_funds;');
      const securities = await testDbPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM securities;');
      const holdings = await testDbPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM fund_holdings;');
      const logs = await testDbPrisma.$queryRawUnsafe('SELECT count(*)::int as count FROM batch_sync_logs;');

      console.log('\nVerified Restored Record Counts:');
      console.log(`  AMCs:            ${amcs[0].count} (Expected: 56)`);
      console.log(`  Mutual Funds:    ${funds[0].count} (Expected: 14430)`);
      console.log(`  Securities:      ${securities[0].count} (Expected: 3676)`);
      console.log(`  Fund Holdings:   ${holdings[0].count} (Expected: 105294)`);
      console.log(`  Batch Sync Logs: ${logs[0].count} (Expected: 2230)`);

      assert(amcs[0].count === 56, 'Restored AMCs count mismatch');
      assert(funds[0].count === 14430, 'Restored Mutual Funds count mismatch');
      assert(securities[0].count === 3676, 'Restored Securities count mismatch');
      assert(holdings[0].count === 105294, 'Restored Holdings count mismatch');
      assert(logs[0].count === 2230, 'Restored Batch Logs count mismatch');

      console.log('✓ Restored database record counts match production baseline with 100% fidelity!');
    } finally {
      await testDbPrisma.$disconnect();
    }

    // 6. Clean up: Drop isolated test database
    console.log(`\nDropping isolated test database "${TEST_DB}"...`);
    await adminPrisma.$executeRawUnsafe(`DROP DATABASE ${TEST_DB};`);
    console.log(`✓ Isolated test database "${TEST_DB}" cleanly dropped.`);

    console.log('\n================================================================');
    console.log(' BACKUP INTEGRITY & RESTORATION AUDIT PASSED WITH 100% FIDELITY ');
    console.log(' Production database mf_tracker remained completely untouched  ');
    console.log('================================================================');
  } finally {
    await adminPrisma.$disconnect();
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'Assertion failed');
}

testBackup().catch(err => {
  console.error('Fatal Backup Test Error:', err);
  process.exit(1);
});
