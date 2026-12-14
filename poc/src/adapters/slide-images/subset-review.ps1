param([string]$SpecJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText($SpecJson,$utf8)|ConvertFrom-Json
New-Item -ItemType Directory -Force -Path $spec.outDir | Out-Null
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$results=@()
try{
 foreach($d in $spec.decks){
  $dstPath=Join-Path $spec.outDir $d.out
  if(Test-Path $dstPath){throw "Preserve $dstPath"}
  Copy-Item $d.src $dstPath
  $pres=$app.Presentations.Open($dstPath,0,0,-1)
  try{
   $keep=@($d.keep | ForEach-Object {[int]$_})
   # delete non-kept slides, descending index
   for($i=$pres.Slides.Count;$i -ge 1;$i--){
    if($keep -notcontains $i){$pres.Slides.Item($i).Delete()}
   }
   $pres.Save()
   $snap=ReuseSnapshot $pres
   $results+=[ordered]@{file=$d.out;path=$dstPath;source=$d.src;kept_source_indices=$keep;slide_count=$pres.Slides.Count;width=$snap.width;height=$snap.height;slides=$snap.slides}
  }finally{try{$pres.Close()}catch{}}
 }
}finally{
 if($null -ne $app){
  try{while($app.Presentations.Count -gt 0){$app.Presentations.Item($app.Presentations.Count).Close()}}catch{}
  try{$app.Quit()}catch{}
  if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
 }
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 75){Start-Sleep -Milliseconds 200;$w++}
}
[IO.File]::WriteAllText((Join-Path $spec.outDir 'subset-snapshot.json'),($results|ConvertTo-Json -Depth 12),$utf8)
Write-Output ("done decks={0}" -f $results.Count)
