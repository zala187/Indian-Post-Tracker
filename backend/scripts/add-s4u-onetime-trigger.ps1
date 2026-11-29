# REQ-43 Safe One-Time S4U Trigger Helper (Run in Elevated Administrator PowerShell)
# Preserves existing Monthly Trigger, S4U logon type, Limited privilege, and --dry-run action.

param(
    [string]$TaskName = "IndiaMFTracker_MonthlySync_S4U_DryRun",
    [int]$DelayMinutes = 3
)

$ErrorActionPreference = "Stop"

$task = Get-ScheduledTask -TaskName $TaskName
Write-Host "Current Task: $($task.TaskName) | State: $($task.State)"
Write-Host "Principal: UserId=$($task.Principal.UserId) | LogonType=$($task.Principal.LogonType) | RunLevel=$($task.Principal.RunLevel)"
Write-Host "Action: $($task.Actions.Execute) $($task.Actions.Arguments)"
Write-Host "Existing Triggers Count: $($task.Triggers.Count)"

# Safety assertions
if ($task.Principal.LogonType -ne "S4U") { throw "Aborting: LogonType is not S4U" }
if ($task.Principal.RunLevel -ne "Limited") { throw "Aborting: RunLevel is not Limited" }
if ($task.Actions.Arguments -notmatch "--dry-run") { throw "Aborting: Action does not include --dry-run" }

$runAt = (Get-Date).AddMinutes($DelayMinutes)
$oneTimeTrigger = New-ScheduledTaskTrigger -Once -At $runAt

# Preserve all existing triggers and append the temporary one-time trigger
$updatedTriggers = @($task.Triggers) + @($oneTimeTrigger)
Set-ScheduledTask -TaskName $TaskName -Trigger $updatedTriggers | Out-Null

$verify = Get-ScheduledTask -TaskName $TaskName
Write-Host "`n[SUCCESS] Added temporary one-time trigger for $runAt without removing monthly trigger."
Write-Host "Total Triggers Now: $($verify.Triggers.Count)"
Write-Host "Next Step: Sign out of Windows NOW, wait $($DelayMinutes + 1) minutes, sign back in, and check:"
Write-Host "  1) Get-ScheduledTaskInfo -TaskName '$TaskName' | Select LastRunTime, LastTaskResult, NextRunTime"
Write-Host "  2) Latest file in backend\logs\monthly-sync-*.log"
