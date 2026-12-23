// Fail-closed database target guard for test/isolated sync scripts.
// Strictly blocks production mf_tracker and requires an explicit isolated database target.

export function assertTestDatabase(rawUrl, caller = 'script') {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error(`[${caller}] Database URL is missing. Refusing to execute (fail-closed).`);
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error(`[${caller}] Database URL is malformed. Refusing to execute (fail-closed).`);
  }

  const dbName = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
  if (!dbName || dbName.toLowerCase() === 'mf_tracker') {
    throw new Error(`[${caller}] Refusing production database target "${dbName || '(empty)'}".`);
  }

  if (dbName !== 'mf_tracker_task4_isolated') {
    throw new Error(`[${caller}] Unexpected database target "${dbName}". Only mf_tracker_task4_isolated is permitted.`);
  }

  return {
    rawUrl: rawUrl.trim(),
    databaseName: dbName,
    host: parsed.hostname,
    port: parsed.port || '5432',
  };
}
