param([string]$SpecJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText($SpecJson,$utf8)|ConvertFrom-Json
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$results=@()
try{
 foreach($g in $spec.groups){
  $srcFile=Join-Path $spec.reviewDir ($g.file -replace 'image-editable','source')
  $dstPath=Join-Path $spec.reviewDir $g.file
  if(Test-Path $dstPath){throw "Preserve $dstPath"}
  Copy-Item $srcFile $dstPath
  $pres=$app.Presentations.Open($dstPath,0,0,-1)
  try{
   $W=[double]$g.size_pt[0];$H=[double]$g.size_pt[1]
   foreach($it in $g.items){
    $slide=$pres.Slides.Item($it.page)
    # remove all existing shapes
    for($i=$slide.Shapes.Count;$i -ge 1;$i--){$slide.Shapes.Item($i).Delete()}
    # image pixel dims for aspect
    Add-Type -AssemblyName System.Drawing
    $img=[Drawing.Image]::FromFile($it.png)
    $iw=$img.Width;$ih=$img.Height;$img.Dispose()
    $availW=$W-40;$availH=$H-40
    $scale=[Math]::Min($availW/$iw,$availH/$ih)
    $pw=$iw*$scale;$ph=$ih*$scale
    $left=20+($availW-$pw)/2;$top=20+($availH-$ph)/2
    $pic=$slide.Shapes.AddPicture($it.png,0,-1,$left,$top,$pw,$ph)
    $pic.Name=$it.picture_name
    ReuseRelease $pic
    Start-Sleep -Milliseconds 100
   }
   $pres.Save()
   $snap=ReuseSnapshot $pres
   $results+=[ordered]@{file=$g.file;path=$dstPath;slide_count=$pres.Slides.Count;width=$snap.width;height=$snap.height;slides=$snap.slides}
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
[IO.File]::WriteAllText((Join-Path $spec.reviewDir 'transfer-snapshot.json'),($results|ConvertTo-Json -Depth 12),$utf8)
Write-Output ("done groups={0}" -f $results.Count)
