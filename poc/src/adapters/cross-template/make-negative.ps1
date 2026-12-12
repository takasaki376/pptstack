param([string]$SpecFile)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$out=[IO.Path]::GetFullPath('poc/fixtures/FX03/cross-template/negative-unknown.pptx')
$app=$null;$d=$null
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'}
 Copy-Item -LiteralPath ([IO.Path]::GetFullPath($spec.sources.A.path)) -Destination $out -Force
 $d=$app.Presentations.Open($out,0,0,-1)
 $slide=$null;for($i=1;$i -le $d.Slides.Count;$i++){$s=$d.Slides.Item($i);if([string]$s.Name -eq 'CT-A-TABLE'){$slide=$s;break};Release $s}
 if($null -eq $slide){throw 'CT-A-TABLE not found'}
 $q=$slide.Shapes.AddTextbox(1,500,400,200,40);$q.Name='UNKNOWN_REGION';$q.TextFrame.TextRange.Text='unknown region probe'
 $d.Save();$d.Close();Release $d;$d=$null;$app.Quit();Release $app;$app=$null
 Write-Output "wrote $out"
}catch{if($null -ne $d){try{$d.Close()}catch{};Release $d};if($null -ne $app){try{$app.Quit()}catch{};Release $app};throw}
