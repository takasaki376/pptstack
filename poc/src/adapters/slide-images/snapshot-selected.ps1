param([string]$OutFile)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
# logical_id|file|slide_index
$rows=@(
 'IMG01|poc/fixtures/FX02/A.pptx|1',
 'IMG02|poc/fixtures/FX02/B.pptx|1',
 'IMG03|poc/fixtures/FX02/C.pptx|1',
 'IMG04|poc/fixtures/FX03/source.pptx|2',
 'IMG05|poc/fixtures/FX03/source.pptx|3',
 'IMG06|poc/fixtures/FX03/source.pptx|7',
 'IMG07|poc/fixtures/FX03/source.pptx|11',
 'IMG08|poc/fixtures/FX03/source.pptx|12',
 'IMG09|poc/fixtures/FX06/review-editable-001/01-editable.pptx|1',
 'IMG10|poc/fixtures/FX06/review-editable-001/02-editable.pptx|1',
 'IMG11|poc/fixtures/FX06/review-editable-001/06-editable.pptx|13',
 'IMG12|poc/fixtures/FX07/updated-review-editable.pptx|1',
 'IMG13|poc/fixtures/FX07/updated-review-editable.pptx|2',
 'IMG14|poc/fixtures/FX07/updated-review-editable.pptx|3',
 'IMG15|poc/fixtures/FX07/updated-review-editable.pptx|4',
 'IMG16|poc/fixtures/FX07/updated-review-editable.pptx|5',
 'IMG17|poc/fixtures/FX07/updated-review-editable.pptx|6',
 'IMG18|poc/fixtures/FX07/updated-review-editable.pptx|7',
 'IMG19|poc/fixtures/FX07/updated-review-editable.pptx|8',
 'IMG20|poc/fixtures/FX07/updated-review-editable.pptx|9'
)
$app=$null;$results=@()
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $cache=@{}
 foreach($r in $rows){
  $p=$r.Split('|');$id=$p[0];$rel=$p[1];$idx=[int]$p[2]
  if(!$cache.ContainsKey($rel)){$cache[$rel]=$app.Presentations.Open([IO.Path]::GetFullPath($rel),-1,0,0)}
  $d=$cache[$rel]
  $s=$d.Slides.Item($idx)
  $objects=New-Object Collections.ArrayList;ReuseShapes $s.Shapes $null $objects
  $notes='';for($j=1;$j -le $s.NotesPage.Shapes.Count;$j++){$n=$s.NotesPage.Shapes.Item($j);if($n.Type -eq 14 -and $n.PlaceholderFormat.Type -eq 2){$notes=([string]$n.TextFrame.TextRange.Text).Replace("`r","`n")};ReuseRelease $n}
  $effects=@();for($j=1;$j -le $s.TimeLine.MainSequence.Count;$j++){$e=$s.TimeLine.MainSequence.Item($j);$effects+=,[ordered]@{target=[string]$e.Shape.Name;effect=[int]$e.EffectType;trigger=[int]$e.Timing.TriggerType;duration=[double]$e.Timing.Duration};ReuseRelease $e}
  $results+=,[ordered]@{logical_id=$id;source_path=$rel;slide_index=$idx;slide_name=[string]$s.Name;slide_id=[int]$s.SlideID;width=[double]$d.PageSetup.SlideWidth;height=[double]$d.PageSetup.SlideHeight;layout=[string]$s.CustomLayout.Name;notes=$notes;objects=@($objects.ToArray());effects=$effects}
  ReuseRelease $s
 }
 foreach($k in $cache.Keys){$dd=$cache[$k];try{$dd.Saved=-1;$dd.Close()}catch{};ReuseRelease $dd}
 [IO.File]::WriteAllText([IO.Path]::GetFullPath($OutFile),($results|ConvertTo-Json -Depth 60),$utf8)
 Write-Output ("slides="+$results.Count)
}finally{if($null -ne $app){try{if($app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app}}
