param(
 [Parameter(Mandatory=$true)][string]$OutputDirectory,
 [Parameter(Mandatory=$true)][string]$ResponseFile
)
$ErrorActionPreference='Stop'
$utf8=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=$utf8
function Write-JsonFile($file,$value){[IO.File]::WriteAllText($file,($value|ConvertTo-Json -Depth 40),$utf8)}
function Get-Sha256([string]$path){
 $sha=[System.Security.Cryptography.SHA256]::Create()
 $fs=[IO.File]::OpenRead($path)
 try{$bytes=$sha.ComputeHash($fs);return ([BitConverter]::ToString($bytes)).Replace('-','').ToLower()}finally{$fs.Dispose();$sha.Dispose()}
}
function Release-Com($value){if($null -ne $value -and [Runtime.InteropServices.Marshal]::IsComObject($value)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($value)}}
function Normalize-Text([string]$text){if($null -eq $text){return ''};return $text.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n").Replace([string][char]12,"`n").TrimEnd("`r","`n")}
function Get-Prop($obj,$name){
 if($null -eq $obj){return @{ok=$false;error='null_object'}}
 try{return @{ok=$true;value=$obj.$name}}catch{return @{ok=$false;error=$_.Exception.Message}}
}
function Read-FontProps($tr){
 $font=$null
 try{$font=$tr.Font}catch{return [ordered]@{_error='Font_access_failed'}}
 $f=[ordered]@{}
 foreach($p in @('Name','NameAscii','NameFarEast','NameOther','NameComplexScript','Size','Bold','Italic')){
  $r=Get-Prop $font $p
  $f[$p]=$(if($r.ok){$r.value}else{'ERR:'+$r.error})
 }
 return $f
}
function Read-Paragraph($tr){
 $pf=$null
 try{$pf=$tr.ParagraphFormat}catch{return [ordered]@{_error='ParagraphFormat_access_failed'}}
 $o=[ordered]@{}
 foreach($p in @('Alignment','SpaceWithin','LineRuleWithin','SpaceBefore','LineRuleBefore','SpaceAfter','LineRuleAfter')){
  $r=Get-Prop $pf $p
  $o[$p]=$(if($r.ok){$r.value}else{'ERR:'+$r.error})
 }
 Release-Com $pf
 return $o
}
function Read-Frame($shape){
 $tf=$null
 try{$tf=$shape.TextFrame}catch{return [ordered]@{_error='TextFrame_access_failed'}}
 $o=[ordered]@{}
 foreach($p in @('WordWrap','AutoSize','MarginLeft','MarginRight','MarginTop','MarginBottom','Orientation','VerticalAnchor')){
  $r=Get-Prop $tf $p
  $o[$p]=$(if($r.ok){$r.value}else{'ERR:'+$r.error})
 }
 $tf2=$null
 try{$tf2=$shape.TextFrame2;$o['TextFrame2_Orientation']=Get-Prop $tf2 'Orientation'}catch{$o['TextFrame2_Orientation']=@{ok=$false;error=$_.Exception.Message}}
 return $o
}
function Read-Bound($tr,$shape){
 $o=[ordered]@{}
 foreach($p in @('BoundLeft','BoundTop','BoundWidth','BoundHeight')){
  $r=Get-Prop $tr $p
  $o[$p]=$(if($r.ok){$r.value}else{'ERR:'+$r.error})
 }
 $rb=[ordered]@{attempts=@()}
 foreach($kind in @('TextRange','TextRange2')){
  try{
   if($kind -eq 'TextRange'){$t=$tr}else{$t=$shape.TextFrame2.TextRange}
   $x1=[double]0;$y1=[double]0;$x2=[double]0;$y2=[double]0;$x3=[double]0;$y3=[double]0;$x4=[double]0;$y4=[double]0
   $t.RotatedBounds([ref]$x1,[ref]$y1,[ref]$x2,[ref]$y2,[ref]$x3,[ref]$y3,[ref]$x4,[ref]$y4)
   $rb.attempts+=,[ordered]@{kind=$kind;ok=$true;x1=$x1;y1=$y1;x2=$x2;y2=$y2;x3=$x3;y3=$y3;x4=$x4;y4=$y4}
  }catch{
   $rb.attempts+=,[ordered]@{kind=$kind;ok=$false;error=$_.Exception.Message}
  }
 }
 foreach($k in $o.Keys){$rb[$k]=$o[$k]}
 return $rb
}

$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
$app=$null;$deck=$null;$deck2=$null;$owned=$false
$probe=[ordered]@{schema_version='0.1';kind='capability-probe';created_at=(Get-Date).ToString('o');before_powerpoint_pids=$before;owned_process_ids=@();probes=[ordered]@{};save_reopen=[ordered]@{};unsupported=@();errors=@()}
try{
 if($before.Count -gt 0){throw "PowerPoint already running; refusing to attach: $($before -join ',')"}
 New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
 $app=New-Object -ComObject PowerPoint.Application
 $app.Visible=-1
 $app.DisplayAlerts=1
 $probe.display_alerts_readback=Get-Prop $app 'DisplayAlerts'
 $probe.visible_readback=Get-Prop $app 'Visible'
 $created=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$before -notcontains $_.Id}|Select-Object -ExpandProperty Id)
 $owned=$created.Count -eq 1
 $probe.owned_process_ids=$created
 if(!$owned){throw "Could not prove ownership of exactly one PowerPoint process: $($created -join ',')"}
 Write-JsonFile (Join-Path $OutputDirectory 'process-lease.json') ([ordered]@{before_pids=$before;created_pids=$created;owned=$owned})
 $deck=$app.Presentations.Add(-1)
 $deck.PageSetup.SlideWidth=960
 $deck.PageSetup.SlideHeight=540
 $slide=$deck.Slides.Add(1,12)
 $slide.Name='probe'

 # p1 horizontal textbox with full readback
 try{
  $sh=$slide.Shapes.AddTextbox(1,100,100,300,60)
  $sh.Name='PROBE-H'
  $tf=$sh.TextFrame
  $tf.WordWrap=-1;$tf.AutoSize=0
  $tf.MarginLeft=4;$tf.MarginRight=4;$tf.MarginTop=4;$tf.MarginBottom=4
  $tf.Orientation=1
  try{$tf.VerticalAnchor=1}catch{}
  $tr=$tf.TextRange
  $tr.Text="能力確認 横書き ABC123`r2行目"
  $tr.Font.Name='Yu Gothic'
  try{$tr.Font.NameFarEast='Yu Gothic'}catch{}
  try{$tr.Font.NameAscii='Yu Gothic'}catch{}
  $tr.Font.Size=18
  $tr.Font.Bold=0;$tr.Font.Italic=0
  $pf=$tr.ParagraphFormat;$pf.Alignment=1;$pf.SpaceWithin=1.0;$pf.LineRuleWithin=-1;$pf.SpaceBefore=0;$pf.LineRuleBefore=0;$pf.SpaceAfter=0;$pf.LineRuleAfter=0
  Release-Com $pf
  $probe.probes.horizontal=[ordered]@{
   name=[string]$sh.Name;type=(Get-Prop $sh 'Type');left=(Get-Prop $sh 'Left');top=(Get-Prop $sh 'Top');width=(Get-Prop $sh 'Width');height=(Get-Prop $sh 'Height');
   text=Normalize-Text $tr.Text;
   frame=Read-Frame $sh;
   font=Read-FontProps $tr;
   paragraph=Read-Paragraph $tr;
   bound=Read-Bound $tr $sh
  }
  Release-Com $tr;Release-Com $sh
 }catch{$probe.probes.horizontal=[ordered]@{ok=$false;error=$_.Exception.Message};$probe.unsupported+='horizontal'}

 # p2 rotated textbox + RotatedBounds
 try{
  $sh=$slide.Shapes.AddTextbox(1,450,100,200,40)
  $sh.Name='PROBE-R15'
  $sh.Rotation=15
  $tr=$sh.TextFrame.TextRange
  $tr.Text='回転確認'
  $tr.Font.Name='Yu Gothic';$tr.Font.Size=18
  $probe.probes.rotated=[ordered]@{
   name=[string]$sh.Name;rotation=Get-Prop $sh 'Rotation';
   bound=Read-Bound $tr $sh;
   text=Normalize-Text $tr.Text
  }
  Release-Com $tr;Release-Com $sh
 }catch{$probe.probes.rotated=[ordered]@{ok=$false;error=$_.Exception.Message};$probe.unsupported+='rotated'}

 # p3 vertical textbox
 try{
  $sh=$slide.Shapes.AddTextbox(1,100,300,60,200)
  $sh.Name='PROBE-V'
  $tf=$sh.TextFrame
  $setOri=$null
  try{$tf.Orientation=5;$setOri='TextFrame.Orientation=5_ok'}catch{$setOri='TextFrame.Orientation_set_failed:'+$_.Exception.Message}
  $tr=$tf.TextRange
  $tr.Text='縦書き確認'
  $tr.Font.Name='Yu Gothic';$tr.Font.Size=18
  $probe.probes.vertical=[ordered]@{
   name=[string]$sh.Name;set_attempt=$setOri;
   frame_orientation=Get-Prop $tf 'Orientation';
   textframe2_orientation=Get-Prop (Get-Prop $sh 'TextFrame2').value 'Orientation';
   bound=Read-Bound $tr $sh;
   text=Normalize-Text $tr.Text
  }
  Release-Com $tr;Release-Com $sh
 }catch{$probe.probes.vertical=[ordered]@{ok=$false;error=$_.Exception.Message};$probe.unsupported+='vertical'}

 # p4 table
 try{
  $sh=$slide.Shapes.AddTable(2,2,100,560,300,90)
  $sh.Name='PROBE-T'
  $table=$sh.Table
  $cells=@()
  $vals=@('甲','乙','丙','丁')
  for($r=1;$r -le 2;$r++){for($c=1;$c -le 2;$c++){
   $cell=$table.Cell($r,$c)
   $ct=$cell.Shape.TextFrame.TextRange
   $ct.Text=$vals[($r-1)*2+($c-1)]
   $ct.Font.Name='Yu Gothic';$ct.Font.Size=14
   $cells+=,[ordered]@{r=$r;c=$c;text=Normalize-Text $ct.Text;left=(Get-Prop $cell.Shape 'Left');top=(Get-Prop $cell.Shape 'Top');width=(Get-Prop $cell.Shape 'Width');height=(Get-Prop $cell.Shape 'Height')}
   Release-Com $ct;Release-Com $cell
  }}
  $cell11=$table.Cell(1,1);$tr11=$cell11.Shape.TextFrame.TextRange
  $probe.probes.table=[ordered]@{name=[string]$sh.Name;rows=(Get-Prop $table 'Rows');cols=(Get-Prop $table 'Columns');cells=$cells;cell11_bound=Read-Bound $tr11 $cell11.Shape}
  Release-Com $tr11;Release-Com $cell11;Release-Com $table;Release-Com $sh
 }catch{$probe.probes.table=[ordered]@{ok=$false;error=$_.Exception.Message};$probe.unsupported+='table'}

 # p5 group of two rectangles
 try{
  $r1=$slide.Shapes.AddShape(1,500,560,80,40)
  $r2=$slide.Shapes.AddShape(1,500,620,80,40)
  $n1=[string]$r1.Name;$n2=[string]$r2.Name
  $gstatus='unsupported';$gerr=@();$group=$null
  try{
   $names=@($n1,$n2)
   $range=$slide.Shapes.Range($names)
   $group=$range.Group()
   $gstatus='created_via_ShapeRange.Group'
  }catch{$gerr+="ShapeRange.Group: $($_.Exception.Message)"}
  if(-not $group){
   try{
    $r1.Select();$r2.Select(-1)
    $sel=$app.ActiveWindow.Selection
    $group=$sel.ShapeRange.Group()
    $gstatus='created_via_Selection'
   }catch{$gerr+="Selection.Group: $($_.Exception.Message)"}
  }
  $ginfo=[ordered]@{rect1=$n1;rect2=$n2;status=$gstatus;errors=$gerr}
  if($group){
   $ginfo.group_name=Get-Prop $group 'Name'
   $gi=$group.GroupItems
   $ginfo.group_items_count=Get-Prop $gi 'Count'
   Release-Com $gi
   $probe.probes.group=$ginfo
   Release-Com $group
  }else{
   $probe.probes.group=$ginfo
   $probe.unsupported+='group'
  }
  Release-Com $r1;Release-Com $r2
 }catch{$probe.probes.group=[ordered]@{ok=$false;error=$_.Exception.Message};$probe.unsupported+='group'}

 # p6 font substitution observation
 try{
  $sh=$slide.Shapes.AddTextbox(1,700,100,250,50)
  $sh.Name='PROBE-F'
  $tr=$sh.TextFrame.TextRange
  $tr.Text='フォント観測'
  $tr.Font.Name='Yu Gothic'
  try{$tr.Font.NameFarEast='Yu Gothic'}catch{}
  try{$tr.Font.NameAscii='Yu Gothic'}catch{}
  $tr.Font.Size=18
  $probe.probes.font=[ordered]@{name=[string]$sh.Name;font=Read-FontProps $tr;text=Normalize-Text $tr.Text}
  Release-Com $tr;Release-Com $sh
 }catch{$probe.probes.font=[ordered]@{ok=$false;error=$_.Exception.Message};$probe.unsupported+='font'}

 $probe.stage='save_probe'
 $pptxPath=Join-Path $OutputDirectory 'probe.pptx'
 $deck.SaveAs([IO.Path]::GetFullPath($pptxPath),24)
 $probe.probe_pptx=$pptxPath
 $probe.probe_pptx_sha256=Get-Sha256 $pptxPath
 $deck.Close();Release-Com $deck;$deck=$null
 $probe.stage='reopen_probe'
 $deck2=$app.Presentations.Open([IO.Path]::GetFullPath($pptxPath),-1,0,0)
 $sl2=$deck2.Slides.Item(1)
 $re=[ordered]@{}
 foreach($nm in @('PROBE-H','PROBE-R15','PROBE-V','PROBE-T','PROBE-F')){
  $found=$null
  for($i=1;$i -le $sl2.Shapes.Count;$i++){if([string]$sl2.Shapes.Item($i).Name -eq $nm){$found=$sl2.Shapes.Item($i);break}}
  if($found){
   $ent=[ordered]@{found=$true}
   if($nm -ne 'PROBE-T'){
    $tr=$found.TextFrame.TextRange
    $ent.text=Normalize-Text $tr.Text
    $ent.font=Read-FontProps $tr
    $ent.bound=Read-Bound $tr $found
    Release-Com $tr
   }else{$ent.has_table=(Get-Prop $found 'HasTable')}
   $re[$nm]=$ent;Release-Com $found
  }else{$re[$nm]=[ordered]@{found=$false}}
 }
 $probe.save_reopen=[ordered]@{slide_count=(Get-Prop $deck2 'Slides');slide_width=Get-Prop $deck2.PageSetup 'SlideWidth';slide_height=Get-Prop $deck2.PageSetup 'SlideHeight';shapes=$re;succeeded=$true}
 Release-Com $sl2
 $probe.success=$true
}catch{
 $probe.success=$false;$probe.error=$_.Exception.Message;$probe.hresult=$_.Exception.HResult;$probe.script_stack=$_.ScriptStackTrace
}finally{
 foreach($d in @($deck,$deck2)){if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};Release-Com $d}}
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$probe.cleanup='quit_owned_empty_application'}else{$probe.cleanup='left_open_to_preserve_non_owned_documents'}}catch{$probe.cleanup='quit_failed';$probe.cleanup_error=$_.Exception.Message};Release-Com $app}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();[GC]::Collect()
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 600){Start-Sleep -Milliseconds 200;$w++}
 $probe.after_powerpoint_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
 Write-JsonFile $ResponseFile $probe
}
if($probe.success){exit 0}else{exit 5}
