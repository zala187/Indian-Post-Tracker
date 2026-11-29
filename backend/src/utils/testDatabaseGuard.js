import pkg from './testDatabaseGuard.cjs';

export const {
  sanitizeDbUrl,
  extractDbName,
  isProductionDatabase,
  assertTestDatabase,
  createReadOnlyAuditClient,
  createIsolatedWriteClient,
  PRODUCTION_DATABASES
} = pkg;

export default pkg;
