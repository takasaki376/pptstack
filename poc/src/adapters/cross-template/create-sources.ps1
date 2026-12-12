param([string]$SpecFile,[string]$OutputDirectory,[switch]$ResumeB)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$out=[IO.Path]::GetFullPath($OutputDirectory);[void][IO.Directory]::CreateDirectory($out)
$assetDir=Join-Path $out 'assets';[void][IO.Directory]::CreateDirectory($assetDir)
$logoPath=Join-Path $assetDir 'logo.png'
$r=[ordered]@{success=$false;stage='start';files=@();previews=@()}
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function Box($s,$name,$text,$x,$y,$w,$h,$size){$q=$s.Shapes.AddTextbox(1,$x,$y,$w,$h);$q.Name=$name;$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=$size;$q.TextFrame.TextRange.Font.Color.RGB=2105376;$q.TextFrame.WordWrap=-1;return $q}
function DiagramShape($s,$name,$text,$x,$y,$w,$h){$q=$s.Shapes.AddShape(1,$x,$y,$w,$h);$q.Name=$name;$q.Fill.ForeColor.RGB=15790320;$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=22;$q.TextFrame.TextRange.Font.Color.RGB=2105376;return $q}
function ClearNonFixed($s){for($i=$s.Shapes.Count;$i -ge 1;$i--){$q=$s.Shapes.Item($i);if($q.Name -ne 'FIXED_PAGE'){$q.Delete()};Release $q}}
function SetFixedPage($s,$text){for($i=1;$i -le $s.Shapes.Count;$i++){$q=$s.Shapes.Item($i);if($q.Name -eq 'FIXED_PAGE'){$q.TextFrame.TextRange.Text=$text;Release $q}}}
function AddTableContent($s,$g){$q=$s.Shapes.AddTable(4,3,$g.TABLE.x,$g.TABLE.y,$g.TABLE.w,$g.TABLE.h);$q.Name='TABLE';$t=$q.Table;$t.Cell(1,1).Merge($t.Cell(1,3));$t.Cell(1,1).Shape.TextFrame.TextRange.Text=$spec.content.table.merged_header;$v=@($spec.content.table.rows);for($row=2;$row -le 4;$row++){for($col=1;$col -le 3;$col++){$cell=$t.Cell($row,$col).Shape;$cell.TextFrame.TextRange.Text=[string]$v[$row-2][$col-1];$cell.TextFrame.TextRange.Font.Name='Yu Gothic';$cell.TextFrame.TextRange.Font.Size=$spec.content.table.source_font_size;$cell.TextFrame.TextRange.Font.Color.RGB=2105376;Release $cell}};Release $t;Release $q}
function AddCompareContent($s,$g){$a=DiagramShape $s 'NODE_A' ([string]$spec.content.compare.node_a.text) $g.NODE_A.x $g.NODE_A.y $g.NODE_A.w $g.NODE_A.h;$b=DiagramShape $s 'NODE_B' ([string]$spec.content.compare.node_b.text) $g.NODE_B.x $g.NODE_B.y $g.NODE_B.w $g.NODE_B.h;$edge=$s.Shapes.AddConnector($spec.content.compare.connector_type,($g.NODE_A.x+$g.NODE_A.w),($g.NODE_A.y+$g.NODE_A.h/2),($g.NODE_B.x),($g.NODE_B.y+$g.NODE_B.h/2));$edge.Name='EDGE';$edge.ConnectorFormat.BeginConnect($a,[int]$spec.content.compare.node_a.begin_site);$edge.ConnectorFormat.EndConnect($b,[int]$spec.content.compare.node_b.end_site);$edge.Line.EndArrowheadStyle=3;Release $edge;Release $a;Release $b}
function AddLogoContent($s,$g){$q=$s.Shapes.AddPicture($logoPath,0,-1,$g.LOGO_IMG.x,$g.LOGO_IMG.y,$g.LOGO_IMG.w,$g.LOGO_IMG.h);$q.Name='LOGO_IMG';Release $q;$q=Box $s 'LOGO_NOTE' ([string]$spec.content.logo.note_text) $g.LOGO_NOTE.x $g.LOGO_NOTE.y $g.LOGO_NOTE.w $g.LOGO_NOTE.h 16;Release $q}
function AddKind($s,$kind,$g){$q=Box $s 'CASE_TITLE' ([string]$spec.content.titles.$kind) $g.CASE_TITLE.x $g.CASE_TITLE.y $g.CASE_TITLE.w $g.CASE_TITLE.h 24;Release $q;if($kind -eq 'TABLE'){AddTableContent $s $g}elseif($kind -eq 'COMPARE'){AddCompareContent $s $g}elseif($kind -eq 'LOGO'){AddLogoContent $s $g}else{throw "Unknown kind $kind"}}
function AddChartSlide($s,$g,$srcShape){
 $q=Box $s 'CASE_TITLE' ([string]$spec.content.titles.CHART) $g.CASE_TITLE.x $g.CASE_TITLE.y $g.CASE_TITLE.w $g.CASE_TITLE.h 24;Release $q
 $srcShape.Copy();Start-Sleep -Milliseconds 150
 $pasted=$s.Shapes.Paste();Release $pasted
 $done=$false
 for($i=1;$i -le $s.Shapes.Count;$i++){$t=$s.Shapes.Item($i);if($t.HasChart -eq -1){$t.Name='CHART';$t.Left=$g.CHART.x;$t.Top=$g.CHART.y;$t.Width=$g.CHART.w;$t.Height=$g.CHART.h;$done=$true;Release $t;break};Release $t}
 if(!$done){throw 'Pasted chart not found'}
}
$app=$null;$owned=$false
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 Add-Type -AssemblyName System.Drawing
 if(!(Test-Path -LiteralPath $logoPath)){
  $bmp=New-Object Drawing.Bitmap([int]$spec.logo.width,[int]$spec.logo.height);$g=[Drawing.Graphics]::FromImage($bmp);$g.SmoothingMode='AntiAlias';$g.Clear([Drawing.Color]::White);$brush=New-Object Drawing.SolidBrush([Drawing.Color]::FromArgb(23,105,170));$g.FillRectangle($brush,8,8,($bmp.Width-16),($bmp.Height-16));$pen=New-Object Drawing.Pen([Drawing.Color]::White,6);$g.DrawRectangle($pen,14,14,($bmp.Width-28),($bmp.Height-28));$font=New-Object Drawing.Font('Yu Gothic',42,[Drawing.FontStyle]::Bold);$sf=New-Object Drawing.StringFormat;$sf.Alignment='Center';$sf.LineAlignment='Center';$rect=New-Object Drawing.RectangleF(0,0,$bmp.Width,$bmp.Height);$g.DrawString('CT LOGO',$font,[Drawing.Brushes]::White,$rect,$sf);$bmp.Save($logoPath,[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$font.Dispose();$pen.Dispose();$brush.Dispose();$bmp.Dispose()
 }
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true
 $srcIds=@('A','B');if($ResumeB){$srcIds=@('B')}
 foreach($srcId in $srcIds){
  $stage='source-'+$srcId;$r.stage=$stage;$src=$spec.sources.$srcId;$target=[IO.Path]::GetFullPath($src.path);if(Test-Path -LiteralPath $target){throw "Preserve existing $target"}
  Copy-Item -LiteralPath ([IO.Path]::GetFullPath($src.base)) -Destination $target
  $deck=$app.Presentations.Open($target,0,0,-1)
  if($srcId -eq 'A'){
   $keep=@(4,5,7);for($i=12;$i -ge 1;$i--){if($i -notin $keep){$deck.Slides.Item($i).Delete()}}
   $kindOrder=@('TABLE','CHART','COMPARE');for($i=1;$i -le 3;$i++){$s=$deck.Slides.Item($i);$s.Name='CT-A-'+$kindOrder[$i-1];SetFixedPage $s ([string]$src.slides[$i-1].fixed_page);Release $s}
   $range=$deck.Slides.Item(1).Duplicate();$logo=$range.Item(1);$logo.MoveTo($deck.Slides.Count);Release $range;$logo.Name='CT-A-LOGO';ClearNonFixed $logo;SetFixedPage $logo '4';AddKind $logo 'LOGO' $spec.source_geometry_authored.A;Release $logo
  }else{
   $aDeck=$null;$srcSlide=$null;$srcShape=$null;$aPath=[IO.Path]::GetFullPath($spec.sources.A.path)
   try{
    $aDeck=$app.Presentations.Open($aPath,-1,0,0)
    for($i=1;$i -le $aDeck.Slides.Count;$i++){$t=$aDeck.Slides.Item($i);if([string]$t.Name -eq 'CT-A-CHART'){$srcSlide=$t;break};Release $t}
    if($null -eq $srcSlide){throw 'CT-A-CHART missing'}
    for($i=1;$i -le $srcSlide.Shapes.Count;$i++){$t=$srcSlide.Shapes.Item($i);if($t.HasChart -eq -1){$srcShape=$t;break};Release $t}
    if($null -eq $srcShape){throw 'CHART shape missing'}
    for($i=6;$i -ge 2;$i--){$deck.Slides.Item($i).Delete()}
    for($k=0;$k -lt 3;$k++){$range=$deck.Slides.Item(1).Duplicate();$s=$range.Item(1);$s.MoveTo($deck.Slides.Count);Release $range}
    for($i=1;$i -le 4;$i++){$s=$deck.Slides.Item($i);ClearNonFixed $s;$s.Name='CT-B-'+$src.slides[$i-1].kind;SetFixedPage $s ([string]$src.slides[$i-1].fixed_page);$kind=[string]$src.slides[$i-1].kind;if($kind -eq 'CHART'){AddChartSlide $s $spec.source_geometry_authored.B $srcShape}else{AddKind $s $kind $spec.source_geometry_authored.B};Release $s}
   }finally{
    foreach($x in @($srcShape,$srcSlide)){if($null -ne $x){Release $x}}
    if($null -ne $aDeck){try{$aDeck.Close()}catch{};ReuseRelease $aDeck}
   }
  }
  $deck.Save();$deck.Close();ReuseRelease $deck;$deck=$app.Presentations.Open($target,-1,0,-1)
  $previewDir=Join-Path $out ('previews-'+$srcId);[void][IO.Directory]::CreateDirectory($previewDir)
  for($i=1;$i -le $deck.Slides.Count;$i++){$deck.Slides.Item($i).Export((Join-Path $previewDir ('slide-'+$i+'.png')),'PNG',1920,1080)}
  $deck.Close();ReuseRelease $deck;$deck=$null
  $r.files+=,[ordered]@{id=$srcId;path=$target;sha256=(Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLower()}
 }
 if($ResumeB){$aPath=[IO.Path]::GetFullPath($spec.sources.A.path);$r.files=@([ordered]@{id='A';path=$aPath;sha256=(Get-FileHash -LiteralPath $aPath -Algorithm SHA256).Hash.ToLower()})+@($r.files)}
 $r.logo_sha256=(Get-FileHash -LiteralPath $logoPath -Algorithm SHA256).Hash.ToLower()
 $r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app}}
[IO.File]::WriteAllText((Join-Path $out 'create-result.json'),($r|ConvertTo-Json -Depth 40),$utf8)
if(!$r.success){exit 5}
