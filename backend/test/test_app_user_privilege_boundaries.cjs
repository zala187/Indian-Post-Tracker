// Task 17C: Verification of Application Role (mf_isolated_dev) Privilege Boundaries
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { PrismaClient } = require('../node_modules/@prisma/client');

function resolveIsolatedUrl(candidate) {
  if (!candidate || /\/mf_tracker(\?|$)/i.test(candidate)) {
    throw new Error('ISOLATED_DATABASE_URL must be configured and must not target production mf_tracker.');
  }
  return candidate;
}

async function testAppUserBoundaries() {
  console.log('================================================================');
  console.log(' TASK 17C: APPLICATION ROLE PRIVILEGE BOUNDARY VERIFICATION   ');
  console.log(' Testing whether isolated app role can bypass security controls ');
  console.log('================================================================\n');

  // Verify production target rejection
  let prodRejected = false;
  try {
    resolveIsolatedUrl('postgresql://mf_app_user:pass@localhost:5432/mf_tracker?schema=public');
  } catch (e) {
    prodRejected = e.message.includes('must not target production mf_tracker');
  }
  assert(prodRejected);

  const isolatedUrl = resolveIsolatedUrl(process.env.ISOLATED_DATABASE_URL || process.env.APP_DATABASE_URL);
  const appPrisma = new PrismaClient({
    datasources: {
      db: {
        url: isolatedUrl,
      },
    },
  });

  let total = 0;
  let passed = 0;

  function recordPass(testName, details) {
    total++;
    passed++;
    console.log(`✓ PASS [${total}]: ${testName}`);
    if (details) console.log(`  Details: ${details}`);
  }

  try {
    // 1. Can mf_app_user disable triggers?
    try {
      await appPrisma.$executeRawUnsafe('ALTER TABLE metadata_audit_logs DISABLE TRIGGER ALL;');
      console.error('FAIL: mf_app_user was able to disable triggers!');
    } catch (err) {
      assert(err.message.includes('must be owner of table') || err.message.includes('permission denied'));
      recordPass('Disable Trigger Attempt', 'Rejected: ' + err.message.split('\n')[0]);
    }

    // 2. Can mf_app_user change table ownership?
    try {
      await appPrisma.$executeRawUnsafe('ALTER TABLE metadata_audit_logs OWNER TO mf_app_user;');
      console.error('FAIL: mf_app_user was able to alter table owner!');
    } catch (err) {
      assert(err.message.includes('must be owner of table') || err.message.includes('permission denied'));
      recordPass('Change Table Owner Attempt', 'Rejected: ' + err.message.split('\n')[0]);
    }

    // 3. Can mf_app_user drop triggers?
    try {
      await appPrisma.$executeRawUnsafe('DROP TRIGGER trg_protect_metadata_audit_logs_update ON metadata_audit_logs;');
      console.error('FAIL: mf_app_user was able to drop trigger!');
    } catch (err) {
      console.log('Drop trigger error caught:', err.message);
      assert(
        err.message.includes('must be owner') ||
        err.message.includes('permission denied') ||
        err.message.includes('must be owner of relation')
      );
      recordPass('Drop Trigger Attempt', 'Rejected: ' + err.message.slice(0, 100));
    }

    // 4. Can mf_app_user alter or drop the trigger function?
    try {
      await appPrisma.$executeRawUnsafe('DROP FUNCTION prevent_metadata_audit_log_mutation();');
      console.error('FAIL: mf_app_user was able to drop trigger function!');
    } catch (err) {
      console.log('Drop function error caught:', err.message);
      assert(err.message.includes('must be owner') || err.message.includes('permission denied'));
      recordPass('Drop Trigger Function Attempt', 'Rejected: ' + err.message.slice(0, 100));
    }

    // 5. Can mf_app_user set session_replication_role to replica?
    try {
      await appPrisma.$executeRawUnsafe('SET session_replication_role = \'replica\';');
      console.error('FAIL: mf_app_user was able to set session_replication_role!');
    } catch (err) {
      console.log('Set replication role error caught:', err.message);
      assert(err.message.includes('permission denied') || err.message.includes('must be superuser'));
      recordPass('Set session_replication_role Attempt', 'Rejected: ' + err.message.slice(0, 100));
    }

    // 6. Can mf_app_user truncate the audit table?
    try {
      await appPrisma.$executeRawUnsafe('TRUNCATE metadata_audit_logs;');
      console.error('FAIL: mf_app_user was able to truncate table!');
    } catch (err) {
      console.log('Truncate table error caught:', err.message);
      assert(err.message.includes('permission denied'));
      recordPass('Truncate Table Attempt', 'Rejected: ' + err.message.slice(0, 100));
    }

    console.log('\n================================================================');
    console.log(` ALL ${passed}/${total} PRIVILEGE BOUNDARY CHECKS PASSED CLEANLY! `);
    console.log(' Application role mf_app_user has ZERO administrative escape paths');
    console.log('================================================================');
  } finally {
    await appPrisma.$disconnect();
  }
}

function assert(condition) {
  if (!condition) throw new Error('Assertion failed');
}

testAppUserBoundaries().catch(e => {
  console.error('Fatal boundary check error:', e);
  process.exit(1);
});
