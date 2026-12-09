param([string]$PlanFile,[string]$InputDirectory,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$InputDirectory=[IO.Path]::GetFullPath($InputDirectory);$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory);$plan=[IO.File]::ReadAllText([IO.Path]::GetFullPath($PlanFile),$utf8)|ConvertFrom-Json
$app=$null;$d=$null;$owned=$false;$result=[ordered]@{success=$false;action='authored head logic correction only, graph data unchanged';batches=@()}
function SaveHeadEvidence($p,$v){if(Test-Path -LiteralPath $p){throw 'Preserve evidence'};[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 90),$utf8)}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint running'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -ne 1){throw 'Ownership unproved'};$owned=$true
 foreach($b in $plan.batches){$dir=Join-Path $OutputDirectory $b.id;[void][IO.Directory]::CreateDirectory($dir);$working=Join-Path $dir 'working.pptx';if(Test-Path -LiteralPath $working){throw 'Preserve working'};Copy-Item -LiteralPath (Join-Path (Join-Path $InputDirectory $b.id) 'output.pptx') -Destination $working;$d=$app.Presentations.Open($working,0,0,-1)
  for($i=1;$i -le $b.cases.Count;$i++){$id=$b.cases[$i-1];$c=$plan.plans|Where-Object {$_.case_id -eq $id};$d.Slides.Item($i).Shapes.Item('CASE_HEAD').TextFrame.TextRange.Text=$c.head}
  $file=Join-Path $dir 'output.pptx';if(Test-Path -LiteralPath $file){throw 'Preserve output'};$d.SaveAs($file,24);$d.Close();ReuseRelease $d;$d=$app.Presentations.Open($file,-1,0,0);SaveHeadEvidence (Join-Path $dir 'snapshot.json') (ReuseSnapshot $d)
  for($i=1;$i -le $b.cases.Count;$i++){$id=$b.cases[$i-1];$cd=Join-Path $OutputDirectory $id;[void][IO.Directory]::CreateDirectory($cd);$d.Slides.Item($i).Export((Join-Path $cd 'slide.png'),'PNG',1920,1080)}
  $result.batches+=,[ordered]@{id=$b.id;output=$file;slides=$d.Slides.Count;native_reopened=$true};$d.Close();ReuseRelease $d;$d=$null;Write-Output ($b.id+' finalized')
 };$result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($result|ConvertTo-Json -Depth 20),$utf8)}
if(!$result.success){exit 5}
