param([string]$PlanFile,[string]$InputDirectory,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$plan=[IO.File]::ReadAllText([IO.Path]::GetFullPath($PlanFile),$utf8)|ConvertFrom-Json;$app=$null;$d=$null;$owned=$false;$result=[ordered]@{success=$false;decks=@()}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint running; do not attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$owned=(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -eq 1);if(!$owned){throw 'Ownership unproved'}
 foreach($b in $plan.batches){$file=[IO.Path]::GetFullPath((Join-Path (Join-Path $InputDirectory $b.id) 'output.pptx'));$dir=[IO.Path]::GetFullPath((Join-Path $OutputDirectory $b.id));[void][IO.Directory]::CreateDirectory($dir);$out=Join-Path $dir 'snapshot.json';if(Test-Path -LiteralPath $out){throw 'Preserve evidence'};$d=$app.Presentations.Open($file,-1,0,0);[IO.File]::WriteAllText($out,((ReuseSnapshot $d)|ConvertTo-Json -Depth 90),$utf8)
  if($b.cases -contains 'X01'){$index=[array]::IndexOf(@($b.cases),'X01')+1;$d.Slides.Item($index).Export((Join-Path $dir 'X01.png'),'PNG',1920,1080)}
  $result.decks+=,[ordered]@{id=$b.id;slides=$d.Slides.Count;reopened=$true};$d.Close();ReuseRelease $d;$d=$null
 };$result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $d){try{$d.Close()}catch{};ReuseRelease $d};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'result.json'),($result|ConvertTo-Json -Depth 20),$utf8)}
if(!$result.success){exit 5}
