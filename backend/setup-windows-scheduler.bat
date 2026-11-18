@echo off
REM Windows Task Scheduler Setup Wrapper for India Mutual Fund Tracker V2
setlocal
cd /d "%~dp0"

echo [RUN] Launching Windows Task Scheduler Configuration Assistant...
powershell -ExecutionPolicy Bypass -File "%~dp0scripts\setup-windows-scheduler.ps1" %*
endlocal
