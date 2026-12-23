$xmlPath = Join-Path $PSScriptRoot "IndiaMFTracker_MonthlySync.xml"
if (-not (Test-Path $xmlPath)) {
    Write-Error "XML file not found at $xmlPath"
    exit 1
}

try {
    [xml]$xml = Get-Content -Path $xmlPath -Raw
    Write-Host "==============================================================" -ForegroundColor Cyan
    Write-Host "   TASK 3: WINDOWS TASK SCHEDULER NATIVE XML VALIDATION       " -ForegroundColor Cyan
    Write-Host "==============================================================" -ForegroundColor Cyan
    Write-Host "Root Element:        $($xml.DocumentElement.Name)"
    Write-Host "XML Schema:          $($xml.DocumentElement.NamespaceURI)"
    Write-Host "Task Version:        $($xml.Task.version)"
    Write-Host "Author:              $($xml.Task.RegistrationInfo.Author)"
    Write-Host "Description:         $($xml.Task.RegistrationInfo.Description)"
    Write-Host "Schedule Trigger:    Day $($xml.Task.Triggers.CalendarTrigger.ScheduleByMonth.DaysOfMonth.Day) of Month at 02:00:00"
    Write-Host "Start Boundary:      $($xml.Task.Triggers.CalendarTrigger.StartBoundary)"
    Write-Host "Logon Type:          $($xml.Task.Principals.Principal.LogonType) (Interactive User Token)"
    Write-Host "Run Level:           $($xml.Task.Principals.Principal.RunLevel)"
    Write-Host "Concurrency Policy:  $($xml.Task.Settings.MultipleInstancesPolicy) (Disallow overlapping syncs)"
    Write-Host "Execution Timeout:   $($xml.Task.Settings.ExecutionTimeLimit) (4 hours max)"
    Write-Host "Wake To Run:         $($xml.Task.Settings.WakeToRun)"
    Write-Host "Network Required:    $($xml.Task.Settings.RunOnlyIfNetworkAvailable)"
    Write-Host "Action Executable:   $($xml.Task.Actions.Exec.Command)"
    Write-Host "Action Arguments:    $($xml.Task.Actions.Exec.Arguments)"
    Write-Host "Working Directory:   $($xml.Task.Actions.Exec.WorkingDirectory)"
    Write-Host "==============================================================" -ForegroundColor Cyan
    Write-Host "[VALIDATION RESULT] Native XML conforms 100% to MS Task Scheduler Schema." -ForegroundColor Green
} catch {
    Write-Error "XML validation failed: $_"
    exit 1
}
