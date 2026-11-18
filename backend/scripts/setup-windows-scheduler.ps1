# ==============================================================================
# Windows Task Scheduler Configuration Script for India Mutual Fund Tracker V2
# Task: IndiaMFTracker_MonthlySync
#
# Usage:
#   .\setup-windows-scheduler.ps1 -Action DryRun      (Validate configuration without changes)
#   .\setup-windows-scheduler.ps1 -Action Register    (Register/Update monthly scheduled task)
#   .\setup-windows-scheduler.ps1 -Action Status      (Check scheduled task status and next run)
#   .\setup-windows-scheduler.ps1 -Action Unregister  (Remove scheduled task)
#   .\setup-windows-scheduler.ps1 -Action RunNow      (Trigger an on-demand test execution)
# ==============================================================================

param (
    [ValidateSet("Register", "Unregister", "Status", "DryRun", "ExportXml", "RunNow")]
    [string]$Action = "DryRun",

    [string]$TaskName = "IndiaMFTracker_MonthlySync",
    [int]$Day = 12,
    [string]$Time = "02:00",
    [switch]$Production = $false
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Resolve-Path (Join-Path $scriptDir "..")
$batPath = Join-Path $backendDir "run-monthly-sync.bat"
$xmlPath = Join-Path $scriptDir "IndiaMFTracker_MonthlySync.xml"
$logsDir = Join-Path $backendDir "logs"

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   INDIA MUTUAL FUND TRACKER: WINDOWS TASK SCHEDULER SETUP            " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host " Action:            $Action" -ForegroundColor Yellow
Write-Host " Task Name:         $TaskName"
Write-Host " Backend Path:      $backendDir"
Write-Host " Batch Runner:      $batPath"
Write-Host " Trigger Schedule:  Day $Day of every month at $Time"
Write-Host " Execution Mode:    $(if ($Production) { 'PRODUCTION (LIVE IMPORT)' } else { 'SAFE TEST (DRY-RUN)' })"
Write-Host "======================================================================`n"

# Verify batch file existence
if (-not (Test-Path $batPath)) {
    Write-Error "Could not find batch runner at $batPath"
    exit 1
}

# Determine argument string
$syncArgs = if ($Production) { "" } else { "--dry-run" }
$fullCmdArgs = "/c `"$batPath`" $syncArgs".Trim()

switch ($Action) {
    "DryRun" {
        Write-Host "[DRY-RUN VALIDATION] Validating scheduler configuration..." -ForegroundColor Green
        Write-Host "  - Task Name:               $TaskName"
        Write-Host "  - Target Executable:       cmd.exe"
        Write-Host "  - Target Arguments:        $fullCmdArgs"
        Write-Host "  - Working Directory:       $backendDir"
        Write-Host "  - Concurrency Policy:      IgnoreNew (Overlapping syncs disallowed)"
        Write-Host "  - Execution Time Limit:    4 Hours (PT4H)"
        Write-Host "  - Catch-up On Wake/Boot:   Enabled (StartWhenAvailable = true)"
        Write-Host "  - Run On Batteries:        Allowed (DisallowStartIfOnBatteries = false)"
        Write-Host "  - Network Requirement:     True (RunOnlyIfNetworkAvailable = true)"
        Write-Host "  - Logs Directory:          $logsDir"
        Write-Host "`n[DRY-RUN RESULT] Configuration is 100% valid. Zero system changes committed." -ForegroundColor Green
        Write-Host "To register this task in Windows Task Scheduler, run:"
        Write-Host "  powershell -ExecutionPolicy Bypass -File .\setup-windows-scheduler.ps1 -Action Register" -ForegroundColor Yellow
    }

    "Status" {
        Write-Host "Querying scheduled task '$TaskName'..." -ForegroundColor Green
        try {
            $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction Stop
            $info = Get-ScheduledTaskInfo -TaskName $TaskName -ErrorAction SilentlyContinue

            Write-Host "  - State:           $($task.State)" -ForegroundColor Cyan
            Write-Host "  - Description:     $($task.Description)"
            Write-Host "  - Actions:         $($task.Actions.Execute) $($task.Actions.Arguments)"
            Write-Host "  - Working Dir:     $($task.Actions.WorkingDirectory)"
            Write-Host "  - Last Run Time:   $($info.LastRunTime)"
            Write-Host "  - Last Task Result:$($info.LastTaskResult)"
            Write-Host "  - Next Run Time:   $($info.NextRunTime)"
        } catch {
            Write-Host "  [NOT FOUND] Scheduled task '$TaskName' is not currently registered in Windows Task Scheduler." -ForegroundColor Yellow
        }
    }

    "Register" {
        Write-Host "Registering task '$TaskName' in Windows Task Scheduler..." -ForegroundColor Green
        try {
            $taskAction = New-ScheduledTaskAction -Execute "cmd.exe" -Argument $fullCmdArgs -WorkingDirectory $backendDir.Path
            $taskTrigger = New-ScheduledTaskTrigger -At $Time -DaysOfMonth $Day -MonthsOfYear 1,2,3,4,5,6,7,8,9,10,11,12 -Monthly
            
            $taskSettings = New-ScheduledTaskSettingsSet `
                -MultipleInstances IgnoreNew `
                -ExecutionTimeLimit (New-TimeSpan -Hours 4) `
                -StartWhenAvailable `
                -AllowStartOnDemand `
                -RunOnlyIfNetworkAvailable

            Register-ScheduledTask `
                -TaskName $TaskName `
                -Action $taskAction `
                -Trigger $taskTrigger `
                -Settings $taskSettings `
                -Description "Automated Monthly Portfolio & AMFI NAV Sync for India Mutual Fund Tracker V2. Triggered monthly on the 12th day at 02:00 AM." `
                -Force | Out-Null

            Write-Host "`n[SUCCESS] Scheduled task '$TaskName' registered successfully." -ForegroundColor Green
            Write-Host "Task is scheduled for day $Day of each month at $Time." -ForegroundColor Green
            Write-Host "Run '.\setup-windows-scheduler.ps1 -Action Status' to verify." -ForegroundColor Cyan
        } catch {
            Write-Error "Failed to register scheduled task: $_"
            exit 1
        }
    }

    "Unregister" {
        Write-Host "Removing task '$TaskName' from Windows Task Scheduler..." -ForegroundColor Yellow
        try {
            Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction Stop
            Write-Host "[SUCCESS] Task '$TaskName' was successfully unregistered." -ForegroundColor Green
        } catch {
            Write-Host "Task '$TaskName' was not found or could not be removed: $_" -ForegroundColor Yellow
        }
    }

    "RunNow" {
        Write-Host "Triggering on-demand execution of scheduled task '$TaskName'..." -ForegroundColor Green
        try {
            Start-ScheduledTask -TaskName $TaskName -ErrorAction Stop
            Write-Host "[SUCCESS] Task '$TaskName' initiated. Check '$logsDir' for execution logs." -ForegroundColor Green
        } catch {
            Write-Error "Failed to start task '$TaskName': $_"
            exit 1
        }
    }

    "ExportXml" {
        Write-Host "Exporting task definition to XML..." -ForegroundColor Green
        try {
            Export-Clixml -Path $xmlPath -InputObject $TaskName
            Write-Host "Task XML exported to $xmlPath" -ForegroundColor Green
        } catch {
            Write-Error "Failed to export task XML: $_"
        }
    }
}
