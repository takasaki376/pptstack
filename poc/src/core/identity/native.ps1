param([ValidateSet('create','inspect','fault','initialize')][string]$Action,[string]$SpecFile,[string]$InputFile,[string]$OutputDirectory,[string]$Operation)
$ErrorActionPreference='Stop';$utf8=New-Object System.Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot 'package.ps1')
function WriteJson($p,$v){[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 70),$utf8)}
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function Tag($x,$name){try{return [string]$x.Tags.Item($name)}catch{return ''}}
function Stamp($s,$o){$s.Name=$o.id;[void]$s.Tags.Add('POC_ID',$o.id);[void]$s.Tags.Add('POC_UUID',$o.uuid);$s.AlternativeText='UUID='+$o.uuid}
function NestXml($source,$target){
 Copy-Item -LiteralPath $source -Destination $target -ErrorAction Stop
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 Add-Type -AssemblyName System.IO.Compression
 $zip=[IO.Compression.ZipFile]::Open($target,[IO.Compression.ZipArchiveMode]::Update)
 try{
  $entry=$zip.GetEntry('ppt/slides/slide5.xml');$reader=[IO.StreamReader]::new($entry.Open());try{$text=$reader.ReadToEnd()}finally{$reader.Dispose()}
  $doc=New-Object Xml.XmlDocument;$doc.XmlResolver=$null;$doc.LoadXml($text)
  $ns=New-Object Xml.XmlNamespaceManager($doc.NameTable);$ns.AddNamespace('p','http://schemas.openxmlformats.org/presentationml/2006/main');$ns.AddNamespace('a','http://schemas.openxmlformats.org/drawingml/2006/main')
  $outer=$doc.SelectSingleNode("//p:grpSp[p:nvGrpSpPr/p:cNvPr[@name='S05-E03']]",$ns)
  if($null -eq $outer){throw 'Outer group not found'}
  $inner=$doc.CreateElement('p','grpSp',$ns.LookupNamespace('p'))
  $nv=$doc.CreateElement('p','nvGrpSpPr',$ns.LookupNamespace('p'));[void]$inner.AppendChild($nv)
  $cn=$doc.CreateElement('p','cNvPr',$ns.LookupNamespace('p'));$cn.SetAttribute('id','1000');$cn.SetAttribute('name','S05-E04');$cn.SetAttribute('descr','UUID=00000000-0000-4000-8000-000000000504');[void]$nv.AppendChild($cn)
  foreach($name in @('cNvGrpSpPr','nvPr')){[void]$nv.AppendChild($doc.CreateElement('p',$name,$ns.LookupNamespace('p')))}
  $gp=$doc.CreateElement('p','grpSpPr',$ns.LookupNamespace('p'));[void]$inner.AppendChild($gp)
  $xf=$doc.CreateElement('a','xfrm',$ns.LookupNamespace('a'));[void]$gp.AppendChild($xf)
  foreach($name in @('off','ext','chOff','chExt')){$n=$doc.CreateElement('a',$name,$ns.LookupNamespace('a'));if($name -eq 'off' -or $name -eq 'chOff'){$n.SetAttribute('x',[string](498*12700));$n.SetAttribute('y',[string](150*12700))}else{$n.SetAttribute('cx',[string](405*12700));$n.SetAttribute('cy',[string](120*12700))};[void]$xf.AppendChild($n)}
  $one=$outer.SelectSingleNode("p:sp[p:nvSpPr/p:cNvPr[@name='S05-E05']]",$ns);$two=$outer.SelectSingleNode("p:sp[p:nvSpPr/p:cNvPr[@name='S05-E06']]",$ns)
  [void]$outer.InsertBefore($inner,$one);[void]$inner.AppendChild($one);[void]$inner.AppendChild($two)
  $entry.Delete();$entry=$zip.CreateEntry('ppt/slides/slide5.xml');$writer=[IO.StreamWriter]::new($entry.Open(),$utf8);try{$writer.Write($doc.OuterXml)}finally{$writer.Dispose()}
 }finally{$zip.Dispose()}
}
function Walk($items,$slide,$parent,$records){for($i=1;$i -le $items.Count;$i++){$s=$items.Item($i);$r=[ordered]@{slide_index=[int]$slide.SlideIndex;slide_id=[int]$slide.SlideID;slide_tag=(Tag $slide 'POC_SLIDE');parent=$parent;physical_id=[int]$s.Id;name=[string]$s.Name;type=[int]$s.Type;logical_tag=(Tag $s 'POC_ID');uuid_tag=(Tag $s 'POC_UUID');custom_uuid=[string]$s.AlternativeText;x=[Math]::Round($s.Left,3);y=[Math]::Round($s.Top,3);w=[Math]::Round($s.Width,3);h=[Math]::Round($s.Height,3);rotation=[Math]::Round($s.Rotation,3);z_order=[int]$s.ZOrderPosition;text='';font_size=$null;font_bold=$null;fill_rgb=$null;table=$null;chart=$null};if($s.HasTextFrame -eq -1){$r.text=([string]$s.TextFrame.TextRange.Text).Replace("`r","`n").TrimEnd([char[]]"`n");$r.font_size=[double]$s.TextFrame.TextRange.Font.Size;$r.font_bold=[int]$s.TextFrame.TextRange.Font.Bold};try{$r.fill_rgb=[int]$s.Fill.ForeColor.RGB}catch{};if($s.HasTable -eq -1){$rows=@();for($a=1;$a -le $s.Table.Rows.Count;$a++){$row=@();for($b=1;$b -le $s.Table.Columns.Count;$b++){$row+=[string]$s.Table.Cell($a,$b).Shape.TextFrame.TextRange.Text};$rows+=,@($row)};$r.table=$rows};if($s.HasChart -eq -1){$r.chart=[ordered]@{type=[int]$s.Chart.ChartType;series_count=[int]$s.Chart.SeriesCollection().Count}};[void]$records.Add($r);if($s.Type -eq 6){Walk $s.GroupItems $slide ([string]$s.Name) $records};Release $s}}
function Snapshot($d){$objects=New-Object Collections.ArrayList;$slides=@();for($i=1;$i -le $d.Slides.Count;$i++){$s=$d.Slides.Item($i);$slides+=,[ordered]@{index=$i;id=[int]$s.SlideID;name=[string]$s.Name;tag=(Tag $s 'POC_SLIDE')};Walk $s.Shapes $s $null $objects;Release $s};$ns='';try{$ns=Tag ($d.Slides.Item(1)) 'POC_DECK'}catch{};return [ordered]@{deck_namespace=$ns;slides=$slides;objects=@($objects.ToArray());recursive_count=$objects.Count}}
function PlainShape($slide,$o){
 $e=[int]$o.id.Substring(5,2);$x=48+225*(($e-3)%4);$y=150+155*[Math]::Floor(($e-3)/4);$w=180;$h=120
 if($e -eq 1){$x=48;$y=40;$w=864;$h=70};if($e -eq 2){$x=48;$y=496;$w=864;$h=28}
 if($o.kind -eq 'table'){$s=$slide.Shapes.AddTable(2,2,$x,$y,$w,$h);$s.Table.Cell(1,1).Shape.TextFrame.TextRange.Text='A';$s.Table.Cell(1,2).Shape.TextFrame.TextRange.Text='B';$s.Table.Cell(2,1).Shape.TextFrame.TextRange.Text='10';$s.Table.Cell(2,2).Shape.TextFrame.TextRange.Text='20'}
 elseif($o.kind -eq 'chart'){$s=$slide.Shapes.AddChart(51,$x,$y,$w,$h)}
 elseif($o.kind -eq 'text'){$s=$slide.Shapes.AddTextbox(1,$x,$y,$w,$h)}
 else{$s=$slide.Shapes.AddShape(1,$x,$y,$w,$h);$s.Fill.ForeColor.RGB=15790320;$s.Line.ForeColor.RGB=11184810}
 Stamp $s $o
 if($s.HasTextFrame -eq -1){$s.TextFrame.TextRange.Text=$o.text;$s.TextFrame.TextRange.Font.Name='Yu Gothic';$s.TextFrame.TextRange.Font.Size=18;$s.TextFrame.TextRange.Font.Color.RGB=0;if($e -eq 1){$s.TextFrame.TextRange.Font.Size=26};if($e -eq 2){$s.TextFrame.TextRange.Font.Size=12};$s.TextFrame.WordWrap=-1;$s.TextFrame.AutoSize=0}
 Release $s
}
$app=$null;$deck=$null;$owned=$false;$result=[ordered]@{success=$false;action=$Action;operation=$Operation;stage='start';before_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)}
try{
 if($result.before_pids.Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $created=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($created.Count -ne 1){throw 'Cannot prove single owned process'};$owned=$true;$result.owned_pids=$created
 if($Action -eq 'create'){
  $spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json;$deck=$app.Presentations.Add(-1);$deck.PageSetup.SlideWidth=960;$deck.PageSetup.SlideHeight=540
  # External document lineage plus repeated slide metadata, not CustomDocumentProperties.
  for($i=1;$i -le 8;$i++){$result.stage='slide '+$i;$slide=$deck.Slides.Add($i,12);$sid='S'+$i.ToString('00');$slide.Name=$sid;[void]$slide.Tags.Add('POC_SLIDE',('FX04-'+$sid));[void]$slide.Tags.Add('POC_DECK','FX04-BASE');$objects=@($spec.objects|Where-Object {$_.slide -eq $sid});foreach($o in $objects){if($o.kind -ne 'group'){PlainShape $slide $o}};if($i -eq 5){$g=$slide.Shapes.Range([object[]]@('S05-E05','S05-E06','S05-E07')).Group();Stamp $g ($objects|Where-Object {$_.id -eq 'S05-E03'});Release $g};Release $slide}
  $out=Join-Path $OutputDirectory 'FX04-seed.pptx';if(Test-Path -LiteralPath $out){throw 'seed exists'};$flat=Join-Path $OutputDirectory 'flat-seed.pptx';$deck.SaveAs($flat,24);$deck.Close();Release $deck;$nested=Join-Path $OutputDirectory 'nested-seed.pptx';NestXml $flat $nested;$deck=$app.Presentations.Open($nested,0,0,0);$deck.SaveAs($out,24);$deck.Close();Release $deck;$deck=$app.Presentations.Open($out,-1,0,0);$result.snapshot=AugmentPackage (Snapshot $deck) $out;$result.output=$out;$result.creation_method='COM native objects + OOXML nested group wrapper + native PowerPoint save/reopen'
  for($i=1;$i -le 8;$i++){$deck.Slides.Item($i).Export((Join-Path $OutputDirectory ('slide-'+$i+'.png')),'PNG',1920,1080)}
 }else{
  $deck=$app.Presentations.Open($InputFile,-1,0,0);$result.before=AugmentPackage (Snapshot $deck) $InputFile
  if($Action -eq 'fault' -or $Action -eq 'initialize'){
   $s=$deck.Slides.Item(1)
   if($Action -eq 'initialize'){$target=if($Operation -eq 'group'){$deck.Slides.Item(6).Shapes.Item('NEW_GROUP')}else{$s.Shapes.Item('NEW_OBJECT')};if((Tag $target 'POC_UUID') -or $target.AlternativeText -like 'UUID=*'){throw 'Refusing to replace existing identity'};[void]$target.Tags.Add('POC_ID','POC10-NEW');[void]$target.Tags.Add('POC_UUID','abcdef01-2345-4000-8000-000000090001');$target.AlternativeText='UUID=abcdef01-2345-4000-8000-000000090001'}
   elseif($Operation -eq 'missing_tags'){$target=$s.Shapes.Item('S01-E04');while($target.Tags.Count){$target.Tags.Delete($target.Tags.Name(1))}}
   elseif($Operation -eq 'missing_all_metadata'){$target=$s.Shapes.Item('S01-E04');while($target.Tags.Count){$target.Tags.Delete($target.Tags.Name(1))};$target.AlternativeText='';$target.Name='metadata removed'}
   elseif($Operation -eq 'duplicate_ids'){$a=$s.Shapes.Item('S01-E04');[void]$a.Tags.Add('POC_ID','s01-e04');$result.case_probe_requested='s01-e04';$result.case_probe_observed=Tag $a 'POC_ID';$b=$s.Shapes.Item('S01-E05');[void]$b.Tags.Add('POC_ID',(Tag $a 'POC_ID'));[void]$b.Tags.Add('POC_UUID',(Tag $a 'POC_UUID'));$b.AlternativeText=$a.AlternativeText}
   elseif($Operation -eq 'same_appearance_ambiguity'){$old=@();foreach($name in @('S01-E06','S01-E07')){$o=$s.Shapes.Item($name);$old+=,[ordered]@{x=$o.Left;y=$o.Top;w=$o.Width;h=$o.Height;text=$o.TextFrame.TextRange.Text};$o.Delete();Release $o};foreach($n in @(1,0)){$o=$s.Shapes.AddShape(1,$old[$n].x,$old[$n].y,$old[$n].w,$old[$n].h);$o.Name='Identical';$o.TextFrame.TextRange.Text=$old[$n].text;$o.Fill.ForeColor.RGB=15790320;Release $o}}
   elseif($Operation -eq 'ungroup_nested'){[void]$deck.Slides.Item(5).Shapes.Item('S05-E03').Ungroup();[void]$deck.Slides.Item(5).Shapes.Item('S05-E04').Ungroup()}
   else{throw 'unsupported fault operation'}
   $out=Join-Path $OutputDirectory 'output.pptx';if(Test-Path -LiteralPath $out){throw 'output exists'};$deck.SaveAs($out,24);$deck.Close();Release $deck;$deck=$app.Presentations.Open($out,-1,0,0);$result.output=$out
  }
  $result.snapshot=AugmentPackage (Snapshot $deck) $(if($Action -eq 'fault' -or $Action -eq 'initialize'){$out}else{$InputFile})
 }
 if($Action -eq 'inspect' -or $Action -eq 'initialize'){for($imageIndex=1;$imageIndex -le $deck.Slides.Count;$imageIndex++){$deck.Slides.Item($imageIndex).Export((Join-Path $OutputDirectory ('slide-'+$imageIndex+'.png')),'PNG',1920,1080)}}
 $result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{
 if($null -ne $deck){try{$deck.Saved=-1;$deck.Close();$result.presentation_closed=$true}catch{$result.close_error=$_.Exception.Message};Release $deck}
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$result.cleanup='quit_owned_empty_application'}else{$result.cleanup='preserved_other_presentations'}}catch{$result.cleanup_error=$_.Exception.Message};Release $app}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();WriteJson (Join-Path $OutputDirectory 'adapter-result.json') $result
}
if(!$result.success){exit 5}
