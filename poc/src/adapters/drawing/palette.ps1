param([string]$PlanFile,[string]$InputDirectory,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$InputDirectory=[IO.Path]::GetFullPath($InputDirectory);$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory);$plan=[IO.File]::ReadAllText([IO.Path]::GetFullPath($PlanFile),$utf8)|ConvertFrom-Json
function PaletteSave($p,$v){if(Test-Path -LiteralPath $p){throw 'Preserve palette evidence'};[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 90),$utf8)}
$app=$null;$d=$null;$owned=$false;$r=[ordered]@{success=$false;action='native chart category/series distinction, no data changes';batches=@();changes=@()}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint running; refusing attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue);if($pids.Count -ne 1){throw 'Ownership unproved'};$owned=$true
 foreach($batch in $plan.batches){
  $dir=Join-Path $OutputDirectory $batch.id;[void][IO.Directory]::CreateDirectory($dir);$working=Join-Path $dir 'working.pptx';if(Test-Path -LiteralPath $working){throw 'Preserve working'};Copy-Item -LiteralPath (Join-Path (Join-Path $InputDirectory $batch.id) 'output.pptx') -Destination $working;$d=$app.Presentations.Open($working,0,0,-1)
  for($i=1;$i -le $batch.cases.Count;$i++){
   $id=$batch.cases[$i-1];$c=$plan.plans|Where-Object {$_.case_id -eq $id};$s=$d.Slides.Item($i)
   foreach($p in $c.primitives|Where-Object {$_.type -eq 'chart'}){
    $shape=$s.Shapes.Item($p.id);$chart=$shape.Chart;$kind=[string]$p.data.kind
    if($kind -eq 'stacked'){$series=$chart.SeriesCollection().Item(2);$series.Format.Fill.ForeColor.ObjectThemeColor=5;$series.Format.Fill.ForeColor.TintAndShade=[single]0.55;$series.Format.Line.Visible=0;ReuseRelease $series;$r.changes+=,[ordered]@{id=$id;chart=$p.id;kind=$kind;rule='series A dark accent1, series B tint0.55 accent1'}}
    if($kind -eq 'donut'){
     $chart.ChartGroups(1).VaryByCategories=$true;$series=$chart.SeriesCollection().Item(1);$n=$p.data.categories.Count
     for($j=1;$j -le $n;$j++){$point=$series.Points($j);$point.Format.Fill.ForeColor.ObjectThemeColor=5;$point.Format.Fill.ForeColor.TintAndShade=[single](0.7*($j-1)/[Math]::Max(1,$n-1));$point.Format.Line.ForeColor.ObjectThemeColor=2;$point.Format.Line.Weight=1;ReuseRelease $point};ReuseRelease $series
     $r.changes+=,[ordered]@{id=$id;chart=$p.id;kind=$kind;rule='one explicit tint per category, palette span0..0.7; white segment border'}
    }
    $chart.Refresh();ReuseRelease $chart;ReuseRelease $shape
   };ReuseRelease $s
  }
  $file=Join-Path $dir 'output.pptx';if(Test-Path -LiteralPath $file){throw 'Preserve output'};$d.SaveAs($file,24);$d.Close();ReuseRelease $d;$d=$app.Presentations.Open($file,-1,0,0);PaletteSave (Join-Path $dir 'snapshot.json') (ReuseSnapshot $d)
  for($i=1;$i -le $batch.cases.Count;$i++){$id=$batch.cases[$i-1];$caseDir=Join-Path $OutputDirectory $id;[void][IO.Directory]::CreateDirectory($caseDir);$d.Slides.Item($i).Export((Join-Path $caseDir 'slide.png'),'PNG',1920,1080)}
  $r.batches+=,[ordered]@{id=$batch.id;output=$file;slides=$d.Slides.Count;native_reopened=$true};$d.Close();ReuseRelease $d;$d=$null;Write-Output ($batch.id+' palette checked')
 };$r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($r|ConvertTo-Json -Depth 60),$utf8)}
if(!$r.success){exit 5}
