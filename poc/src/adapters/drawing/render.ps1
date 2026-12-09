param([string]$PlanFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory);$plan=[IO.File]::ReadAllText([IO.Path]::GetFullPath($PlanFile),$utf8)|ConvertFrom-Json
function WriteDrawing($path,$value){if(Test-Path -LiteralPath $path){throw 'Preserve evidence'};[IO.File]::WriteAllText($path,($value|ConvertTo-Json -Depth 90),$utf8)}
function StyleText($q,$text,$font=11,$bold=$false,$tableCell=$false){$q.TextFrame.TextRange.Text=[string]$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=[single]$font;$q.TextFrame.TextRange.Font.Color.ObjectThemeColor=1;$q.TextFrame.TextRange.Font.Bold=if($bold){-1}else{0};if(!$tableCell){$q.TextFrame.WordWrap=-1;$q.TextFrame.AutoSize=0};$q.TextFrame.MarginLeft=4;$q.TextFrame.MarginRight=4;$q.TextFrame.MarginTop=2;$q.TextFrame.MarginBottom=2;$q.TextFrame.VerticalAnchor=3;$q.TextFrame.TextRange.ParagraphFormat.SpaceAfter=0;$q.TextFrame.TextRange.ParagraphFormat.SpaceBefore=0}
function BoxText($s,$id,$value,$x,$y,$w,$h,$font=11){$q=$s.Shapes.AddTextbox(1,$x,$y,$w,$h);$q.Name=$id;StyleText $q $value $font;return $q}
function DrawShape($s,$p){$type=switch($p.shape){'diamond'{4};'oval'{9};'trapezoid'{3};default{1}};$q=$s.Shapes.AddShape($type,[double]$p.x,[double]$p.y,[double]$p.w,[double]$p.h);$q.Name=$p.id;$q.Fill.Solid();$q.Fill.ForeColor.ObjectThemeColor=5;$q.Fill.ForeColor.TintAndShade=if($p.tone -eq 'accent'){0.15}elseif($p.tone -eq 'pale'){0.92}else{0.8};$q.Line.ForeColor.ObjectThemeColor=5;$q.Line.Weight=0.75;$q.Shadow.Visible=0;$fontSize=if($null -ne $p.font){[single]$p.font}else{if($p.text){throw 'Missing font for nonempty text'};[single]11};StyleText $q $p.text $fontSize;if($p.paragraph_fonts){for($j=1;$j -le $p.paragraph_fonts.Count;$j++){$q.TextFrame.TextRange.Paragraphs($j).Font.Size=[single]$p.paragraph_fonts[$j-1]}};return $q}
function DrawIcon($s,$p){
 $members=New-Object Collections.ArrayList;$frame=[pscustomobject]@{id=($p.id+'-FRAME');shape='rect';x=$p.x;y=$p.y;w=$p.w;h=$p.h;tone='pale';font=$p.font;text='';paragraph_fonts=$null};$q=DrawShape $s $frame;[void]$members.Add($q.Name);ReuseRelease $q
 $caption=BoxText $s ($p.id+'-LABEL') $p.text ($p.x+4) ($p.y+$p.h-22) ($p.w-8) 20 $p.font;$caption.TextFrame.TextRange.ParagraphFormat.Alignment=2;[void]$members.Add($caption.Name);ReuseRelease $caption
 $size=[Math]::Min(28,[Math]::Max(12,$p.h-30));$gx=$p.x+$p.w/2-$size/2;$gy=$p.y+3;$k=0
 $glyphs=@(switch($p.icon){'person'{,@(9,0,0,.45,.45);,@(1,.03,.5,.4,.5)};'server'{,@(1,0,0,1,.28);,@(1,0,.34,1,.28);,@(1,0,.68,1,.28)};'ai'{,@(10,0,0,1,1)};'db'{,@(13,0,0,1,1)};'document'{,@(16,0,0,1,1)};'risk'{,@(7,0,0,1,1)};default{throw 'Unknown native icon'}})
 foreach($g in $glyphs){$q=$s.Shapes.AddShape([int]$g[0],($gx+$size*$g[1]),($gy+$size*$g[2]),([Math]::Max(2,$size*$g[3])),([Math]::Max(2,$size*$g[4])));$q.Name=$p.id+'-GLYPH-'+$k;$q.Fill.ForeColor.ObjectThemeColor=if($p.icon -eq 'risk'){6}else{5};$q.Line.Visible=0;$q.Shadow.Visible=0;[void]$members.Add($q.Name);$k++;ReuseRelease $q}
 $q=$s.Shapes.Range([object[]]$members.ToArray()).Group();$q.Name=$p.id;$q.AlternativeText='FX06 native icon '+$p.icon;return $q
}
function DrawChart($s,$p){
 $kind=[string]$p.data.kind;$type=switch($kind){'bar'{51};'line'{4};'stacked'{52};'donut'{-4120};'waterfall'{52};'scatter'{-4169};'histogram'{51};default{throw 'Unsupported native chart'}}
 $q=$s.Shapes.AddChart($type,$p.x,$p.y,$p.w,$p.h);$q.Name=$p.id;$chart=$q.Chart;$wb=$null;$ws=$null
 try{
  $chart.ChartData.Activate();$wb=$chart.ChartData.Workbook;$ws=$wb.Worksheets.Item(1);[void]$ws.Cells.Clear();$ws.Range('A1').Value2='Category';$count=$p.data.categories.Count
  for($i=0;$i -lt $count;$i++){if($kind -eq 'scatter'){$ws.Cells.Item($i+2,1).Value2=[double]$p.data.categories[$i]}else{$ws.Cells.Item($i+2,1).Value2=[string]$p.data.categories[$i]}}
  for($j=0;$j -lt $p.data.series.Count;$j++){$ws.Cells.Item(1,$j+2).Value2=[string]$p.data.series[$j].name;for($i=0;$i -lt $count;$i++){$ws.Cells.Item($i+2,$j+2).Value2=[double]$p.data.series[$j].values[$i]}}
  $last=[char](65+$p.data.series.Count);$range='$A$1:$'+$last+'$'+($count+1);$chart.SetSourceData(('='''+$ws.Name+'''!'+$range));$chart.HasTitle=0;$chart.HasLegend=if($p.data.series.Count -gt 1 -and $kind -ne 'waterfall'){ -1 }elseif($kind -eq 'donut'){-1}else{0};if($chart.HasLegend){$chart.Legend.Font.Name='Yu Gothic';$chart.Legend.Font.Size=9}
  for($j=1;$j -le $p.data.series.Count;$j++){$series=$chart.SeriesCollection().Item($j);if($p.data.series[$j-1].hidden){$series.Format.Fill.Visible=0;$series.Format.Line.Visible=0}else{$series.Format.Fill.ForeColor.ObjectThemeColor=if($j -eq 3){6}else{5};$series.Format.Line.ForeColor.ObjectThemeColor=5};ReuseRelease $series}
  if($kind -notin @('donut')){foreach($axis in @(1,2)){$a=$chart.Axes($axis);$a.TickLabels.Font.Name='Yu Gothic';$a.TickLabels.Font.Size=9;ReuseRelease $a};$chart.Axes(2).MinimumScale=0}
  if($kind -eq 'histogram'){$chart.ChartGroups(1).GapWidth=0}
  if($kind -eq 'waterfall'){
   for($j=2;$j -le 3;$j++){$series=$chart.SeriesCollection().Item($j);$series.ApplyDataLabels();$series.DataLabels().Font.Size=9;for($i=1;$i -le $count;$i++){$value=[double]$p.data.series[$j-1].values[$i-1];$label=$series.Points($i).DataLabel;if($value -eq 0){$label.Text=''}elseif($j -eq 3){$label.Text='-'+[string]$value};ReuseRelease $label};ReuseRelease $series}
  }
  $chart.ChartArea.Format.Fill.Visible=0;$chart.ChartArea.Format.Line.Visible=0;$chart.Refresh();$wb.Close($true);ReuseRelease $ws;$ws=$null;ReuseRelease $wb;$wb=$null
 }finally{if($null -ne $wb){try{$wb.Close($false)}catch{};ReuseRelease $wb};ReuseRelease $ws;ReuseRelease $chart}
 return $q
}
function DrawPrimitive($s,$p){
 switch($p.type){
  'shape'{$q=DrawShape $s $p;ReuseRelease $q}
  'text'{$q=BoxText $s $p.id $p.text $p.x $p.y $p.w $p.h $p.font;if($p.bold){$q.TextFrame.TextRange.Font.Bold=-1};ReuseRelease $q}
  'icon'{$q=DrawIcon $s $p;ReuseRelease $q}
  'line'{$q=$s.Shapes.AddLine($p.x,$p.y,($p.x+$p.w),($p.y+$p.h));$q.Name=$p.id;$q.Line.ForeColor.ObjectThemeColor=5;$q.Line.Weight=0.75;if($p.dashed){$q.Line.DashStyle=4};ReuseRelease $q}
  'image'{if(!$p.permission -or !$p.path.StartsWith('poc/fixtures/FX06/assets/')){throw 'Image not explicitly authorized as fixture asset'};$q=$s.Shapes.AddPicture([IO.Path]::GetFullPath($p.path),0,-1,$p.x,$p.y,$p.w,$p.h);$q.Name=$p.id;ReuseRelease $q}
  'table'{$rows=$p.data.rows.Count+1;$cols=$p.data.headers.Count;$q=$s.Shapes.AddTable($rows,$cols,$p.x,$p.y,$p.w,$p.h);$q.Name=$p.id;$t=$q.Table;for($a=1;$a -le $rows;$a++){for($b=1;$b -le $cols;$b++){$cell=$t.Cell($a,$b).Shape;$value=if($a -eq 1){$p.data.headers[$b-1]}else{$p.data.rows[$a-2][$b-1]};StyleText $cell $value $p.font ($a -eq 1) $true;if($a -eq 1){$cell.TextFrame.TextRange.Font.Color.ObjectThemeColor=2};ReuseRelease $cell}};ReuseRelease $t;ReuseRelease $q}
  'chart'{$q=DrawChart $s $p;ReuseRelease $q}
  'connector'{$a=$s.Shapes.Item($p.from);$b=$s.Shapes.Item($p.to);$q=$s.Shapes.AddConnector([int]$p.connector,0,0,10,10);$q.Name=$p.id;$anchorA=if($a.Type -eq 6){$a.GroupItems.Item($p.from+'-FRAME')}else{$a};$anchorB=if($b.Type -eq 6){$b.GroupItems.Item($p.to+'-FRAME')}else{$b};$q.ConnectorFormat.BeginConnect($anchorA,[int]$p.begin_site);$q.ConnectorFormat.EndConnect($anchorB,[int]$p.end_site);$q.Line.EndArrowheadStyle=3;$q.Line.ForeColor.ObjectThemeColor=5;$q.Line.Weight=1;if($p.label){$label=BoxText $s ($p.id+'-LABEL') $p.label $p.label_x $p.label_y 60 16 $p.font;ReuseRelease $label};ReuseRelease $a;ReuseRelease $b;ReuseRelease $q}
  'sequence_edge'{
   $start=$s.Shapes.AddShape(1,($p.x-3),($p.y-6),6,12);$start.Name=$p.id+'-FROM-'+$p.from;$start.Fill.ForeColor.ObjectThemeColor=5;$start.Line.Visible=0;$start.AlternativeText='FX06_OWNER='+$p.from
   $finish=$s.Shapes.AddShape(1,($p.x+$p.w-3),($p.y-6),6,12);$finish.Name=$p.id+'-TO-'+$p.to;$finish.Fill.ForeColor.ObjectThemeColor=5;$finish.Line.Visible=0;$finish.AlternativeText='FX06_OWNER='+$p.to
   $q=$s.Shapes.AddConnector(1,$p.x,$p.y,($p.x+$p.w),$p.y);$q.Name=$p.id;$q.ConnectorFormat.BeginConnect($start,4);$q.ConnectorFormat.EndConnect($finish,2);$q.Line.EndArrowheadStyle=3;$q.Line.ForeColor.ObjectThemeColor=5;ReuseRelease $q;ReuseRelease $start;ReuseRelease $finish
   $q=BoxText $s ($p.id+'-LABEL') $p.label ([Math]::Min($p.x,$p.x+$p.w)) ($p.y-17) ([Math]::Abs($p.w)) 17 $p.font;ReuseRelease $q
  }
  default{throw ('Unsupported primitive '+$p.type)}
 }
}
function TextMetrics($items,$result){for($i=1;$i -le $items.Count;$i++){$q=$items.Item($i);if($q.Type -eq 6){TextMetrics $q.GroupItems $result};if($q.HasTextFrame -eq -1 -and $q.TextFrame.HasText -eq -1){$t=$q.TextFrame.TextRange;[void]$result.Add([ordered]@{name=[string]$q.Name;text=[string]$t.Text;bound_height=[double]$t.BoundHeight;available_height=[double]($q.Height-$q.TextFrame.MarginTop-$q.TextFrame.MarginBottom);font=[double]$t.Font.Size;outside=([double]$q.Left -lt 0 -or [double]$q.Top -lt 0 -or [double]($q.Left+$q.Width) -gt 960 -or [double]($q.Top+$q.Height) -gt 540)});ReuseRelease $t};ReuseRelease $q}}
$app=$null;$deck=$null;$owned=$false;$result=[ordered]@{success=$false;action='common drawing native render';batches=@();cases=@();external_navigation=$false}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 Add-Type -AssemblyName System.Drawing;$asset=[IO.Path]::GetFullPath('poc/fixtures/FX06/assets/reference.png');if(!(Test-Path -LiteralPath $asset)){$bmp=New-Object Drawing.Bitmap(120,55);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::White);$g.FillRectangle([Drawing.Brushes]::LightSteelBlue,0,0,60,55);$g.FillEllipse([Drawing.Brushes]::Orange,65,5,45,45);$bmp.Save($asset,[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$bmp.Dispose()}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not proved'};$owned=$true;$result.owned_pids=$pids
 foreach($batch in $plan.batches){
  $batchDir=Join-Path $OutputDirectory $batch.id;[void][IO.Directory]::CreateDirectory($batchDir);$working=Join-Path $batchDir 'working.pptx';if(Test-Path -LiteralPath $working){throw 'Preserve working'};Copy-Item -LiteralPath ([IO.Path]::GetFullPath('poc/fixtures/FX02/A.pptx')) -Destination $working;$deck=$app.Presentations.Open($working,0,0,-1)
  foreach($id in $batch.cases){$c=$plan.plans|Where-Object {$_.case_id -eq $id};$row=[ordered]@{id=$id;success=$false;capacity=$c.capacity;silent_unsupported=$false};$caseDir=Join-Path $OutputDirectory $id;[void][IO.Directory]::CreateDirectory($caseDir)
   try{
    $range=$deck.Slides.Item(1).Duplicate();$s=$range.Item(1);$s.MoveTo($deck.Slides.Count);ReuseRelease $range;$s.Name='FX06-'+$id
    for($k=$s.Shapes.Count;$k -ge 1;$k--){$q=$s.Shapes.Item($k);if($q.Name -ne 'FIXED_PAGE'){$q.Delete()};ReuseRelease $q};$page=$s.Shapes.Item('FIXED_PAGE');$page.Left=820;$page.Width=100;$page.TextFrame.MarginTop=0;$page.TextFrame.MarginBottom=0;$page.TextFrame.TextRange.Font.Size=9;$page.TextFrame.TextRange.Text=$id;ReuseRelease $page
    $q=BoxText $s 'CASE_HEAD' $c.head 48 70 864 74 24;ReuseRelease $q
    if(!$c.capacity.accepted){$q=BoxText $s 'CAPACITY_REJECTED' 'CAPACITY REJECTED: complete input retained in plan and notes; not counted as full drawing success.' 50 190 850 180 14;ReuseRelease $q}
    else{foreach($p in $c.primitives|Where-Object {$_.type -notin @('connector','sequence_edge')}){DrawPrimitive $s $p};foreach($p in $c.primitives|Where-Object {$_.type -in @('connector','sequence_edge')}){DrawPrimitive $s $p}}
    $q=BoxText $s 'META_SOURCE' $c.source 50 460 850 17 9;ReuseRelease $q;$q=BoxText $s 'META_LEGEND' $c.legend 50 479 850 17 9;ReuseRelease $q;$q=$s.Shapes.Range([object[]]@('META_SOURCE','META_LEGEND')).Group();$q.Name='META_GROUP';ReuseRelease $q
    $s.DisplayMasterShapes=-1;$s.FollowMasterBackground=-1
    for($k=1;$k -le $s.NotesPage.Shapes.Count;$k++){$q=$s.NotesPage.Shapes.Item($k);if($q.Type -eq 14 -and $q.PlaceholderFormat.Type -eq 2){$q.TextFrame.TextRange.Text=$c.notes+"`rCASE="+$id+"`r"+($c.capacity|ConvertTo-Json -Compress)+$(if(!$c.capacity.accepted){"`rINPUT="+($c.input|ConvertTo-Json -Depth 40)}else{''});ReuseRelease $q;break};ReuseRelease $q}
    $row.success=$true;$row.native_drawn=[bool]$c.capacity.accepted;ReuseRelease $s
   }catch{$row.error=$_.Exception.Message;$row.position=$_.InvocationInfo.PositionMessage}
   $result.cases+=,$row;Write-Output ($id+' success='+$row.success);WriteDrawing (Join-Path $caseDir 'execution.json') $row
  }
  for($k=1;$k -le 6;$k++){$deck.Slides.Item(1).Delete()};$output=Join-Path $batchDir 'output.pptx';if(Test-Path -LiteralPath $output){throw 'Preserve output'};$deck.SaveAs($output,24);$deck.Close();ReuseRelease $deck;$deck=$app.Presentations.Open($output,-1,0,0)
  WriteDrawing (Join-Path $batchDir 'snapshot.json') (ReuseSnapshot $deck)
  for($k=1;$k -le $batch.cases.Count;$k++){$id=$batch.cases[$k-1];$s=$deck.Slides.Item($k);$dir=Join-Path $OutputDirectory $id;$s.Export((Join-Path $dir 'slide.png'),'PNG',1920,1080);$textRows=New-Object Collections.ArrayList;TextMetrics $s.Shapes $textRows;WriteDrawing (Join-Path $dir 'text-metrics.json') @($textRows.ToArray());ReuseRelease $s}
  $result.batches+=,[ordered]@{id=$batch.id;output=$output;slides=$deck.Slides.Count;native_reopened=$true};$deck.Close();ReuseRelease $deck;$deck=$null
 }
 $result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{};ReuseRelease $deck};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($result|ConvertTo-Json -Depth 90),$utf8)}
if(!$result.success){exit 5}
