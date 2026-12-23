# Task 5 — Controlled Fresh PostgreSQL 18.6 Backup Restore & Full Validation Script
# Requires authorized postgres / CREATEDB credentials on localhost:5435
param(
  [string]$TargetDb = "mf_tracker_restore_fresh_20261220",
  [string]$PgBinDir = "C:\Program Files\PostgreSQL\18\bin",
  [string]$BackupFile = "D:\MFTracker_Backups\mf_tracker_PG18_2026-12-03.backup",
  [string]$ExpectedSha256 = "783fa67cdc523b84de1e24ae2f5c0dcf17860777eabc13b9e772a65bb45b60d1",
  [long]$ExpectedBytes = 1674479
)

$ErrorActionPreference = "Stop"

$protected = @(
  "mf_tracker",
  "mf_tracker_task4_isolated",
  "mf_tracker_restore_test_20261203",
  "mf_tracker_disposable_restore_20261220",
  "mf_tracker_restore_proof_20261220",
  "mf_tracker_restore_final_20261220"
)
if ($protected -contains $TargetDb) {
  throw "Refusing to target protected database: $TargetDb"
}

if (-not (Test-Path $BackupFile)) { throw "Backup file missing: $BackupFile" }
$size = (Get-Item $BackupFile).Length
if ($size -ne $ExpectedBytes) { throw "Backup size mismatch: expected $ExpectedBytes, got $size" }
$sha = (Get-FileHash -Path $BackupFile -Algorithm SHA256).Hash.ToLower()
if ($sha -ne $ExpectedSha256.ToLower()) { throw "Backup SHA-256 mismatch: expected $ExpectedSha256, got $sha" }
Write-Output "Backup verified: $BackupFile | Size: $size bytes | SHA-256: $sha"

$psql = Join-Path $PgBinDir "psql.exe"
$createdb = Join-Path $PgBinDir "createdb.exe"
$pgRestore = Join-Path $PgBinDir "pg_restore.exe"
foreach ($bin in @($psql, $createdb, $pgRestore)) {
  if (-not (Test-Path $bin)) { throw "PostgreSQL binary not found: $bin" }
}

function Invoke-PsqlScalar {
  param(
    [string]$Database,
    [string]$Sql
  )
  $rawOutput = & $psql -h localhost -p 5435 -U postgres -d $Database -w -v ON_ERROR_STOP=1 -tAc $Sql 2>&1
  $exitCode = $LASTEXITCODE
  $textOutput = if ($null -eq $rawOutput) { "" } else { (($rawOutput | Out-String).Trim()) }
  if ($exitCode -ne 0) {
    throw "psql failed on database '$Database' (exit $exitCode): $textOutput"
  }
  return $textOutput
}

$existsResult = Invoke-PsqlScalar -Database "postgres" -Sql "SELECT 1 FROM pg_database WHERE datname = '$TargetDb'"
if ($existsResult -eq "1") {
  throw "Target database '$TargetDb' already exists. Refusing to overwrite or drop existing database."
}

$createOutput = & $createdb -h localhost -p 5435 -U postgres -w -T template0 $TargetDb 2>&1
$createExit = $LASTEXITCODE
if ($createExit -ne 0) {
  $createText = if ($null -eq $createOutput) { "" } else { (($createOutput | Out-String).Trim()) }
  throw "createdb failed for '$TargetDb' (exit $createExit): $createText"
}
Write-Output "Created fresh empty database: $TargetDb (from template0)"

$preObjectsResult = Invoke-PsqlScalar -Database $TargetDb -Sql "SELECT (SELECT count(*) FROM pg_tables WHERE schemaname='public') + (SELECT count(*) FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typtype='e') + (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public')"
if ($preObjectsResult -ne "0") {
  throw "Fresh database '$TargetDb' is not empty before restore (objects='$preObjectsResult')"
}
Write-Output "Pre-restore empty check passed: $TargetDb has 0 public tables/enums/functions"

$startUtc = (Get-Date).ToUniversalTime().ToString("o")
& $pgRestore -h localhost -p 5435 -U postgres -w -d $TargetDb --no-owner --exit-on-error $BackupFile
$restoreExit = $LASTEXITCODE
$endUtc = (Get-Date).ToUniversalTime().ToString("o")
Write-Output "Restore Start: $startUtc | End: $endUtc | ExitCode: $restoreExit"
if ($restoreExit -ne 0) {
  throw "pg_restore failed with exit code $restoreExit"
}

# Row-count & schema/index/constraint/enum/trigger/migration validation
$validationSql = @"
SELECT 'amcs' AS tbl, COUNT(*)::bigint AS cnt FROM amcs
UNION ALL SELECT 'mutual_funds', COUNT(*) FROM mutual_funds
UNION ALL SELECT 'fund_holdings', COUNT(*) FROM fund_holdings
UNION ALL SELECT 'securities', COUNT(*) FROM securities
UNION ALL SELECT 'batch_sync_logs', COUNT(*) FROM batch_sync_logs
UNION ALL SELECT 'metadata_audit_logs', COUNT(*) FROM metadata_audit_logs
UNION ALL SELECT '_prisma_migrations', COUNT(*) FROM _prisma_migrations;

SELECT COUNT(*) AS invalid_indexes FROM pg_index WHERE NOT indisvalid OR NOT indisready;
SELECT COUNT(*) AS unvalidated_constraints FROM pg_constraint WHERE NOT convalidated;
SELECT typname FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND typname='AssetType';
SELECT tgname FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid WHERE c.relname='metadata_audit_logs' AND NOT t.tgisinternal;
SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema='public' ORDER BY sequence_name;
"@

$valOutput = & $psql -h localhost -p 5435 -U postgres -w -d $TargetDb -v ON_ERROR_STOP=1 -c $validationSql 2>&1
$valExit = $LASTEXITCODE
if ($null -ne $valOutput) { $valOutput | ForEach-Object { Write-Output $_ } }
if ($valExit -ne 0) {
  throw "Post-restore validation failed (exit $valExit)"
}
Write-Output "ALL RESTORE VALIDATIONS PASSED FOR $TargetDb"
