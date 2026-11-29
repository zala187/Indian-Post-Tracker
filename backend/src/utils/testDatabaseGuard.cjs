/**
 * Test Database Guard: Production-Safe Test Isolation Utility
 * India Mutual Fund Portfolio Tracker V2
 * 
 * Guarantees that automated tests, benchmarks, and diagnostic scripts
 * cannot accidentally connect to, pollute, or modify production databases.
 */

const { URL } = require('url');

const PRODUCTION_DATABASES = new Set([
  'mf_tracker',
  'mf_tracker_v2',
  'production',
  'prod'
]);

/**
 * Returns a sanitized URL with credentials stripped out.
 * Example: "postgresql://localhost:5432/mf_tracker_test?schema=public"
 */
function sanitizeDbUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '[UNDEFINED_OR_EMPTY]';
  try {
    const u = new URL(rawUrl);
    u.username = '';
    u.password = '';
    return u.toString();
  } catch (err) {
    return '[MALFORMED_URL]';
  }
}

/**
 * Extracts database name from connection URL.
 */
function extractDbName(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const u = new URL(rawUrl);
    return u.pathname.replace(/^\/+/, '');
  } catch (err) {
    return null;
  }
}

/**
 * Returns true if the database name is classified as a production database
 * or fails the strict test-naming criteria.
 */
function isProductionDatabase(dbName) {
  if (!dbName) return true;
  const lower = dbName.toLowerCase();
  if (PRODUCTION_DATABASES.has(lower)) return true;
  if (lower.includes('untested')) return true;
  // Fail-closed: Must contain 'test', 'rehearsal', 'isolated', or 'sandbox' as a distinct token/boundary
  const matchesTestPattern = /(^|[_.-])(test|rehearsal|isolated|sandbox)([_.-]|$)/i.test(lower);
  return !matchesTestPattern;
}

/**
 * Assert that the connection target is strictly an isolated test database.
 * Throws a fatal Error if:
 * 1. TEST_DATABASE_URL is missing or empty.
 * 2. Target database matches production ('mf_tracker', etc.).
 * 3. Target database does not meet test isolation naming standards.
 */
function assertTestDatabase(rawUrl, scriptName = 'Test Script') {
  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    const defaultUrl = process.env.DATABASE_URL || process.env.APP_DATABASE_URL;
    const safeDefault = sanitizeDbUrl(defaultUrl);
    const errorMsg = `\n================================================================================\n` +
      `[FATAL TEST ISOLATION ERROR] Script: "${scriptName}"\n` +
      `Missing required environment variable: TEST_DATABASE_URL.\n` +
      `Database integration tests are strictly prohibited from falling back to\n` +
      `production DATABASE_URL or APP_DATABASE_URL (${safeDefault}).\n\n` +
      `Required Action: Explicitly configure TEST_DATABASE_URL to an isolated\n` +
      `test database (e.g. postgresql://<user>:<password>@localhost:5432/mf_tracker_test).\n` +
      `================================================================================\n`;
    throw new Error(errorMsg);
  }

  const dbName = extractDbName(rawUrl);
  const safeTarget = sanitizeDbUrl(rawUrl);

  if (isProductionDatabase(dbName)) {
    const errorMsg = `\n================================================================================\n` +
      `[FATAL TEST ISOLATION ERROR] Script: "${scriptName}"\n` +
      `Target database "${dbName}" (${safeTarget}) is a PRODUCTION database!\n` +
      `Test execution against production databases is strictly blocked.\n\n` +
      `Database integration tests must run ONLY against an isolated test database\n` +
      `containing 'test', 'isolated', 'sandbox', or 'rehearsal' in its name.\n` +
      `================================================================================\n`;
    throw new Error(errorMsg);
  }

  console.log(`[TEST ISOLATION GUARD] Connection target verified safe: ${safeTarget}`);
  return {
    safe: true,
    dbName,
    safeTarget,
    rawUrl
  };
}

