param([string]$SpecJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
$spec=[IO.File]::ReadAllText($SpecJson,$utf8)|ConvertFrom-Json
$outDir=$spec.outDir
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$results=@()
try{
 foreach($d in $spec.decks){
  $name=[IO.Path]::GetFileNameWithoutExtension($d.name)
  $pdf=Join-Path $outDir ($name+'.pdf')
  if(Test-Path $pdf){$results+=[ordered]@{deck=$name;pdf=$pdf;skipped='exists'};continue}
  $pres=$app.Presentations.Open($d.pptx,-1,0,-1)
  try{
   $pres.SaveAs($pdf,32)  # ppSaveAsPDF
   $results+=[ordered]@{deck=$name;pdf=$pdf;slides=$pres.Slides.Count;ok=$true}
  }finally{try{$pres.Close()}catch{}}
 }
}finally{
 try{if($app.Presentations.Count -eq 0){$app.Quit()}}catch{}
}
[IO.File]::WriteAllText((Join-Path $outDir 'pdf-export-result.json'),($results|ConvertTo-Json -Depth 10),$utf8)
$results|ConvertTo-Json -Depth 5
