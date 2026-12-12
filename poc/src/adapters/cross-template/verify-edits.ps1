param([string]$CasesFile,[string]$RunId,[string]$CaseId)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$casesDoc=[IO.File]::ReadAllText([IO.Path]::GetFullPath($CasesFile),$utf8)|ConvertFrom-Json
$runRoot=[IO.Path]::GetFullPath("poc/runs/$RunId/PoC05")
$app=$null;$owned=$false;$results=@()
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function WriteJson($p,$v){if(Test-Path -LiteralPath $p){throw "Preserve existing $p"};[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 80),$utf8)}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true
 $selected=@($casesDoc.cases);if($CaseId){$selected=@($selected|Where-Object {$_.id -eq $CaseId});if($selected.Count -ne 1){throw "CaseId not found $CaseId"}}
 foreach($c in $selected){
  $id=$c.id;$dir=Join-Path $runRoot $id;$editable=Join-Path $dir 'editable.pptx';$snapPath=Join-Path $dir 'edited-snapshot.json';$resPath=Join-Path $dir 'edit-result.json'
  if(!(Test-Path -LiteralPath $editable)){throw "Missing editable $editable"}
  $d=$null
  try{
   $d=$app.Presentations.Open($editable,-1,0,0)
   $snap=ReuseSnapshot $d;WriteJson $snapPath $snap
   $d.Close();Release $d;$d=$null
   WriteJson $resPath ([ordered]@{success=$true;case_id=$id;reopened=$true;slides=$snap.slides.Count;edited_snapshot=$snapPath})
   $results+=,[ordered]@{id=$id;success=$true}
  }catch{
   if($null -ne $d){try{$d.Close()}catch{};Release $d}
   if(!(Test-Path -LiteralPath $resPath)){WriteJson $resPath ([ordered]@{success=$false;case_id=$id;error=$_.Exception.Message})}
   $results+=,[ordered]@{id=$id;success=$false;error=$_.Exception.Message}
  }
 }
}finally{
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};Release $app}
 $suffix=if($CaseId){'-'+$CaseId}else{''};[IO.File]::WriteAllText((Join-Path $runRoot "edit-run-result$suffix.json"),($results|ConvertTo-Json -Depth 40),$utf8)
}
Write-Output ("verified="+@($results|Where-Object{$_.success}).Count+" failed="+@($results|Where-Object{-not $_.success}).Count)
