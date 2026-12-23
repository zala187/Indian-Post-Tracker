@echo off
REM ============================================================================
REM India Mutual Fund Portfolio Tracker - Monthly Sync Orchestrator
REM
REM Usage:
REM   run-monthly-sync.bat                 (Runs default test cohort in safe mode)
REM   run-monthly-sync.bat --dry-run       (Safe dry-run simulation, 0 DB writes)
REM   run-monthly-sync.bat --limit=5       (Limits batch to 5 schemes)
REM   run-monthly-sync.bat --all         (Syncs EVERY scheme that has a configured source)
REM   run-monthly-sync.bat --all --dry-run (Validates the full run with 0 DB writes - do this first)
REM   run-monthly-sync.bat --month=2026-10-31 (Targets October 2026 filings)
REM   run-monthly-sync.bat --retry         (Retries only verified eligible candidates)
REM   run-monthly-sync.bat --scheme=122639 (Syncs specific AMFI scheme code)
REM ============================================================================

setlocal
cd /d "%~dp0"

if not exist "%~dp0logs" (
    mkdir "%~dp0logs"
)

echo ======================================================================
echo   Launching India Mutual Fund Monthly Portfolio Sync Orchestrator
echo   Timestamp: %DATE% %TIME%
echo   Working Directory: %~dp0
echo   Arguments: %*
echo ======================================================================
echo(

node scripts/monthly-sync.js %*
set SYNC_EXIT_CODE=%ERRORLEVEL%

echo(
if %SYNC_EXIT_CODE% EQU 0 (
    echo [SUCCESS] Monthly sync execution finished successfully ^(Exit Code: 0^).
)
if %SYNC_EXIT_CODE% EQU 2 (
    echo [BLOCKED] Overlapping execution prevented by active lockfile ^(Exit Code: 2^).
)
if %SYNC_EXIT_CODE% NEQ 0 if %SYNC_EXIT_CODE% NEQ 2 (
    echo [ERROR] Monthly sync orchestrator exited with code %SYNC_EXIT_CODE%.
)

endlocal & exit /b %SYNC_EXIT_CODE%
