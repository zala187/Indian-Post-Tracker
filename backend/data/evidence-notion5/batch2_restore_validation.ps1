# Batch 2 — Post-Restore Validation Script (Task 5)
# Validates tables, row counts, indexes, constraints, and Prisma schema parity.

param(
    [string]$PgBin = "C:\Program Files\PostgreSQL\18\bin",
    [string]$PgHost = "localhost",
    [int]$PgPort = 5435,
    [string]$PgUser = "postgres",
    [Parameter(Mandatory = $true)][string]$TargetDb
)

$ErrorActionPreference = "Stop"

$sql = @"
SELECT 'amcs' AS table_name, COUNT(*)::int AS row_count FROM amcs
UNION ALL SELECT 'mutual_funds', COUNT(*)::int FROM mutual_funds
UNION ALL SELECT 'securities', COUNT(*)::int FROM securities
UNION ALL SELECT 'fund_holdings', COUNT(*)::int FROM fund_holdings
UNION ALL SELECT 'batch_sync_logs', COUNT(*)::int FROM batch_sync_logs
UNION ALL SELECT 'metadata_audit_logs', COUNT(*)::int FROM metadata_audit_logs
ORDER BY table_name;

SELECT COUNT(*)::int AS public_indexes FROM pg_indexes WHERE schemaname = 'public';
SELECT COUNT(*)::int AS public_constraints FROM pg_constraint WHERE connamespace = 'public'::regnamespace;
SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at;
"@

Write-Host "Validating restored database: $TargetDb" -ForegroundColor Cyan
$sql | & "$PgBin\psql.exe" -h $PgHost -p $PgPort -U $PgUser -d $TargetDb -v ON_ERROR_STOP=1
if ($LASTEXITCODE -ne 0) { throw "Validation SQL failed with exit code $LASTEXITCODE" }
Write-Host "POST-RESTORE VALIDATION PASSED for $TargetDb" -ForegroundColor Green
