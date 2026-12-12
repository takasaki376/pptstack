param([string]$OutputFile)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
function ReleaseShape($s){if($null -ne $s -and [Runtime.InteropServices.Marshal]::IsComObject($s)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($s)}}
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
$app=$null;$owned=$false;$r=[ordered]@{success=$false;templates=@()}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership unproved'};$owned=$true;$r.office_version=[string]$app.Version
 foreach($id in @('A','B','C')){
  $file=[IO.Path]::GetFullPath("poc/fixtures/FX02/$id.pptx");$d=$app.Presentations.Open($file,-1,0,-1)
  $masters=@()
  for($m=1;$m -le $d.Designs.Count;$m++){
   $design=$d.Designs.Item($m);$master=$design.SlideMaster;$shapes=@()
   for($i=1;$i -le $master.Shapes.Count;$i++){$s=$master.Shapes.Item($i);$shapes+=,[ordered]@{name=[string]$s.Name;type=[int]$s.Type;x=[double]$s.Left;y=[double]$s.Top;w=[double]$s.Width;h=[double]$s.Height;text=if($s.HasTextFrame -eq -1){[string]$s.TextFrame.TextRange.Text}else{$null};placeholder=if($s.HasTextFrame -eq -1){[int]$s.PlaceholderFormat.Type}else{$null}};ReleaseShape $s}
   $layouts=@()
   for($l=1;$l -le $master.CustomLayouts.Count;$l++){$layout=$master.CustomLayouts.Item($l);$ph=@();for($i=1;$i -le $layout.Shapes.Count;$i++){$s=$layout.Shapes.Item($i);$ph+=,[ordered]@{name=[string]$s.Name;type=[int]$s.Type;placeholder=if($s.HasTextFrame -eq -1){[int]$s.PlaceholderFormat.Type}else{$null};x=[double]$s.Left;y=[double]$s.Top;w=[double]$s.Width;h=[double]$s.Height};ReleaseShape $s};$layouts+=,[ordered]@{name=[string]$layout.Name;shapes=$ph};ReuseRelease $layout}
   $masters+=,[ordered]@{index=$m;design=[string]$design.Name;fixed_shapes=$shapes;layouts=$layouts};ReuseRelease $master;ReuseRelease $design
  }
  $r.templates+=,[ordered]@{id=$id;width=[double]$d.PageSetup.SlideWidth;height=[double]$d.PageSetup.SlideHeight;masters=$masters};$d.Close();ReuseRelease $d
 }
 $r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app}}
[IO.File]::WriteAllText($OutputFile,($r|ConvertTo-Json -Depth 80),$utf8)
if(!$r.success){exit 5}
