param([string]$SpecFile,[string]$CasesFile,[string]$RunId,[string]$CaseId)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$casesDoc=[IO.File]::ReadAllText([IO.Path]::GetFullPath($CasesFile),$utf8)|ConvertFrom-Json
$runRoot=[IO.Path]::GetFullPath("poc/runs/$RunId/PoC05")
$app=$null;$owned=$false;$srcA=$null;$srcB=$null;$run=[ordered]@{success=$false;run_id=$RunId;cases=@();failed=@();external_navigation=$false}
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function WriteJson($p,$v){if(Test-Path -LiteralPath $p){throw "Preserve existing $p"};[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 80),$utf8)}
function PptRgb($v){if($v -is [int] -or $v -is [long]){return [int]$v};$h=[string]$v;$h=$h.TrimStart('#');if($h.Length -ne 6){throw "Bad RGB $v"};$r=[Convert]::ToInt32($h.Substring(0,2),16);$g=[Convert]::ToInt32($h.Substring(2,2),16);$b=[Convert]::ToInt32($h.Substring(4,2),16);return ($b*65536)+($g*256)+$r}
function ClearBase($s,$ops){for($i=$s.Shapes.Count;$i -ge 1;$i--){$q=$s.Shapes.Item($i);$name=[string]$q.Name;if($name -eq 'FIXED_PAGE'){Release $q;continue};if($q.Type -eq 14 -and $q.HasTextFrame -eq -1 -and [string]::IsNullOrEmpty([string]$q.TextFrame.TextRange.Text)){$ops+=,"delete_empty_placeholder:$name";$q.Delete()}else{Release $q;throw "Unexpected destination base shape $name"};Release $q}}
function TransferNames($slide){$names=@();for($i=1;$i -le $slide.Shapes.Count;$i++){$q=$slide.Shapes.Item($i);if([string]$q.Name -ne 'FIXED_PAGE'){$names+=[string]$q.Name};Release $q};return ,$names}
function CopyTransfer($srcSlide,$dstSlide){$names=TransferNames $srcSlide;if($names.Count -eq 0){throw 'No transfer shapes'};$range=$srcSlide.Shapes.Range([object[]]$names);$range.Copy();Start-Sleep -Milliseconds 150;$pasted=$dstSlide.Shapes.Paste();Release $pasted;Release $range;return $names}
function FindSlide($deck,$name){for($i=1;$i -le $deck.Slides.Count;$i++){$s=$deck.Slides.Item($i);if([string]$s.Name -eq $name){return $s};Release $s};return $null}
function GetNotesText($slide){$txt='';for($i=1;$i -le $slide.NotesPage.Shapes.Count;$i++){$n=$slide.NotesPage.Shapes.Item($i);if($n.Type -eq 14 -and $n.PlaceholderFormat.Type -eq 2){$txt=([string]$n.TextFrame.TextRange.Text).Replace("`r","`n")};Release $n};return $txt}
function SetNotesText($slide,$txt){for($i=1;$i -le $slide.NotesPage.Shapes.Count;$i++){$n=$slide.NotesPage.Shapes.Item($i);if($n.Type -eq 14 -and $n.PlaceholderFormat.Type -eq 2){$n.TextFrame.TextRange.Text=$txt};Release $n}}
function AddText($s,$name,$text,$g,$size,$color){$q=$s.Shapes.AddTextbox(1,$g.x,$g.y,$g.w,$g.h);$q.Name=$name;try{$q.TextFrame.AutoSize=0}catch{};$q.TextFrame.WordWrap=-1;$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=$size;$q.TextFrame.TextRange.Font.Color.RGB=$color;return $q}
function AddNode($s,$name,$text,$g,$fill,$color){$q=$s.Shapes.AddShape(1,$g.x,$g.y,$g.w,$g.h);$q.Name=$name;$q.Fill.ForeColor.RGB=$fill;try{$q.TextFrame.AutoSize=0}catch{};$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=20;$q.TextFrame.TextRange.Font.Color.RGB=$color;return $q}
function AddEdge($s,$ga,$gb,$fill){$edge=$s.Shapes.AddConnector(1,($ga.x+$ga.w),($ga.y+$ga.h/2),$gb.x,($gb.y+$gb.h/2));$edge.Name='EDGE';$na=$s.Shapes.Item('NODE_A');$nb=$s.Shapes.Item('NODE_B');$edge.ConnectorFormat.BeginConnect($na,4);$edge.ConnectorFormat.EndConnect($nb,2);$edge.Line.EndArrowheadStyle=3;$edge.Line.ForeColor.RGB=$fill;Release $edge;Release $na;Release $nb}
function AddTableStyled($s,$g,$accent){$q=$s.Shapes.AddTable(4,3,$g.x,$g.y,$g.w,$g.h);$q.Name='TABLE';$t=$q.Table;$t.Cell(1,1).Merge($t.Cell(1,3));$h=$t.Cell(1,1).Shape;$h.TextFrame.TextRange.Text=[string]$spec.content.table.merged_header;$h.Fill.ForeColor.RGB=$accent;$h.TextFrame.TextRange.Font.Name='Yu Gothic';$h.TextFrame.TextRange.Font.Size=14;$h.TextFrame.TextRange.Font.Color.RGB=16777215;Release $h;$vals=@($spec.content.table.rows);for($row=2;$row -le 4;$row++){for($col=1;$col -le 3;$col++){$cell=$t.Cell($row,$col).Shape;$cell.TextFrame.TextRange.Text=[string]$vals[$row-2][$col-1];$cell.Fill.ForeColor.RGB=16777215;$cell.TextFrame.TextRange.Font.Name='Yu Gothic';$cell.TextFrame.TextRange.Font.Size=14;$cell.TextFrame.TextRange.Font.Color.RGB=0;Release $cell}};Release $t;Release $q}
function CopyChart($srcSlide,$dstSlide,$g){$srcShape=$null;for($i=1;$i -le $srcSlide.Shapes.Count;$i++){$t=$srcSlide.Shapes.Item($i);if($t.HasChart -eq -1){$srcShape=$t;break};Release $t};if($null -eq $srcShape){throw 'Source chart missing'};$srcShape.Copy();Start-Sleep -Milliseconds 150;$pasted=$dstSlide.Shapes.Paste();Release $pasted;$done=$false;for($i=1;$i -le $dstSlide.Shapes.Count;$i++){$t=$dstSlide.Shapes.Item($i);if($t.HasChart -eq -1){$t.Name='CHART';$t.Left=$g.x;$t.Top=$g.y;$t.Width=$g.w;$t.Height=$g.h;$done=$true;Release $t;break};Release $t};Release $srcShape;if(!$done){throw 'Pasted chart not found'}}
function GetKeepPlan($dstSlide,$W,$H,$spec){$ur=$spec.keep_policy.usable_rect_normalized;$usable=@{x=$ur.x*$W;y=$ur.y*$H;w=$ur.w*$W;h=$ur.h*$H};$minx=[double]::MaxValue;$miny=[double]::MaxValue;$maxx=[double]::MinValue;$maxy=[double]::MinValue;$count=0;for($i=1;$i -le $dstSlide.Shapes.Count;$i++){$q=$dstSlide.Shapes.Item($i);if([string]$q.Name -eq 'FIXED_PAGE'){Release $q;continue};$count++;$x=[double]$q.Left;$y=[double]$q.Top;$sw=[double]$q.Width;$sh=[double]$q.Height;if($x -lt $minx){$minx=$x};if($y -lt $miny){$miny=$y};if(($x+$sw) -gt $maxx){$maxx=$x+$sw};if(($y+$sh) -gt $maxy){$maxy=$y+$sh};Release $q};if($count -eq 0){throw 'No pasted shapes'};$bb=@{x=$minx;y=$miny;w=$maxx-$minx;h=$maxy-$miny};$scale=[math]::Min($usable.w/$bb.w,$usable.h/$bb.h);return @{W=$W;H=$H;usable=$usable;bb=$bb;scale=$scale}}
function ApplyKeep($dstSlide,$plan){
 $overflow=@()
 for($i=1;$i -le $dstSlide.Shapes.Count;$i++){
  $q=$dstSlide.Shapes.Item($i)
  $name=[string]$q.Name
  if($name -eq 'FIXED_PAGE'){Release $q;continue}
  if($q.Connector -eq -1){Release $q;continue}
  $x=[double]$q.Left;$y=[double]$q.Top;$sw=[double]$q.Width;$sh=[double]$q.Height
  $nx=$plan.usable.x+($x-$plan.bb.x)*$plan.scale
  $ny=$plan.usable.y+($y-$plan.bb.y)*$plan.scale
  $nw=$sw*$plan.scale;$nh=$sh*$plan.scale
  if($nx -lt -0.01 -or $ny -lt -0.01 -or ($nx+$nw) -gt ($plan.W+0.01) -or ($ny+$nh) -gt ($plan.H+0.01)){$overflow+=("$name x=$x y=$y w=$sw h=$sh -> nx=$([math]::Round($nx,2)) ny=$([math]::Round($ny,2)) nw=$([math]::Round($nw,2)) nh=$([math]::Round($nh,2))")}
  $q.Left=[math]::Round($nx,4);$q.Top=[math]::Round($ny,4);$q.Width=[math]::Round($nw,4);$q.Height=[math]::Round($nh,4)
  Release $q
 }
 if($overflow.Count){throw ("KEEP overflow: "+($overflow -join ' | ')+" || plan scale="+[math]::Round($plan.scale,4)+" bb="+($plan.bb.x)+","+($plan.bb.y)+","+($plan.bb.w)+","+($plan.bb.h)+" usable="+($plan.usable.x)+","+($plan.usable.y)+","+($plan.usable.w)+","+($plan.usable.h)+" W="+$plan.W+" H="+$plan.H)}
}
function GetAdaptGeom($kind,$W,$H){$title=$spec.adapt_policy.regions_normalized.title;$content=$spec.adapt_policy.regions_normalized.content;$t=@{x=$title.x*$W;y=$title.y*$H;w=$title.w*$W;h=$title.h*$H};$c=@{x=$content.x*$W;y=$content.y*$H;w=$content.w*$W;h=$content.h*$H};$g=@{CASE_TITLE=$t};$kr=$spec.adapt_policy.kind_regions_normalized;if($kind -eq 'TABLE'){$g.TABLE=$c}elseif($kind -eq 'CHART'){$g.CHART=$c}elseif($kind -eq 'COMPARE'){$g.NODE_A=@{x=$kr.COMPARE.NODE_A.x*$W;y=$kr.COMPARE.NODE_A.y*$H;w=$kr.COMPARE.NODE_A.w*$W;h=$kr.COMPARE.NODE_A.h*$H};$g.NODE_B=@{x=$kr.COMPARE.NODE_B.x*$W;y=$kr.COMPARE.NODE_B.y*$H;w=$kr.COMPARE.NODE_B.w*$W;h=$kr.COMPARE.NODE_B.h*$H};$g.EDGE=$kr.COMPARE.EDGE}elseif($kind -eq 'LOGO'){$imgW=$kr.LOGO.LOGO_IMG.width_fraction_of_slide*$W;$imgH=$imgW/$kr.LOGO.LOGO_IMG.aspect;$cx=$c.x+$c.w/2;$cy=$c.y+$c.h/2;$g.LOGO_IMG=@{x=$cx-$imgW/2;y=$cy-$imgH/2;w=$imgW;h=$imgH};$nr=$kr.LOGO.LOGO_NOTE;$g.LOGO_NOTE=@{x=$nr.x*$W;y=$nr.y*$H;w=$nr.w*$W;h=$nr.h*$H}}else{throw "Unknown kind $kind"};return $g}
function AdaptOverflow($slide,$kind,$W,$H){$bad=@();for($i=1;$i -le $slide.Shapes.Count;$i++){$q=$slide.Shapes.Item($i);$name=[string]$q.Name;if($name -eq 'FIXED_PAGE'){Release $q;continue};$x=[double]$q.Left;$y=[double]$q.Top;$sw=[double]$q.Width;$sh=[double]$q.Height;if($x -lt -0.01 -or $y -lt -0.01 -or ($x+$sw) -gt ($W+0.01) -or ($y+$sh) -gt ($H+0.01) -or ($y+$sh) -gt (0.92*$H+0.01)){$bad+=$name};Release $q};if($bad.Count){throw "ADAPT overflow: $($bad -join ',')}"}}
function Invoke-Case($c){
 $id=$c.id;$dir=Join-Path $runRoot $id;[void][IO.Directory]::CreateDirectory($dir)
 $working=Join-Path $dir 'working.pptx';$output=Join-Path $dir 'output.pptx';$snapPath=Join-Path $dir 'snapshot.json';$png=Join-Path $dir 'slide-1.png';$opsPath=Join-Path $dir 'operations.json';$resPath=Join-Path $dir 'result.json'
 foreach($p in @($working,$output,$snapPath,$png,$opsPath,$resPath)){if(Test-Path -LiteralPath $p){throw "Preserve existing $p"}}
 Copy-Item -LiteralPath ([IO.Path]::GetFullPath("poc/fixtures/FX02/$($c.target).pptx")) -Destination $working
 $ops=@("copy FX02 $($c.target) template to working.pptx")
 $dstDeck=$null
 try{
  $srcDeck=if($c.source -eq 'A'){$srcA}else{$srcB}
  $srcSlide=FindSlide $srcDeck $c.source_slide_name;if($null -eq $srcSlide){throw 'Source slide not found'}
  $allowed=@('CASE_TITLE','TABLE','CHART','NODE_A','NODE_B','EDGE','LOGO_IMG','LOGO_NOTE')
  $srcNames=TransferNames $srcSlide;$unknown=@($srcNames|Where-Object {$_ -notin $allowed});if($unknown.Count){throw "Unknown transfer shape(s): $($unknown -join ',')"}
  $dstDeck=$app.Presentations.Open($working,0,0,-1)
  $ps=$dstDeck.PageSetup;$W=[double]$ps.SlideWidth;$H=[double]$ps.SlideHeight;Release $ps;$ops+=("destination slide size W=$W H=$H")
  while($dstDeck.Slides.Count -gt 1){$dstDeck.Slides.Item($dstDeck.Slides.Count).Delete()}
  $ops+='keep destination slide1; delete slides 2..6'
  $dst=$dstDeck.Slides.Item(1);ClearBase $dst $ops
  if($c.policy -eq 'KEEP'){
   $names=CopyTransfer $srcSlide $dst;$ops+=("copy transfer shapes: "+($names -join ','))
   $plan=GetKeepPlan $dst $W $H $spec;$ops+=("uniform scale {0} into usable rect {1},{2} {3}x{4}" -f [math]::Round($plan.scale,6),[math]::Round($plan.usable.x,3),[math]::Round($plan.usable.y,3),[math]::Round($plan.usable.w,3),[math]::Round($plan.usable.h,3))
   ApplyKeep $dst $plan;$ops+='applied KEEP geometry; connectors left attached to moved nodes'
  }else{
   $g=GetAdaptGeom $c.kind $W $H
   $accent=PptRgb $spec.adapt_policy.attribute_conversion.colors.node_fill.hex;$black=PptRgb '000000';$white=PptRgb 'FFFFFF'
   $q=AddText $dst 'CASE_TITLE' ([string]$spec.content.titles.($c.kind)) $g.CASE_TITLE 24 $accent;Release $q
   if($c.kind -eq 'TABLE'){AddTableStyled $dst $g.TABLE $accent|Out-Null;$ops+='created adapted TABLE in content region'}
   elseif($c.kind -eq 'CHART'){CopyChart $srcSlide $dst $g.CHART;$ops+='copied native CHART with embedded workbook into content region'}
   elseif($c.kind -eq 'COMPARE'){$q=AddNode $dst 'NODE_A' ([string]$spec.content.compare.node_a.text) $g.NODE_A $accent $black;Release $q;$q=AddNode $dst 'NODE_B' ([string]$spec.content.compare.node_b.text) $g.NODE_B $accent $black;Release $q;AddEdge $dst $g.NODE_A $g.NODE_B $accent;$ops+='created adapted COMPARE nodes/connector'}
   elseif($c.kind -eq 'LOGO'){$logo=[IO.Path]::GetFullPath($spec.logo.file);$q=$dst.Shapes.AddPicture($logo,0,-1,$g.LOGO_IMG.x,$g.LOGO_IMG.y,$g.LOGO_IMG.w,$g.LOGO_IMG.h);$q.Name='LOGO_IMG';Release $q;$q=AddText $dst 'LOGO_NOTE' ([string]$spec.content.logo.note_text) $g.LOGO_NOTE 16 $black;Release $q;$ops+='created adapted LOGO image/note'}
   AdaptOverflow $dst $c.kind $W $H;$ops+='ADAPT geometry within slide and outside fixed footer band'
  }
  $notesText=GetNotesText $srcSlide;SetNotesText $dst $notesText;$ops+=("transferred slide notes verbatim ("+$notesText.Length+" chars)")
  $dstDeck.SaveAs($output,24);$dstDeck.Close();ReuseRelease $dstDeck;$dstDeck=$null
  $dstDeck=$app.Presentations.Open($output,-1,0,-1)
  $snap=ReuseSnapshot $dstDeck;WriteJson $snapPath $snap
  $exportH=[int][math]::Round(1920*($c.target_size[1]/$c.target_size[0]));$dstDeck.Slides.Item(1).Export($png,'PNG',1920,$exportH)
  $dstDeck.Close();ReuseRelease $dstDeck;$dstDeck=$null
  WriteJson $opsPath ([ordered]@{case_id=$id;policy=$c.policy;kind=$c.kind;operations=$ops})
  WriteJson $resPath ([ordered]@{success=$true;case_id=$id;route=$c.route;policy=$c.policy;kind=$c.kind;source=$c.source;target=$c.target;output=$output;png=$png;snapshot=$snapPath;output_sha256=(Get-FileHash -LiteralPath $output -Algorithm SHA256).Hash.ToLower();png_sha256=(Get-FileHash -LiteralPath $png -Algorithm SHA256).Hash.ToLower()})
  return [ordered]@{id=$id;success=$true;output=$output;png=$png}
 }catch{
  if($null -ne $dstDeck){try{$dstDeck.Saved=-1;$dstDeck.Close()}catch{};ReuseRelease $dstDeck}
  if(!(Test-Path -LiteralPath $opsPath)){WriteJson $opsPath ([ordered]@{case_id=$id;policy=$c.policy;kind=$c.kind;operations=$ops;error=$_.Exception.Message})}
  WriteJson $resPath ([ordered]@{success=$false;case_id=$id;route=$c.route;policy=$c.policy;kind=$c.kind;source=$c.source;target=$c.target;error=$_.Exception.Message;position=$_.InvocationInfo.PositionMessage})
  return [ordered]@{id=$id;success=$false;error=$_.Exception.Message}
 }finally{ReuseRelease $srcSlide}
}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership not established'};$owned=$true
 $srcA=$app.Presentations.Open([IO.Path]::GetFullPath($spec.sources.A.path),-1,0,0)
 $srcB=$app.Presentations.Open([IO.Path]::GetFullPath($spec.sources.B.path),-1,0,0)
 $selected=@($casesDoc.cases);if($CaseId){$selected=@($selected|Where-Object {$_.id -eq $CaseId});if($selected.Count -ne 1){throw "CaseId not found $CaseId"}}
 foreach($c in $selected){$res=Invoke-Case $c;$run.cases+=,$res;if(!$res.success){$run.failed+=,$c.id}}
 foreach($d in @($srcA,$srcB)){if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d}}
 $run.success=($run.failed.Count -eq 0);$run.executed=$selected.Count
}catch{$run.error=$_.Exception.Message;$run.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $runRoot 'run-result.json'),($run|ConvertTo-Json -Depth 80),$utf8)}
if($run.error){exit 5}
