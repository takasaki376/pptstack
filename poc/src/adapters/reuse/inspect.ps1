param([string]$RequestFile,[string]$ResultFile)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);. (Join-Path $PSScriptRoot 'snapshot.ps1')
$jobs=[IO.File]::ReadAllText([IO.Path]::GetFullPath($RequestFile),$utf8)|ConvertFrom-Json
$app=$null;$d=$null;$owned=$false;$rows=@();$result=[ordered]@{success=$false;action='read-only native saved user edits';results=@()}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership unproved'};$owned=$true;$result.owned_pids=$pids
 foreach($job in $jobs){$d=$app.Presentations.Open($job.input,-1,0,0);$snapshot=ReuseSnapshot $d;if(Test-Path -LiteralPath $job.snapshot){throw 'Preserve snapshot'};[IO.File]::WriteAllText($job.snapshot,($snapshot|ConvertTo-Json -Depth 80),$utf8);$rows+=,[ordered]@{id=$job.id;input=$job.input;snapshot=$job.snapshot;read_only=$true;success=$true};$d.Close();ReuseRelease $d;$d=$null}
 $result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};$result.results=$rows;[IO.File]::WriteAllText([IO.Path]::GetFullPath($ResultFile),($result|ConvertTo-Json -Depth 80),$utf8)}
if(!$result.success){exit 5}
