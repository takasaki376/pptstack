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
 foreach($g in $spec.groups){
  $dstPath=Join-Path $spec.outDir $g.file
  if(Test-Path $dstPath){throw "Preserve $dstPath"}
  $dst=$app.Presentations.Add($false)
  $dst.PageSetup.SlideWidth=[double]$g.size_pt[0]
  $dst.PageSetup.SlideHeight=[double]$g.size_pt[1]
  # remove default blank slide
  if($dst.Slides.Count -gt 0){$dst.Slides.Item(1).Delete()}
  $open=@{}
  try{
   foreach($it in $g.items){
    $key=$it.source_pptx
    if(-not $open.ContainsKey($key)){$open[$key]=$app.Presentations.Open($key,0,0,0)}
    $srcSlide=$open[$key].Slides.Item($it.slide_index)
    $srcSlide.Copy()|Out-Null
    try{$dst.Slides.Paste()}catch{$dst.Slides.Paste($dst.Slides.Count)}
    Start-Sleep -Milliseconds 150
   }
  }finally{
   foreach($k in $open.Keys){try{$open[$k].Close()}catch{};ReuseRelease $open[$k]}
  }
  $dst.SaveAs($dstPath,24)  # ppSaveAsOpenXMLPresentation=24
  # snapshot dest for verification
  $snap=ReuseSnapshot $dst
  $results+=[ordered]@{file=$g.file;path=$dstPath;slide_count=$dst.Slides.Count;design_count=$snap.design_count;width=$snap.width;height=$snap.height;slides=$snap.slides}
  $dst.Close()
 }
}finally{
 if($null -ne $app){
  try{while($app.Presentations.Count -gt 0){$app.Presentations.Item($app.Presentations.Count).Close()}}catch{}
  try{$app.Quit()}catch{}
  if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
 }
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 75){Start-Sleep -Milliseconds 200;$w++}
}
[IO.File]::WriteAllText((Join-Path $spec.outDir 'aggregate-snapshot.json'),($results|ConvertTo-Json -Depth 12),$utf8)
Write-Output ("done groups={0}" -f $results.Count)
