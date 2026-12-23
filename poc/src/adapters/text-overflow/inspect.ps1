param(
 [Parameter(Mandatory=$true)][string]$InputFile,
 [Parameter(Mandatory=$true)][string]$ResponseFile
)
$ErrorActionPreference='Stop'
$utf8=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=$utf8
function Write-JsonFile($file,$value){[IO.File]::WriteAllText($file,($value|ConvertTo-Json -Depth 60),$utf8)}
function Get-Sha256([string]$path){
 $sha=[System.Security.Cryptography.SHA256]::Create()
 $fs=[IO.File]::OpenRead($path)
 try{$bytes=$sha.ComputeHash($fs);return ([BitConverter]::ToString($bytes)).Replace('-','').ToLower()}finally{$fs.Dispose();$sha.Dispose()}
}
function Release-Com($value){if($null -ne $value -and [Runtime.InteropServices.Marshal]::IsComObject($value)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($value)}}
function Normalize-Text([string]$text){if($null -eq $text){return ''};return $text.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n").Replace([string][char]12,"`n")}
function Get-Prop($obj,$name){
 if($null -eq $obj){return @{ok=$false;error='null_object'}}
 try{return @{ok=$true;value=$obj.$name}}catch{return @{ok=$false;error=$_.Exception.Message}}
}
function Val($r){if($r.ok){return $r.value}else{return 'ERR:'+$r.error}}
function Read-Font($tr){
 $font=$null;try{$font=$tr.Font}catch{return @{_error='Font_access_failed'}}
 $f=[ordered]@{}
 foreach($p in @('Name','NameAscii','NameFarEast','NameOther','NameComplexScript','Size','Bold','Italic')){
  $r=Get-Prop $font $p;$f[$p]=Val $r
 }
 return $f
}
function Read-Paragraph($tr){
 $pf=$null;try{$pf=$tr.ParagraphFormat}catch{return @{_error='access_failed'}}
 $o=[ordered]@{}
 foreach($p in @('Alignment','SpaceWithin','LineRuleWithin','SpaceBefore','LineRuleBefore','SpaceAfter','LineRuleAfter')){
  $o[$p]=Val (Get-Prop $pf $p)
 }
 Release-Com $pf
 return $o
}
function Read-Frame($shape){
 $tf=$null;try{$tf=$shape.TextFrame}catch{return @{_error='access_failed'}}
 $o=[ordered]@{}
 foreach($p in @('WordWrap','AutoSize','MarginLeft','MarginRight','MarginTop','MarginBottom','Orientation','VerticalAnchor')){
  $o[$p]=Val (Get-Prop $tf $p)
 }
 try{$tf2=$shape.TextFrame2;$o['TextFrame2_Orientation']=Val (Get-Prop $tf2 'Orientation');Release-Com $tf2}catch{$o['TextFrame2_Orientation']='ERR:'+$_.Exception.Message}
 return $o
}
function Read-Bound($tr,$shape){
 $o=[ordered]@{}
 foreach($p in @('BoundLeft','BoundTop','BoundWidth','BoundHeight')){
  $o[$p]=Val (Get-Prop $tr $p)
 }
 $rb=@()
 foreach($kind in @('TextRange','TextRange2')){
  try{
   if($kind -eq 'TextRange'){$t=$tr}else{$t=$shape.TextFrame2.TextRange}
   $x1=[double]0;$y1=[double]0;$x2=[double]0;$y2=[double]0;$x3=[double]0;$y3=[double]0;$x4=[double]0;$y4=[double]0
   $t.RotatedBounds([ref]$x1,[ref]$y1,[ref]$x2,[ref]$y2,[ref]$x3,[ref]$y3,[ref]$x4,[ref]$y4)
   $rb+=,[ordered]@{kind=$kind;ok=$true;x1=$x1;y1=$y1;x2=$x2;y2=$y2;x3=$x3;y3=$y3;x4=$x4;y4=$y4}
  }catch{$rb+=,[ordered]@{kind=$kind;ok=$false;error=$_.Exception.Message}}
 }
 $o['rotated_bounds']=$rb
 return $o
}
function Read-Shape($shape,$path){
 $pft=$null;try{$pft=[int]$shape.PlaceholderFormat.Type}catch{}
 $o=[ordered]@{
  path=$path;name=[string]$shape.Name;type=Val (Get-Prop $shape 'Type');placeholder_type=$pft;
  left=Val (Get-Prop $shape 'Left');top=Val (Get-Prop $shape 'Top');width=Val (Get-Prop $shape 'Width');height=Val (Get-Prop $shape 'Height');rotation=Val (Get-Prop $shape 'Rotation');
  has_text_frame=Val (Get-Prop $shape 'HasTextFrame');has_table=Val (Get-Prop $shape 'HasTable');
  text='';font=$null;paragraph=$null;frame=$null;bound=$null;table=$null
 }
 $htf=$false;try{$htf=($shape.HasTextFrame -eq -1)}catch{}
 if($htf){
  $tr=$null
  try{$tr=$shape.TextFrame.TextRange;$o.text=Normalize-Text $tr.Text}catch{$o.text='ERR:'+$_.Exception.Message}
  if($tr){$o.font=Read-Font $tr;$o.paragraph=Read-Paragraph $tr;$o.frame=Read-Frame $shape;$o.bound=Read-Bound $tr $shape;Release-Com $tr}
 }
 $htbl=$false;try{$htbl=($shape.HasTable -eq -1)}catch{}
 if($htbl){
  try{
   $table=$shape.Table
   $rows=@();$nrows=[int]$table.Rows.Count;$ncols=[int]$table.Columns.Count
   for($r=1;$r -le $nrows;$r++){for($c=1;$c -le $ncols;$c++){
    $cell=$table.Cell($r,$c);$ct=$cell.Shape.TextFrame.TextRange
    $rows+=,[ordered]@{r=$r;c=$c;text=Normalize-Text $ct.Text;left=Val (Get-Prop $cell.Shape 'Left');top=Val (Get-Prop $cell.Shape 'Top');width=Val (Get-Prop $cell.Shape 'Width');height=Val (Get-Prop $cell.Shape 'Height');bound=Read-Bound $ct $cell.Shape}
    Release-Com $ct;Release-Com $cell
   }}
   $o.table=[ordered]@{rows=$nrows;cols=$ncols;cells=$rows}
   Release-Com $table
  }catch{$o.table=@{error=$_.Exception.Message}}
 }
 # group children
 $isGroup=$false;try{$isGroup=($shape.Type -eq 6)}catch{}
 if($isGroup){
  try{
   $gi=$shape.GroupItems;$cnt=[int]$gi.Count;$children=@()
   for($i=1;$i -le $cnt;$i++){$child=$gi.Item($i);$children+=,(Read-Shape $child ($path+'/'+[string]$child.Name));Release-Com $child}
   $o.group_children=$children;Release-Com $gi
  }catch{$o.group_error=$_.Exception.Message}
 }
 return $o
}

$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
$app=$null;$deck=$null;$owned=$false
$obs=[ordered]@{schema_version='0.1';kind='com-observations';input_file=$InputFile;created_at=(Get-Date).ToString('o');before_powerpoint_pids=$before;owned_process_ids=@();success=$false;error=$null}
try{
 if(Test-Path -LiteralPath $ResponseFile){throw "response_file_exists:$ResponseFile"}
 if(Test-Path -LiteralPath $InputFile -PathType Leaf){}else{throw "input_missing:$InputFile"}
 if($before.Count -gt 0){throw "PowerPoint already running; refusing to attach: $($before -join ',')"}
 $app=New-Object -ComObject PowerPoint.Application
 $app.Visible=-1
 $app.DisplayAlerts=1
 $created=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$before -notcontains $_.Id}|Select-Object -ExpandProperty Id)
 $owned=$created.Count -eq 1
 $obs.owned_process_ids=$created
 if(!$owned){throw "Could not prove ownership of exactly one PowerPoint process: $($created -join ',')"}
 Write-JsonFile (Join-Path (Split-Path -Parent $ResponseFile) 'inspect-process-lease.json') ([ordered]@{before_pids=$before;created_pids=$created;owned=$owned;input=$InputFile})
 $deck=$app.Presentations.Open([IO.Path]::GetFullPath($InputFile),-1,0,0)
 $obs.input_sha256=Get-Sha256 $InputFile
 $slides=@()
 for($s=1;$s -le $deck.Slides.Count;$s++){
  $slide=$deck.Slides.Item($s)
  $shapes=@()
  for($i=1;$i -le $slide.Shapes.Count;$i++){$sh=$slide.Shapes.Item($i);$shapes+=,(Read-Shape $sh ([string]$sh.Name));Release-Com $sh}
  $slides+=,[ordered]@{
   index=$s;name=[string]$slide.Name;
   slide_width=Val (Get-Prop $deck.PageSetup 'SlideWidth');slide_height=Val (Get-Prop $deck.PageSetup 'SlideHeight');
   shape_count=$shapes.Count;shapes=$shapes
  }
  Release-Com $slide
 }
 $obs.slide_count=$deck.Slides.Count
 $obs.slides=$slides
 $obs.reopen_readonly=$true
 $obs.success=$true
}catch{
 $obs.error=$_.Exception.Message;$obs.hresult=$_.Exception.HResult;$obs.script_stack=$_.ScriptStackTrace
}finally{
 if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{$obs.close_error=$_.Exception.Message};Release-Com $deck}
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$obs.cleanup='quit_owned_empty_application'}else{$obs.cleanup='left_open_to_preserve_non_owned_documents'}}catch{$obs.cleanup='quit_failed';$obs.cleanup_error=$_.Exception.Message};Release-Com $app}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();[GC]::Collect()
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 5){Start-Sleep -Milliseconds 200;$w++}
 $obs.after_powerpoint_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
 Write-JsonFile $ResponseFile $obs
}
if($obs.success){exit 0}else{exit 5}
