param([string]$SpecFile,[string]$Target)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$file=[IO.Path]::GetFullPath($Target)
$app=$null;$owned=$false;$deck=$null
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true
 $deck=$app.Presentations.Open($file,0,0,-1)
 $kinds=@('TABLE','CHART','COMPARE')
 for($i=1;$i -le 3;$i++){
  $s=$deck.Slides.Item($i);$kind=$kinds[$i-1]
  for($j=1;$j -le $s.Shapes.Count;$j++){$q=$s.Shapes.Item($j);if($q.Name -eq 'CASE_TITLE'){$q.TextFrame.TextRange.Text=[string]$spec.content.titles.$kind;ReuseRelease $q;break};ReuseRelease $q}
  ReuseRelease $s
 }
 $deck.Save();$deck.Close();ReuseRelease $deck;$deck=$null
 [ordered]@{success=$true;path=$file;sha256=(Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLower()}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path (Split-Path $file) 'normalize-a-result.json') -Encoding UTF8
}catch{$r=[ordered]@{success=$false;error=$_.Exception.Message};[IO.File]::WriteAllText((Join-Path (Split-Path $file) 'normalize-a-result.json'),($r|ConvertTo-Json),$utf8);exit 5}
finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{};ReuseRelease $deck};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app}}
