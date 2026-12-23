[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$ApprovalFile,
  [Parameter(Mandatory = $true)]
  [string]$MigrationSqlPath,
  [string]$TargetDatabase = "mf_tracker",
  [switch]$ApplyProdMigration = $false,
  [switch]$ConfirmProdMigration = $false,
  [switch]$PreflightOnly = $false
)

$ErrorActionPreference = "Stop"

$ExpectedDb        = "mf_tracker"
$ExpectedHost      = "localhost"
$ExpectedPort      = 5435
$ExpectedRole      = "postgres"
$ExpectedMigration = "20261206120000_reconcile_audit_fk_status_not_null_and_grants"
$ExpectedSha       = "5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e"
$ApprovalDir       = "D:\MFTracker_Approvals"
$VerifierScript    = Join-Path $PSScriptRoot "verify_dba_approval.mjs"

# Protected database guard (never allow targeting retained restore DB or isolated DB by mistake)
$BlockedTargets = @("mf_tracker_restore_test_20261203", "mf_tracker_task4_isolated")
if ($BlockedTargets -contains $TargetDatabase) {
  throw "BLOCKED: Target database '$TargetDatabase' is protected and cannot be migrated by this production script."
}
if ($TargetDatabase -ne $ExpectedDb) {
  throw "BLOCKED: Unexpected target database '$TargetDatabase'. Expected '$ExpectedDb'."
}

if (-not $ApplyProdMigration) {
  throw "BLOCKED: Production migration requires -ApplyProdMigration."
}
if (-not $ConfirmProdMigration) {
  throw "BLOCKED: Production migration requires explicit -ConfirmProdMigration alongside signed DBA approval."
}

if (-not (Test-Path -LiteralPath $VerifierScript -PathType Leaf)) {
  throw "BLOCKED: Missing verifier script $VerifierScript"
}
if (-not (Test-Path -LiteralPath $ApprovalDir -PathType Container)) {
  throw "BLOCKED: Missing approval directory $ApprovalDir"
}
if (-not (Test-Path -LiteralPath $ApprovalFile -PathType Leaf)) {
  throw "BLOCKED: Missing approval JSON $ApprovalFile"
}
if (-not (Test-Path -LiteralPath $MigrationSqlPath -PathType Leaf)) {
  throw "BLOCKED: Missing migration file $MigrationSqlPath"
}
if ([string]::IsNullOrWhiteSpace($env:DBA_APPROVAL_HMAC_KEY)) {
  throw "BLOCKED: DBA_APPROVAL_HMAC_KEY is not set."
}

$actualSha = (Get-FileHash -Algorithm SHA256 -LiteralPath $MigrationSqlPath).Hash.ToLowerInvariant()
if ($actualSha -ne $ExpectedSha) {
  throw "BLOCKED: Migration SHA-256 mismatch ($actualSha)."
}

node $VerifierScript `
  --file $ApprovalFile `
  --expected-migration $ExpectedMigration `
  --expected-sha256 $ExpectedSha `
  --expected-db $ExpectedDb
if ($LASTEXITCODE -ne 0) {
  throw "BLOCKED: Approval verification failed."
}

if ($env:PGPORT -and $env:PGPORT -ne "$ExpectedPort") {
  throw "BLOCKED: PGPORT ($($env:PGPORT)) conflicts with expected port $ExpectedPort."
}

# Resolve psql binary (PostgreSQL 18 on localhost:5435 may not be on PATH)
$psqlCmd = Get-Command psql -ErrorAction SilentlyContinue
if ($psqlCmd) {
  $PsqlBin = $psqlCmd.Source
} elseif (Test-Path -LiteralPath "C:\Program Files\PostgreSQL\18\bin\psql.exe" -PathType Leaf) {
  $PsqlBin = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
} else {
  throw "BLOCKED: psql binary not found on PATH or at C:\Program Files\PostgreSQL\18\bin\psql.exe."
}

$env:PGHOST     = $ExpectedHost
$env:PGPORT     = "$ExpectedPort"
$env:PGDATABASE = $ExpectedDb
$env:PGUSER     = $ExpectedRole

$logPath = Join-Path $ApprovalDir ("task4_exec_" + (Get-Date -Format "yyyyMMdd_HHmmss") + ".log")
Start-Transcript -Path $logPath | Out-Null
try {
  # Read-only preflight check (never logs credentials)
  Write-Host "Running read-only preflight against $ExpectedHost`:$ExpectedPort/$ExpectedDb as $ExpectedRole..."
  & $PsqlBin -v ON_ERROR_STOP=1 -h $ExpectedHost -p $ExpectedPort -U $ExpectedRole -d $ExpectedDb -c "SELECT current_database(), current_user, inet_server_port();"
  if ($LASTEXITCODE -ne 0) {
    throw "BLOCKED: Preflight connection failed with exit code $LASTEXITCODE."
  }

  if ($PreflightOnly) {
    Write-Host "PREFLIGHT_OK: Stopping without executing migration (-PreflightOnly)."
    return
  }

  & $PsqlBin -v ON_ERROR_STOP=1 -h $ExpectedHost -p $ExpectedPort -U $ExpectedRole -d $ExpectedDb -f $MigrationSqlPath
  if ($LASTEXITCODE -ne 0) {
    throw "Migration failed with exit code $LASTEXITCODE."
  }
  Write-Host "MIGRATION_COMPLETE: Exit code 0."
}
finally {
  Stop-Transcript | Out-Null
}