/**
 * Creates a verified, fail-closed read-only Prisma client for audit tasks.
 * Uses the PROD_READONLY_DATABASE_URL ('mf_readonly') by default.
 */
function createReadOnlyAuditClient(targetEnvVar = 'PROD_READONLY_DATABASE_URL', PrismaClientClass = null) {
  const rawUrl = process.env[targetEnvVar];
  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error(`[FATAL] Missing required read-only environment variable: ${targetEnvVar}`);
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (err) {
    throw new Error(`[FATAL] Malformed read-only database URL in ${targetEnvVar}`);
  }

  // Reject superuser connections
  if (parsed.username.toLowerCase() === 'postgres') {
    throw new Error(`[SECURITY VIOLATION] Audit client cannot connect using superuser '${parsed.username}'. Use 'mf_readonly'.`);
  }

  // Limit pool size for audit tasks to prevent connection exhaustion
  parsed.searchParams.set('connection_limit', '2');
  parsed.searchParams.set('pool_timeout', '10');

  const ClientClass = PrismaClientClass || require('@prisma/client').PrismaClient;
  const prisma = new ClientClass({ datasources: { db: { url: parsed.toString() } } });

  return {
    prisma,
    verifyAndConnect: async () => {
      const [res] = await prisma.$queryRaw`SELECT current_database() as db, current_user as usr;`;
      if (res.db !== 'mf_tracker') {
        await prisma.$disconnect();
        throw new Error(`[SAFETY ABORT] Connected to unexpected database '${res.db}'. Expected 'mf_tracker'.`);
      }
      if (res.usr !== 'mf_readonly') {
        await prisma.$disconnect();
        throw new Error(`[SAFETY ABORT] Connected as '${res.usr}'. Expected 'mf_readonly'.`);
      }
      return res;
    },
    close: async () => await prisma.$disconnect()
  };
}

/**
 * Creates a verified, fail-closed isolated write Prisma client for isolated tasks.
 * Uses the ISOLATED_DATABASE_URL ('mf_isolated_dev') by default.
 */
function createIsolatedWriteClient(targetEnvVar = 'ISOLATED_DATABASE_URL', PrismaClientClass = null) {
  const rawUrl = process.env[targetEnvVar];
  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error(`[FATAL] Missing required isolated environment variable: ${targetEnvVar}`);
  }

  assertTestDatabase(rawUrl, 'createIsolatedWriteClient');

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (err) {
    throw new Error(`[FATAL] Malformed isolated database URL in ${targetEnvVar}`);
  }

  // Reject superuser connections if non-superuser is desired
  if (parsed.username.toLowerCase() === 'postgres') {
    console.warn(`[WARNING] Isolated client is connecting as superuser 'postgres'. Consider using 'mf_isolated_dev'.`);
  }

  parsed.searchParams.set('connection_limit', '5');
  parsed.searchParams.set('pool_timeout', '10');

  const ClientClass = PrismaClientClass || require('@prisma/client').PrismaClient;
  const prisma = new ClientClass({ datasources: { db: { url: parsed.toString() } } });

  return {
    prisma,
    verifyAndConnect: async () => {
      const [res] = await prisma.$queryRaw`SELECT current_database() as db, current_user as usr;`;
      if (res.db !== 'mf_tracker_task4_isolated' && !res.db.includes('isolated') && !res.db.includes('test')) {
        await prisma.$disconnect();
        throw new Error(`[SAFETY ABORT] Connected to unexpected database '${res.db}'. Expected isolated/test database.`);
      }
      return res;
    },
    close: async () => await prisma.$disconnect()
  };
}

module.exports = {
  sanitizeDbUrl,
  extractDbName,
  isProductionDatabase,
  assertTestDatabase,
  createReadOnlyAuditClient,
  createIsolatedWriteClient,
  PRODUCTION_DATABASES
};
