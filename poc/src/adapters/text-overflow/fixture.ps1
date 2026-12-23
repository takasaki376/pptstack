param([Parameter(Mandatory=$true)][string]$SpecFile,[Parameter(Mandatory=$true)][string]$OutputDirectory)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
function Json($p,$v){[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 45),$utf8)}
function Hash($p){$s=[Security.Cryptography.SHA256]::Create();$f=[IO.File]::OpenRead($p);try{return ([BitConverter]::ToString($s.ComputeHash($f))).Replace('-','').ToLower()}finally{$f.Dispose();$s.Dispose()}}
function Release($o){if($null -ne $o -and [Runtime.InteropServices.Marshal]::IsComObject($o)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o)}}
function Plain([string]$s){return $s.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n")}
function RectShape($sl,$name,$x,$y,$w,$h,$inner=$false){
 $o=$sl.Shapes.AddShape(1,[single]$x,[single]$y,[single]$w,[single]$h);$o.Name=$name
 $o.Fill.Visible=0;$o.Line.Visible=-1;$o.Line.Weight=0.65
 $o.Line.ForeColor.RGB=$(if($inner){10066329}else{7829367})
 if($inner){$o.Line.DashStyle=4}
 return ,$o
}
function Text($o,[string]$s,[single]$size,[string]$font,$r,[int]$orientation=1,[int]$wrap=-1,[bool]$bullet=$false){
 $tf=$o.TextFrame
 # Table cell TextFrames do not accept every textbox-specific setter.
 # Keep their native frame and verify its saved values instead of guessing.
 if($null -ne $r){
  $tf.Orientation=$orientation;$tf.WordWrap=$wrap;$tf.AutoSize=0
  $tf.MarginLeft=4;$tf.MarginRight=4;$tf.MarginTop=4;$tf.MarginBottom=4;$tf.VerticalAnchor=1
 }
 $tr=$tf.TextRange;$tr.Text=$s.Replace("`n","`r")
 $f=$tr.Font;$f.Name=$font;$f.NameFarEast=$font;$f.NameAscii=$font;$f.Size=$size;$f.Bold=0;$f.Italic=0;$f.Color.RGB=0
 $p=$tr.ParagraphFormat;$p.Alignment=1;$p.LineRuleWithin=-1;$p.SpaceWithin=1.0
 $p.LineRuleBefore=0;$p.SpaceBefore=0;$p.LineRuleAfter=0;$p.SpaceAfter=0
 $p.Bullet.Visible=$(if($bullet){-1}else{0})
 if($null -ne $r){$tf.AutoSize=0}
 if($null -ne $r){$o.Left=[single]$r.left;$o.Top=[single]$r.top;$o.Width=[single]$r.width;$o.Height=[single]$r.height}
 Release $p;Release $f;Release $tr;Release $tf
}
function AddText($sl,$name,$s,$r,$size=18,$font='Yu Gothic',$ori=1,$wrap=-1,$bullet=$false){
 $o=$sl.Shapes.AddTextbox(1,[single]$r.left,[single]$r.top,[single]$r.width,[single]$r.height);$o.Name=$name
 Text $o $s $size $font $r $ori $wrap $bullet
 return ,$o
}
function FindTarget($sl,$c){
 if($c.kind -eq 'group'){
  $g=$sl.Shapes.Item($c.region_id+'-group')
  for($i=1;$i -le $g.GroupItems.Count;$i++){if($g.GroupItems.Item($i).Name -eq ($c.region_id+'-target')){return ,$g.GroupItems.Item($i)}}
  throw 'group target missing'
 }
 if($c.kind -eq 'table'){return ,$sl.Shapes.Item($c.region_id+'-table').Table.Cell(1,1).Shape}
 return ,$sl.Shapes.Item($c.region_id+'-target')
}
function Observe($sl,$c){
 $o=FindTarget $sl $c;$tr=$o.TextFrame.TextRange;$p=$tr.ParagraphFormat;$tf=$o.TextFrame;$f=$tr.Font
 $parentId=$null
 if($c.kind -eq 'table'){$parentId=$sl.Shapes.Item($c.region_id+'-table').Id}
 if($c.kind -eq 'group'){$parentId=$sl.Shapes.Item($c.region_id+'-group').Id}
 $row=[ordered]@{region_id=$c.region_id;slide_index=[int]$c.slide;slide_id=[int]$sl.SlideID;shape_id=[int]$o.Id;parent_shape_id=$parentId;cell=$(if($c.kind -eq 'table'){@{row=1;col=1}}else{$null});text=(Plain $tr.Text);font_name=[string]$f.Name;font_far_east=[string]$f.NameFarEast;font_size=[double]$f.Size;left=[double]$o.Left;top=[double]$o.Top;width=[double]$o.Width;height=[double]$o.Height;rotation=[double]$o.Rotation;orientation=[int]$tf.Orientation;wordwrap=[int]$tf.WordWrap;autosize=[int]$tf.AutoSize;space_within=[double]$p.SpaceWithin;line_rule_within=[int]$p.LineRuleWithin;bound=@{left=[double]$tr.BoundLeft;top=[double]$tr.BoundTop;width=[double]$tr.BoundWidth;height=[double]$tr.BoundHeight}}
 Release $f;Release $tf;Release $p;Release $tr;Release $o
 return $row
}
$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
if($before.Count){throw 'Existing PowerPoint detected; refusing to attach'}
if(Test-Path -LiteralPath $OutputDirectory){throw 'output directory already exists'}
$spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json
$baseline=[IO.Path]::GetFullPath($spec.baseline)
$baseHash=Hash $baseline
if($baseHash -ne $spec.baseline_sha256){throw 'baseline hash mismatch'}
New-Item -ItemType Directory -Path $OutputDirectory|Out-Null
[IO.File]::Copy($PSCommandPath,(Join-Path $OutputDirectory 'executed-fixture.ps1'))
$app=$null;$pres=$null;$own=$false
$result=[ordered]@{success=$false;action=$spec.action;input_sha256=(Hash $SpecFile);code_sha256=(Hash $PSCommandPath);baseline_sha256_before=$baseHash;before_pids=$before;created_pids=@();observations=@();error=$null}
try{
 Copy-Item -LiteralPath $baseline -Destination (Join-Path $OutputDirectory 'working.pptx')
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=1
 $created=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$before -notcontains $_.Id}|Select-Object -ExpandProperty Id)
 $result.created_pids=$created;$own=$created.Count -eq 1;if(!$own){throw 'PowerPoint ownership ambiguous'}
 $pres=$app.Presentations.Open((Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'working.pptx'),0,0,0)
 for($i=$pres.Slides.Count;$i -ge 1;$i--){$pres.Slides.Item($i).Delete()}
 if($spec.action -eq 'calibrate'){
  $sl=$pres.Slides.Add(1,12);$r=@{left=80;top=100;width=500;height=100}
  $o=AddText $sl 'calibration-target' $spec.text $r 18 'Yu Gothic'
  $bound=$o.TextFrame.TextRange
  $result.calibration=@{text=$spec.text;font='Yu Gothic';font_size=18;bound_height=[double]$bound.BoundHeight;bound_width=[double]$bound.BoundWidth;space_within=[double]$bound.ParagraphFormat.SpaceWithin;line_rule_within=[int]$bound.ParagraphFormat.LineRuleWithin;frame_height=[double]$o.Height}
  Release $bound;Release $o;Release $sl
 }else{
  $count=[int](($spec.cases|Measure-Object -Property slide -Maximum).Maximum)
  for($i=1;$i -le $count;$i++){
   $sl=$pres.Slides.Add($i,12);$sl.Name=('FX08-'+$i)
   $title=AddText $sl ('page-'+$i) ("文字表示の確認 {0}/{1}" -f $i,$count) @{left=24;top=8;width=900;height=40} 20
   Release $title;Release $sl
  }
  foreach($c in $spec.cases){
   $sl=$pres.Slides.Item([int]$c.slide);$r=$c.rect
   $lab=AddText $sl ($c.region_id+'-label') ($c.region_id+'  '+$c.display_kind) @{left=$c.panel_left;top=$c.panel_top;width=440;height=30} 13
   Release $lab
   if($c.kind -eq 'table'){
    $table=$sl.Shapes.AddTable(2,2,[single]$r.left,[single]$r.top,[single]$r.width,[single]$r.height);$table.Name=$c.region_id+'-table'
    for($a=1;$a -le 2;$a++){for($b=1;$b -le 2;$b++){
     $cell=$table.Table.Cell($a,$b).Shape
     $s=$(if($a -eq 1 -and $b -eq 1){$c.creation_text}else{"項目 $a-$b"})
     Text $cell $s 18 'Yu Gothic' $null
     Release $cell
    }}
    $table.Table.Rows.Item(1).Height=[single]($r.height/2);$table.Table.Rows.Item(2).Height=[single]($r.height/2)
    Release $table
   }else{
    $o=AddText $sl ($c.region_id+'-target') $c.creation_text $r 18 $c.font_name ([int]$c.orientation) ([int]$c.wordwrap) ([bool]$c.bullet)
    $o.Line.Visible=-1;$o.Line.ForeColor.RGB=7829367;$o.Line.Weight=0.65
    if($c.kind -eq 'group'){
     $bg=RectShape $sl ($c.region_id+'-background') $r.left $r.top $r.width $r.height
     [object[]]$names=@([string]$bg.Name,[string]$o.Name)
     $range=$sl.Shapes.Range($names);$g=$range.Group();$g.Name=$c.region_id+'-group'
     Release $g;Release $range;Release $bg
    }else{$o.Rotation=[single]$c.rotation}
    Release $o
    if($r.width -gt 8 -and $r.height -gt 8){
     $guide=RectShape $sl ($c.region_id+'-inner-guide') ($r.left+4) ($r.top+4) ($r.width-8) ($r.height-8) $true
     $guide.Rotation=[single]$c.rotation;Release $guide
    }
   }
   $sl.SlideShowTransition.AdvanceOnTime=0;$sl.SlideShowTransition.AdvanceOnClick=-1
   Release $sl
  }
 }
 $source=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'source.pptx'
 $pres.SaveAs($source,24);$pres.Close();Release $pres;$pres=$null
 $pres=$app.Presentations.Open($source,-1,0,0)
 $result.reopened=$true;$result.slide_count=$pres.Slides.Count
 if($spec.action -eq 'calibrate'){
  $cs=$pres.Slides.Item(1).Shapes.Item('calibration-target');$ct=$cs.TextFrame.TextRange
  $result.calibration_after=@{text=(Plain $ct.Text);bound_height=[double]$ct.BoundHeight;bound_width=[double]$ct.BoundWidth;space_within=[double]$ct.ParagraphFormat.SpaceWithin;line_rule_within=[int]$ct.ParagraphFormat.LineRuleWithin;frame_height=[double]$cs.Height;font_size=[double]$ct.Font.Size}
  Release $ct;Release $cs
 }
 New-Item -ItemType Directory -Path (Join-Path $OutputDirectory 'png')|Out-Null
 for($i=1;$i -le $pres.Slides.Count;$i++){$sl=$pres.Slides.Item($i);$sl.Export((Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) ('png/slide-{0:D3}.png' -f $i)),'PNG',1920,1080);Release $sl}
 if($spec.action -ne 'calibrate'){
  foreach($c in $spec.cases){$sl=$pres.Slides.Item([int]$c.slide);$result.observations+=,(Observe $sl $c);Release $sl}
 }
 $result.source_sha256=Hash $source;$result.success=$true
}catch{$result.error=$_.Exception.Message;$result.stack=$_.ScriptStackTrace;$result.hresult=$_.Exception.HResult}
finally{
 if($null -ne $pres){try{$pres.Saved=-1;$pres.Close()}catch{};Release $pres;$pres=$null}
 if($null -ne $app){try{if($own -and $app.Presentations.Count -eq 0){$app.Quit();$result.cleanup='quit_owned_empty_application'}else{$result.cleanup='left_open_unowned_or_nonempty'}}catch{$result.cleanup_error=$_.Exception.Message};Release $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers()
 $result.baseline_sha256_after=Hash $baseline
 Json (Join-Path $OutputDirectory 'generation.json') $result
}
if($result.success){exit 0}else{exit 5}
