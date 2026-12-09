param([string]$SpecFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
$spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function Box($s,$name,$text,$x,$y,$w,$h,$size=22){$q=$s.Shapes.AddTextbox(1,$x,$y,$w,$h);$q.Name=$name;$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=$size;$q.TextFrame.TextRange.Font.Color.RGB=2105376;$q.TextFrame.WordWrap=-1;return $q}
function Shape($s,$name,$text,$x,$y){$q=$s.Shapes.AddShape(1,$x,$y,180,90);$q.Name=$name;$q.Fill.ForeColor.RGB=15790320;$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=22;$q.TextFrame.TextRange.Font.Color.RGB=2105376;return $q}
$app=$null;$deck=$null;$owned=$false;$r=[ordered]@{success=$false;stage='start';cases=@();external_navigation=$false}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 Add-Type -AssemblyName System.Drawing
 $asset=[IO.Path]::GetFullPath('poc/fixtures/FX03/assets');$png=Join-Path $asset 'raster.png';if(!(Test-Path -LiteralPath $png)){
 $bmp=New-Object Drawing.Bitmap(400,200);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::White);$g.FillRectangle([Drawing.Brushes]::SteelBlue,0,0,100,200);$g.FillEllipse([Drawing.Brushes]::Orange,130,30,140,140);$g.FillRectangle([Drawing.Brushes]::SeaGreen,300,0,100,200);$bmp.Save($png,[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$bmp.Dispose()}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true;$r.office_version=[string]$app.Version;$r.owned_pids=$pids
 $working=Join-Path $OutputDirectory 'working.pptx';if(Test-Path -LiteralPath $working){throw 'Preserve working copy'};Copy-Item -LiteralPath ([IO.Path]::GetFullPath($spec.fixture_source)) -Destination $working
 $deck=$app.Presentations.Open([IO.Path]::GetFullPath($working),0,0,-1)
 foreach($c in $spec.cases){
  $r.stage=$c.id;$range=$deck.Slides.Item(1).Duplicate();$s=$range.Item(1);$s.MoveTo($deck.Slides.Count);Release $range;$s.Name='FX03-'+$c.id
  for($i=$s.Shapes.Count;$i -ge 1;$i--){$q=$s.Shapes.Item($i);if($q.Name -ne 'FIXED_PAGE'){$q.Delete()};Release $q}
  $q=Box $s 'CASE_TITLE' $c.title 40 70 880 75 24;Release $q
  switch($c.id){
   'S01'{$q=Box $s 'BODY' "本文：合成売上は120万円である。`r第2段落は書式と改行を保つ。" 60 190 820 180 26;$q.TextFrame.TextRange.Characters(13,3).Font.Bold=-1;$q.TextFrame.TextRange.Paragraphs(2).ParagraphFormat.Bullet.Visible=-1;Release $q}
   'S02'{$q=$s.Shapes.AddPicture($png,0,-1,220,200,480,240);$q.Name='RASTER';$q.PictureFormat.CropLeft=12;$q.PictureFormat.CropRight=12;Release $q}
   'S03'{$q=$s.Shapes.AddPicture((Join-Path $asset 'vector.svg'),0,-1,160,200,640,256);$q.Name='VECTOR';Release $q}
   'S04'{$q=$s.Shapes.AddTable(4,3,100,180,760,260);$q.Name='TABLE';$t=$q.Table;$t.Cell(1,1).Merge($t.Cell(1,3));$t.Cell(1,1).Shape.TextFrame.TextRange.Text='合成収支（万円）';$v=@(@('項目','売上','費用'),@('第1期','120','80'),@('第2期','150','90'));for($row=2;$row -le 4;$row++){for($col=1;$col -le 3;$col++){$cell=$t.Cell($row,$col).Shape;$cell.TextFrame.TextRange.Text=$v[$row-2][$col-1];$cell.TextFrame.TextRange.Font.Size=20;Release $cell}};Release $t;Release $q}
   'S05'{$q=$s.Shapes.AddChart(51,100,170,760,270);$q.Name='CHART';$chart=$q.Chart;$chart.ChartData.Activate();$wb=$chart.ChartData.Workbook;$ws=$wb.Worksheets.Item(1);$ws.Cells.Clear();$ws.Range('A1').Value2='期';$ws.Range('B1').Value2='売上';for($i=0;$i -lt 3;$i++){$ws.Cells.Item($i+2,1).Value2=$spec.expected.chart.categories[$i];$ws.Cells.Item($i+2,2).Value2=[double]$spec.expected.chart.values[$i]};$sheet=[string]$ws.Name;$chart.SetSourceData(('='''+$sheet+'''!$A$1:$B$4'));$chart.HasTitle=-1;$chart.ChartTitle.Text='合成売上（万円）';$chart.Refresh();$wb.Close($true);Release $ws;Release $wb;Release $chart;Release $q}
   'S06'{$a=Shape $s 'NEST_A' '子A' 100 200;$b=Shape $s 'NEST_B' '子B' 320 200;Release $a;Release $b;$inner=$s.Shapes.Range(@('NEST_A','NEST_B')).Group();$inner.Name='INNER';Release $inner;$c2=Shape $s 'NEST_C' '子C' 600 200;Release $c2;$outer=$s.Shapes.Range(@('INNER','NEST_C')).Group();$outer.Name='OUTER';Release $outer}
   'S07'{$a=Shape $s 'NODE_A' '開始' 120 240;$b=Shape $s 'NODE_B' '完了' 620 240;$edge=$s.Shapes.AddConnector(1,300,285,620,285);$edge.Name='EDGE';$edge.ConnectorFormat.BeginConnect($a,4);$edge.ConnectorFormat.EndConnect($b,2);$edge.Line.EndArrowheadStyle=3;Release $edge;Release $a;Release $b}
   'S08'{$q=Box $s 'EXTERNAL_LINK' '架空外部リンク（通信しない）' 90 210 760 60;$q.ActionSettings(1).Hyperlink.Address=$spec.expected.links.external;Release $q;$q=Box $s 'INTERNAL_LINK' '資料内リンク：音声の12枚目へ' 90 310 760 60;Release $q}
   'S09'{$q=Box $s 'LONG_BODY' '出典：自作合成資料。TBD：次回確認。長文はノート欄に保持する。' 60 200 830 170 26;Release $q}
   'S10'{$layout=$app.SmartArtLayouts.Item(1);$q=$s.Shapes.AddSmartArt($layout,100,190,760,270);$q.Name='SMARTART';$art=$q.SmartArt;while($art.AllNodes.Count -lt 3){[void]$art.AllNodes.Item(1).AddNode()};while($art.AllNodes.Count -gt 3){$art.AllNodes.Item($art.AllNodes.Count).Delete()};for($i=1;$i -le 3;$i++){$node=$art.AllNodes.Item($i);$node.TextFrame2.TextRange.Text=$spec.expected.smartart.node_texts[$i-1];Release $node};Release $art;Release $q;Release $layout}
   'S11'{$a=Shape $s 'ANIM_A' '1回目：準備' 150 230;$b=Shape $s 'ANIM_B' '2回目：確認' 600 230;$fx=$s.TimeLine.MainSequence.AddEffect($a,10,0,1);$fx.Timing.Duration=0.5;Release $fx;$fx=$s.TimeLine.MainSequence.AddEffect($b,10,0,1);$fx.Timing.Duration=0.5;Release $fx;Release $a;Release $b}
   'S12'{$q=$s.Shapes.AddMediaObject2((Join-Path $asset 'tone.wav'),0,-1,400,230,100,100);$q.Name='AUDIO';$q.AnimationSettings.PlaySettings.PlayOnEntry=0;$q.AnimationSettings.PlaySettings.LoopUntilStopped=0;Release $q;$q=Box $s 'MEDIA_LABEL' 'クリックすると自作440Hz音声が約2秒再生される' 140 360 730 70 24;Release $q}
  }
  $body=$null;for($i=1;$i -le $s.NotesPage.Shapes.Count;$i++){$n=$s.NotesPage.Shapes.Item($i);if($n.Type -eq 14 -and $n.PlaceholderFormat.Type -eq 2){$body=$n;break};Release $n};if($null -eq $body){throw 'Notes body unavailable'};$body.TextFrame.TextRange.Text=$c.notes;Release $body
  $r.cases+=,[ordered]@{id=$c.id;success=$true;slide_id=$s.SlideID};Release $s
 }
 for($i=1;$i -le 6;$i++){$deck.Slides.Item(1).Delete()}
 $target=$deck.Slides.Item(12);$sub=([string]$target.SlideID)+',12,FX03-S12';$deck.Slides.Item(8).Shapes.Item('INTERNAL_LINK').ActionSettings(1).Hyperlink.SubAddress=$sub;Release $target
 $file=[IO.Path]::GetFullPath('poc/fixtures/FX03/source.pptx');if(Test-Path -LiteralPath $file){throw 'Preserve source'};$deck.SaveAs($file,24);$deck.Close();Release $deck;$deck=$app.Presentations.Open($file,-1,0,0)
 for($i=1;$i -le 12;$i++){$deck.Slides.Item($i).Export((Join-Path $OutputDirectory ('slide-'+$i+'.png')),'PNG',1920,1080)}
 $r.output=$file;$r.slide_count=$deck.Slides.Count;$r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{};Release $deck};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};Release $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($r|ConvertTo-Json -Depth 20),$utf8)}
if(!$r.success){exit 5}
