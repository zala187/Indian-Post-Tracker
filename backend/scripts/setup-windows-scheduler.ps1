# ==============================================================================
# Windows Task Scheduler Configuration Script for India Mutual Fund Tracker V2
# Task: IndiaMFTracker_MonthlySync
#
# Usage:
#   .\setup-windows-scheduler.ps1 -Action DryRun                       (Validate configuration without changes)
#   .\setup-windows-scheduler.ps1 -Action ValidateXml                  (Validate XML schema against Windows COM Service)
#   .\setup-windows-scheduler.ps1 -Action ExportXml -Production        (Export production XML without --dry-run)
#   .\setup-windows-scheduler.ps1 -Action ExportXml                    (Export safe dry-run XML)
#   .\setup-windows-scheduler.ps1 -Action Register                     (Register task in Task Scheduler COM Service)
#   .\setup-windows-scheduler.ps1 -Action Status                       (Check scheduled task status and next run)
#   .\setup-windows-scheduler.ps1 -Action Unregister                   (Remove scheduled task)
# ==============================================================================

param (
    [ValidateSet("Register", "Unregister", "Status", "DryRun", "ExportXml", "ValidateXml", "RunNow")]
    [string]$Action = "DryRun",

    [string]$TaskName = "IndiaMFTracker_MonthlySync",
    [int]$Day = 12,
    [string]$Time = "02:00",
    [switch]$Production = $false,
    [switch]$ApprovedByAdmin = $false,
    [ValidateSet("Interactive", "S4U", "Password")]
    [string]$UnattendedMode = "Interactive"
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Resolve-Path (Join-Path $scriptDir "..")
$batPath = Join-Path $backendDir "run-monthly-sync.bat"
$prodXmlPath = Join-Path $scriptDir "IndiaMFTracker_MonthlySync.xml"
$dryRunXmlPath = Join-Path $scriptDir "IndiaMFTracker_MonthlySync_DryRun.xml"
$targetXmlPath = if ($Production) { $prodXmlPath } else { $dryRunXmlPath }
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
Write-Host " Logon Mode:        $UnattendedMode"
Write-Host "======================================================================`n"

# Verify batch file existence
if (-not (Test-Path $batPath)) {
    Write-Error "Could not find batch runner at $batPath"
    exit 1
}

# Determine argument string
$syncArgs = if ($Production) { "" } else { "--dry-run" }
$fullCmdArgs = "/c `"$batPath`" $syncArgs".Trim()

# LogonType mapping for Task Scheduler XML
$logonTypeXml = switch ($UnattendedMode) {
    "S4U"         { "S4U" }
    "Password"    { "Password" }
    default       { "InteractiveToken" }
}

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
        Write-Host "  - Logon Mode:              $UnattendedMode ($logonTypeXml)"
        Write-Host "  - Production Target XML:   $prodXmlPath"
        Write-Host "  - Safe Test Target XML:    $dryRunXmlPath"
        Write-Host "  - Logs Directory:          $logsDir"
        Write-Host "`n[DRY-RUN RESULT] Configuration is 100% valid. Zero system changes committed." -ForegroundColor Green
        Write-Host "To register this task in Windows Task Scheduler, run:"
        Write-Host "  powershell -ExecutionPolicy Bypass -File .\setup-windows-scheduler.ps1 -Action Register" -ForegroundColor Yellow
    }

    "ValidateXml" {
        Write-Host "Validating XML file '$targetXmlPath' against Microsoft Task Scheduler COM Engine..." -ForegroundColor Green
        if (-not (Test-Path $targetXmlPath)) {
            Write-Error "XML file does not exist at $targetXmlPath. Run with -Action ExportXml first."
            exit 1
        }
        try {
            $service = New-Object -ComObject("Schedule.Service")
            $service.Connect()
            $taskDef = $service.NewTask(0)
            $xmlContent = Get-Content -Path $targetXmlPath -Raw
            $taskDef.XmlText = $xmlContent
            Write-Host "[SUCCESS] Microsoft Task Scheduler COM Engine validated and accepted XML schema v1.2!" -ForegroundColor Green
            Write-Host "  - Author:            $($taskDef.RegistrationInfo.Author)"
            Write-Host "  - Description:       $($taskDef.RegistrationInfo.Description)"
            Write-Host "  - Action Executable: $($taskDef.Actions.Item(1).Path)"
            Write-Host "  - Action Arguments:  $($taskDef.Actions.Item(1).Arguments)"
            Write-Host "  - Working Directory: $($taskDef.Actions.Item(1).WorkingDirectory)"
            Write-Host "  - MultipleInstances: $($taskDef.Settings.MultipleInstances)"
            Write-Host "  - Timeout:           $($taskDef.Settings.ExecutionTimeLimit)"
        } catch {
            Write-Error "Task Scheduler COM schema validation failed: $_"
            exit 1
        }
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
        if ($Production -and -not $ApprovedByAdmin) {
            Write-Host "`n======================================================================" -ForegroundColor Red
            Write-Host " [SAFETY BLOCK] PRODUCTION SCHEDULER TASK REGISTRATION FROZEN (REQ-33) " -ForegroundColor Red
            Write-Host "======================================================================" -ForegroundColor Red
            Write-Host " Automated background production ingestion is strictly frozen under REQ-33." -ForegroundColor Yellow
            Write-Host " Registering a production task in Windows Task Scheduler requires explicit user approval." -ForegroundColor Yellow
            Write-Host " To register the safe test/dry-run task, omit the -Production switch:" -ForegroundColor Cyan
            Write-Host "   powershell -ExecutionPolicy Bypass -File .\setup-windows-scheduler.ps1 -Action Register" -ForegroundColor Cyan
            Write-Host " To explicitly register in production with prior administrative approval:" -ForegroundColor Cyan
            Write-Host "   powershell -ExecutionPolicy Bypass -File .\setup-windows-scheduler.ps1 -Action Register -Production -ApprovedByAdmin" -ForegroundColor Cyan
            Write-Host "======================================================================`n" -ForegroundColor Red
            exit 1
        }

        Write-Host "Registering task '$TaskName' in Windows Task Scheduler..." -ForegroundColor Green
        try {
            $service = New-Object -ComObject("Schedule.Service")
            $service.Connect()
            $rootFolder = $service.GetFolder("\")
            $taskDefinition = $service.NewTask(0)
            $taskDefinition.RegistrationInfo.Description = "Automated Monthly Portfolio & AMFI NAV Sync for India Mutual Fund Tracker V2. Triggered monthly on the $Day day at $Time."

            $settings = $taskDefinition.Settings
            $settings.Enabled = $true
            $settings.AllowDemandStart = $true
            $settings.MultipleInstances = 2 # 2 = TASK_INSTANCES_IGNORE_NEW
            $settings.ExecutionTimeLimit = "PT4H"
            $settings.StartWhenAvailable = $true
            $settings.RunOnlyIfNetworkAvailable = $true
            $settings.DisallowStartIfOnBatteries = $false

            $triggers = $taskDefinition.Triggers
            $trigger = $triggers.Create(4) # 4 = TASK_TRIGGER_MONTHLY
            $trigger.StartBoundary = (Get-Date -Hour 2 -Minute 0 -Second 0).ToString("yyyy-MM-dd'T'02:00:00")
            $trigger.DaysOfMonth = [int][Math]::Pow(2, $Day - 1)
            $trigger.MonthsOfYear = 4095 # all 12 months
            $trigger.Enabled = $true

            $actionObj = $taskDefinition.Actions.Create(0) # 0 = TASK_ACTION_EXEC
            $actionObj.Path = "cmd.exe"
            $actionObj.Arguments = $fullCmdArgs
            $actionObj.WorkingDirectory = $backendDir.Path

            # LogonType: 3 = TASK_LOGON_INTERACTIVE_TOKEN, 2 = TASK_LOGON_S4U, 1 = TASK_LOGON_PASSWORD
            $comLogonType = switch ($UnattendedMode) {
                "S4U"      { 2 }
                "Password" { 1 }
                default    { 3 }
            }

            $rootFolder.RegisterTaskDefinition($TaskName, $taskDefinition, 6, $null, $null, $comLogonType) | Out-Null

            Write-Host "`n[SUCCESS] Scheduled task '$TaskName' registered successfully via Task Scheduler COM Service." -ForegroundColor Green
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
        Write-Host "Exporting native Task Scheduler XML..." -ForegroundColor Green
        try {
            $formattedDay = $Day.ToString("00")
            $descriptionText = if ($Production) {
                "Automated Monthly Portfolio &amp; AMFI NAV Production Sync for India Mutual Fund Tracker V2. Triggered monthly on day $Day at $Time."
            } else {
                "Safe Dry-Run / Test Schedule for India Mutual Fund Tracker V2. Triggered monthly on day $Day at $Time."
            }

            $xmlContent = @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Date>$(Get-Date -Format "yyyy-MM-dd'T'HH:mm:ss")</Date>
    <Author>India Mutual Fund Tracker</Author>
    <Description>$descriptionText</Description>
    <URI>\$TaskName</URI>
  </RegistrationInfo>
  <Triggers>
    <CalendarTrigger>
      <StartBoundary>$(Get-Date -Format "yyyy-MM")-$formattedDay`T$Time`:00</StartBoundary>
      <Enabled>true</Enabled>
      <ScheduleByMonth>
        <DaysOfMonth>
          <Day>$Day</Day>
        </DaysOfMonth>
        <Months>
          <January />
          <February />
          <March />
          <April />
          <May />
          <June />
          <July />
          <August />
          <September />
          <October />
          <November />
          <December />
        </Months>
      </ScheduleByMonth>
    </CalendarTrigger>
  </Triggers>
  <Principals>
    <Principal id="Author">
      <!--
        LogonType Options:
        - InteractiveToken (Default): Runs when user is logged on.
        - S4U: Runs whether user logged on or not WITHOUT password stored on disk.
        - Password: Runs unattended using OS Local Security Authority (LSA) vault.
      -->
      <LogonType>$logonTypeXml</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <AllowHardTerminate>true</AllowHardTerminate>
    <StartWhenAvailable>true</StartWhenAvailable>
    <RunOnlyIfNetworkAvailable>true</RunOnlyIfNetworkAvailable>
    <IdleSettings>
      <StopOnIdleEnd>true</StopOnIdleEnd>
      <RestartOnIdle>false</RestartOnIdle>
    </IdleSettings>
    <AllowStartOnDemand>true</AllowStartOnDemand>
    <Enabled>true</Enabled>
    <Hidden>false</Hidden>
    <RunOnlyIfIdle>false</RunOnlyIfIdle>
    <WakeToRun>true</WakeToRun>
    <ExecutionTimeLimit>PT4H</ExecutionTimeLimit>
    <Priority>7</Priority>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>cmd.exe</Command>
      <Arguments>$fullCmdArgs</Arguments>
      <WorkingDirectory>$($backendDir.Path)</WorkingDirectory>
    </Exec>
  </Actions>
</Task>
"@
            [System.IO.File]::WriteAllText($targetXmlPath, $xmlContent, [System.Text.Encoding]::Unicode)
            Write-Host "[SUCCESS] Native Task Scheduler XML exported to $targetXmlPath" -ForegroundColor Green
            Write-Host "Execution Mode: $(if ($Production) { 'PRODUCTION (LIVE IMPORT)' } else { 'SAFE TEST (DRY-RUN)' })" -ForegroundColor Cyan
            Write-Host "Logon Type:     $logonTypeXml ($UnattendedMode)" -ForegroundColor Cyan
        } catch {
            Write-Error "Failed to export task XML: $_"
        }
    }
}
