param([string]$SpecFile,[string]$ExpectedDir)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$exp=[IO.Path]::GetFullPath($ExpectedDir)
$keep=(Get-Content -LiteralPath (Join-Path $exp 'keep-geometry.json') -Raw -Encoding UTF8)|ConvertFrom-Json
$cases=(Get-Content -LiteralPath (Join-Path $exp 'cases.json') -Raw -Encoding UTF8)|ConvertFrom-Json
$app=$null;$owned=$false;$r=[ordered]@{success=$false;cases=@()}
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function ClearBase($s){for($i=$s.Shapes.Count;$i -ge 1;$i--){$q=$s.Shapes.Item($i);$name=[string]$q.Name;if($name -eq 'FIXED_PAGE'){Release $q;continue};if($q.Type -eq 14 -and $q.HasTextFrame -eq -1 -and [string]::IsNullOrEmpty([string]$q.TextFrame.TextRange.Text)){$q.Delete()}else{throw "Unexpected destination base shape $name"};Release $q}}
function CopyTransfer($srcSlide,$dstSlide){
 $names=@();for($i=1;$i -le $srcSlide.Shapes.Count;$i++){$q=$srcSlide.Shapes.Item($i);if([string]$q.Name -ne 'FIXED_PAGE'){$names+=[string]$q.Name};Release $q}
 if($names.Count -eq 0){throw 'No transfer shapes'}
 $range=$srcSlide.Shapes.Range([object[]]$names);$range.Copy();Start-Sleep -Milliseconds 150;$dstSlide.Shapes.Paste();Release $range
}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true
 foreach($c in ($cases.cases|Where-Object {$_.policy -eq 'KEEP'})){
  $id=$c.id;$stage=$id;$r.stage=$id
  $k=$keep.cases.$id;if($null -eq $k){throw "Missing keep oracle $id"}
  $dir=Join-Path $exp ('reference/'+$id);[void][IO.Directory]::CreateDirectory($dir)
  $pptx=Join-Path $dir 'reference.pptx';$png=Join-Path $dir 'slide-1.png'
  $havePptx=Test-Path -LiteralPath $pptx;$havePng=Test-Path -LiteralPath $png
  if($havePptx -and $havePng){$r.cases+=,[ordered]@{id=$id;pptx=$pptx;png=$png;pptx_sha256=(Get-FileHash -LiteralPath $pptx -Algorithm SHA256).Hash.ToLower();png_sha256=(Get-FileHash -LiteralPath $png -Algorithm SHA256).Hash.ToLower();skipped='already_present'};continue}
  if($havePptx -or $havePng){throw "Preserve partial reference $id"}
  Copy-Item -LiteralPath ([IO.Path]::GetFullPath("poc/fixtures/FX02/$($c.target).pptx")) -Destination $pptx
  $srcDeck=$app.Presentations.Open([IO.Path]::GetFullPath($spec.sources.($c.source).path),-1,0,0)
  $srcSlide=$null;for($i=1;$i -le $srcDeck.Slides.Count;$i++){$t=$srcDeck.Slides.Item($i);if([string]$t.Name -eq $c.source_slide_name){$srcSlide=$t;break};Release $t};if($null -eq $srcSlide){throw 'Source slide missing'}
  $dstDeck=$app.Presentations.Open($pptx,0,0,-1)
  while($dstDeck.Slides.Count -gt 1){$dstDeck.Slides.Item($dstDeck.Slides.Count).Delete()}
  $dst=$dstDeck.Slides.Item(1);ClearBase $dst;CopyTransfer $srcSlide $dst
  for($i=1;$i -le $dst.Shapes.Count;$i++){
   $q=$dst.Shapes.Item($i);$name=[string]$q.Name
   if($name -eq 'FIXED_PAGE'){Release $q;continue}
   if($q.Connector -ne -1){
    $e=$null;foreach($se in $k.shapes){if($se.name -eq $name){$e=$se;break}}
    if($null -eq $e){throw "No expected geometry for $name"}
    $q.Left=[double]$e.x;$q.Top=[double]$e.y;$q.Width=[double]$e.w;$q.Height=[double]$e.h
   }
   Release $q
  }
  $dstDeck.Save();$dstDeck.Close();ReuseRelease $dstDeck;$dstDeck=$app.Presentations.Open($pptx,-1,0,-1)
  $H=[int][math]::Round(1920*($c.target_size[1]/$c.target_size[0]));$dstDeck.Slides.Item(1).Export($png,'PNG',1920,$H)
  $dstDeck.Close();ReuseRelease $dstDeck;$dstDeck=$null
  try{$srcDeck.Close()}catch{};ReuseRelease $srcDeck;$srcDeck=$null;ReuseRelease $srcSlide;$srcSlide=$null
  $r.cases+=,[ordered]@{id=$id;pptx=$pptx;png=$png;pptx_sha256=(Get-FileHash -LiteralPath $pptx -Algorithm SHA256).Hash.ToLower();png_sha256=(Get-FileHash -LiteralPath $png -Algorithm SHA256).Hash.ToLower()}
 }
 $r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage;$r.stage=$stage}
finally{foreach($d in @($dstDeck,$srcDeck)){if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d}};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app}}
[IO.File]::WriteAllText((Join-Path $exp 'reference-result.json'),($r|ConvertTo-Json -Depth 40),$utf8)
if(!$r.success){exit 5}
