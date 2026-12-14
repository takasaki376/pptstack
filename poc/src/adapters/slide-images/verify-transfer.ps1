param([string]$ReviewDir,[string]$OutFile)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$results=@()
try{
 Get-ChildItem $ReviewDir -Filter 'image-editable-*.pptx' | ForEach-Object {
  $pres=$app.Presentations.Open($_.FullName,0,0,-1)
  try{
   $snap=ReuseSnapshot $pres
   $results+=[ordered]@{file=$_.Name;path=$_.FullName;slide_count=$pres.Slides.Count;width=$snap.width;height=$snap.height;slides=$snap.slides}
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
[IO.File]::WriteAllText($OutFile,($results|ConvertTo-Json -Depth 12),$utf8)
Write-Output ("done files={0}" -f $results.Count)
