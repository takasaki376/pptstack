param([string]$SpecFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$out=[IO.Path]::GetFullPath($OutputDirectory);[void][IO.Directory]::CreateDirectory($out)
$app=$null;$owned=$false;$r=[ordered]@{success=$false;sources=@()}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true
 foreach($id in @('A','B')){
  $file=[IO.Path]::GetFullPath($spec.sources.$id.path);$d=$app.Presentations.Open($file,-1,0,-1)
  $snap=ReuseSnapshot $d
  $snap.source_id=$id;$snap.path=$file;$snap.sha256=(Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLower()
  [IO.File]::WriteAllText((Join-Path $out ('source-'+$id+'.snapshot.json')),($snap|ConvertTo-Json -Depth 80),$utf8)
  $r.sources+=,[ordered]@{id=$id;slides=$snap.slides.Count;width=$snap.width;height=$snap.height;sha256=$snap.sha256}
  $d.Close();ReuseRelease $d
 }
 $r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app}}
[IO.File]::WriteAllText((Join-Path $out 'snapshot-result.json'),($r|ConvertTo-Json -Depth 20),$utf8)
if(!$r.success){exit 5}
