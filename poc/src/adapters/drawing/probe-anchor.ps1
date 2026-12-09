param([string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory)
. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$app=$null;$deck=$null;$owned=$false;$r=[ordered]@{success=$false;probe='group child native connector anchor';group_move_follows=$false}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint running'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue);if($pids.Count -ne 1){throw 'Ownership unproved'};$owned=$true;$deck=$app.Presentations.Add(-1);$s=$deck.Slides.Add(1,12)
 $a=$s.Shapes.AddShape(1,50,100,140,80);$a.Name='NODE-FRAME';$t=$s.Shapes.AddTextbox(1,60,110,110,40);$t.Name='NODE-LABEL';$t.TextFrame.TextRange.Text='Native icon';$group=$s.Shapes.Range([object[]]@('NODE-FRAME','NODE-LABEL')).Group();$group.Name='NODE'
 $b=$s.Shapes.AddShape(1,400,100,100,80);$b.Name='TARGET';$edge=$s.Shapes.AddConnector(1,190,140,400,140);$edge.Name='EDGE';$child=$group.GroupItems.Item('NODE-FRAME')
 $r.group_connection_sites=[int]$group.ConnectionSiteCount;$r.frame_connection_sites=[int]$child.ConnectionSiteCount
 $edge.ConnectorFormat.BeginConnect($child,4);$edge.ConnectorFormat.EndConnect($b,2);$r.before=[ordered]@{x=[double]$edge.Left;w=[double]$edge.Width;begin=[string]$edge.ConnectorFormat.BeginConnectedShape.Name}
 $group.Left+=20;$r.after=[ordered]@{x=[double]$edge.Left;w=[double]$edge.Width;begin=[string]$edge.ConnectorFormat.BeginConnectedShape.Name};$r.group_move_follows=($r.after.x -ne $r.before.x -or $r.after.w -ne $r.before.w);$deck.SaveAs((Join-Path $OutputDirectory 'probe.pptx'),24);$r.success=$r.group_move_follows
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{};ReuseRelease $deck};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($r|ConvertTo-Json -Depth 15),$utf8)}
if(!$r.success){exit 5}
