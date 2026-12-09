param([string]$PlanFile,[string]$InputFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$plan=[IO.File]::ReadAllText([IO.Path]::GetFullPath($PlanFile),$utf8)|ConvertFrom-Json;$c=$plan.plans|Where-Object {$_.case_id -eq 'X01'};$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory);[void][IO.Directory]::CreateDirectory($OutputDirectory)
function SaveEvidence($name,$v){$p=Join-Path $OutputDirectory $name;if(Test-Path -LiteralPath $p){throw 'Preserve evidence'};[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 90),$utf8)}
$app=$null;$d=$null;$owned=$false;$result=[ordered]@{success=$false}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint running'}
 $working=Join-Path $OutputDirectory 'working.pptx';if(Test-Path -LiteralPath $working){throw 'Preserve working'};Copy-Item -LiteralPath ([IO.Path]::GetFullPath($InputFile)) -Destination $working
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$owned=(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -eq 1);if(!$owned){throw 'Ownership unproved'}
 $d=$app.Presentations.Open($working,0,0,-1);$s=$null;for($i=1;$i -le $d.Slides.Count;$i++){if($d.Slides.Item($i).Name -eq 'FX06-X01'){$s=$d.Slides.Item($i);break}};if($null -eq $s){throw 'X01 missing'};$slideIndex=$s.SlideIndex
 $node=$c.primitives|Where-Object {$_.id -eq 'D'};$q=$s.Shapes.Item('D');$q.Left=[single]$node.x;$q.Top=[single]$node.y;ReuseRelease $q
 $route=$c.primitives|Where-Object {$_.id -eq 'E4'};$edge=$s.Shapes.Item('E4');$edge.ConnectorFormat.BeginConnect($s.Shapes.Item('D'),[int]$route.begin_site);$edge.ConnectorFormat.EndConnect($s.Shapes.Item('A'),[int]$route.end_site);ReuseRelease $edge
 $label=$s.Shapes.Item('E4-LABEL');$label.Left=[single]$route.label_x;$label.Top=[single]$route.label_y;ReuseRelease $label
 $forward=$c.primitives|Where-Object {$_.id -eq 'E3'};$label=$s.Shapes.Item('E3-LABEL');$label.Left=[single]$forward.label_x;$label.Top=[single]$forward.label_y;ReuseRelease $label
 $out=Join-Path $OutputDirectory '06-editable-X01-fixed.pptx';if(Test-Path -LiteralPath $out){throw 'Preserve final'};$d.SaveAs($out,24);ReuseRelease $s;$d.Close();ReuseRelease $d;$d=$app.Presentations.Open($out,-1,0,0);SaveEvidence 'snapshot.json' (ReuseSnapshot $d);$d.Slides.Item($slideIndex).Export((Join-Path $OutputDirectory 'X01.png'),'PNG',1920,1080);$d.Close();ReuseRelease $d
 # Separate edit/save/reopen probe: delivery remains unchanged.
 $probe=Join-Path $OutputDirectory 'edit-probe.pptx';Copy-Item -LiteralPath $out -Destination $probe;$d=$app.Presentations.Open($probe,0,0,-1);$s=$d.Slides.Item($slideIndex);$q=$s.Shapes.Item('D');$q.Left=$q.Left+12;$q.TextFrame.TextRange.Text=$q.TextFrame.TextRange.Text+' EDIT';ReuseRelease $q;ReuseRelease $s;$d.Save();$d.Close();ReuseRelease $d;$d=$app.Presentations.Open($probe,-1,0,0);SaveEvidence 'edit-probe-snapshot.json' (ReuseSnapshot $d);$d.Close();ReuseRelease $d;$d=$null;$result.success=$true;$result.output=$out;$result.edit_save_reopen=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};SaveEvidence 'result.json' $result}
if(!$result.success){exit 5}
