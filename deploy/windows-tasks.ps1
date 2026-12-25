# Windows Task Scheduler jobs for running the site on this PC (run once in PowerShell as the
# site's user). Review reminders daily at 08:00, backup daily at 02:30.
$project = Split-Path -Parent $PSScriptRoot
$npm = (Get-Command npm.cmd).Source
$reminders = New-ScheduledTaskAction -Execute $npm -Argument "run reviews:remind" -WorkingDirectory $project
$backup = New-ScheduledTaskAction -Execute $npm -Argument "run backup" -WorkingDirectory $project
Register-ScheduledTask -TaskName "Maqola - review reminders" -Action $reminders -Trigger (New-ScheduledTaskTrigger -Daily -At 08:00)
Register-ScheduledTask -TaskName "Maqola - backup" -Action $backup -Trigger (New-ScheduledTaskTrigger -Daily -At 02:30)
