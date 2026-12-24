param([Parameter(Mandatory=$true)][string]$Mode,[Parameter(Mandatory=$true)][string]$OutputDirectory,[string]$PlanFile)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
function Json($p,$o){[IO.File]::WriteAllText($p,($o|ConvertTo-Json -Depth 40),$utf8)}
function Hash($p){$s=[Security.Cryptography.SHA256]::Create();$f=[IO.File]::OpenRead($p);try{return ([BitConverter]::ToString($s.ComputeHash($f))).Replace('-','').ToLower()}finally{$f.Dispose();$s.Dispose()}}
function Release($o){if($null -ne $o -and [Runtime.InteropServices.Marshal]::IsComObject($o)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o)}}
function Plain([string]$s){return $s.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n")}
if(Test-Path -LiteralPath $OutputDirectory){throw 'output collision'}
New-Item -ItemType Directory -Path $OutputDirectory|Out-Null
[IO.File]::Copy($PSCommandPath,(Join-Path $OutputDirectory 'executed-script.ps1'))
if($Mode -eq 'calibrate'){
 Add-Type -AssemblyName System.Drawing
 $png='poc/runs/RUN-PoC15-20261220-001/PoC15/W02/calibrate/png/slide-001.png'
 $bmp=[Drawing.Bitmap]::FromFile([IO.Path]::GetFullPath($png));$minX=99999;$maxX=-1;$minY=99999;$maxY=-1;$count=0
 for($y=200;$y -lt 400;$y++){for($x=160;$x -lt 1160;$x++){$c=$bmp.GetPixel($x,$y);if($c.R -lt 96 -and $c.G -lt 96 -and $c.B -lt 96){$count++;$minX=[Math]::Min($minX,$x);$maxX=[Math]::Max($maxX,$x);$minY=[Math]::Min($minY,$y);$maxY=[Math]::Max($maxY,$y)}}}
 $res=@{png=$png;sha256=(Hash $png);width=$bmp.Width;height=$bmp.Height;dark_threshold=96;dark_pixels=$count;ink=@{minX=$minX;maxX=$maxX;minY=$minY;maxY=$maxY};pixels_per_pt=2;frame_left_pt=80;reference_width_pt=(($maxX+1)/2.0-80);font='Yu Gothic';font_size=18;text='収容境界の確認です。';source='saved independent calibration PNG; not full100 output'}
 $bmp.Dispose();if($count -lt 100 -or $maxX -lt $minX){throw 'calibration ink missing'}
 Json (Join-Path $OutputDirectory 'calibration.json') $res;exit 0
}
if($Mode -ne 'smoke' -and $Mode -ne 'main'){throw 'unknown mode'}
$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($before.Count){throw 'existing PowerPoint; refusing attach'}
$plan=[IO.File]::ReadAllText($PlanFile,$utf8)|ConvertFrom-Json
$source=[IO.Path]::GetFullPath($plan.source);if((Hash $source) -ne $plan.source_sha256){throw 'source hash mismatch'}
$targets=@($plan.targets);if($Mode -eq 'smoke'){$targets=@($plan.targets|Where-Object {$_.variant -eq 1})}
$app=$null;$pres=$null;$own=$false;$result=[ordered]@{success=$false;mode=$Mode;source_sha256_before=(Hash $source);targets=@($targets.region_id);input_sha256=(Hash $PlanFile);observations=@();error=$null}
try{
 $work=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'working.pptx';Copy-Item -LiteralPath $source -Destination $work
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=1
 $ids=@(Get-Process POWERPNT|Select-Object -ExpandProperty Id);$own=$ids.Count -eq 1;if(!$own){throw 'ownership ambiguous'};$result.owned_pid=$ids[0]
 $pres=$app.Presentations.Open($work,0,0,0)
 foreach($t in $targets){
  $sl=$pres.Slides.Item([int]$t.slide);$o=$sl.Shapes.Item($t.region_id+'-target');$tf=$o.TextFrame;$tf.WordWrap=0;$tf.AutoSize=0
  $o.Left=[single]$t.rect.left;$o.Top=[single]$t.rect.top;$o.Width=[single]$t.rect.width;$o.Height=[single]$t.rect.height
  $g=$sl.Shapes.Item($t.region_id+'-inner-guide');$g.Left=[single]($t.rect.left+4);$g.Top=[single]($t.rect.top+4);$g.Width=[single]($t.rect.width-8);$g.Height=[single]($t.rect.height-8)
  Release $g;Release $tf;Release $o;Release $sl
 }
 $saved=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'source.pptx';$pres.SaveAs($saved,24);$pres.Close();Release $pres;$pres=$null
 $pres=$app.Presentations.Open($saved,-1,0,0);$result.reopened=$true;$result.slide_count=$pres.Slides.Count
 New-Item -ItemType Directory -Path (Join-Path $OutputDirectory 'png')|Out-Null
 for($i=1;$i -le $pres.Slides.Count;$i++){$sl=$pres.Slides.Item($i);$sl.Export((Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) ('png/slide-{0:D3}.png' -f $i)),'PNG',1920,1080);Release $sl}
 foreach($c in $plan.cases){
  $sl=$pres.Slides.Item([int]$c.slide);$parentId=$null
  if($c.kind -eq 'table'){$parent=$sl.Shapes.Item($c.region_id+'-table');$parentId=[int]$parent.Id;$o=$parent.Table.Cell(1,1).Shape}
  elseif($c.kind -eq 'group'){$parent=$sl.Shapes.Item($c.region_id+'-group');$parentId=[int]$parent.Id;$o=$parent.GroupItems.Item($c.region_id+'-target')}
  else{$o=$sl.Shapes.Item($c.region_id+'-target')}
  $tf=$o.TextFrame;$tr=$tf.TextRange;$f=$tr.Font;$p=$tr.ParagraphFormat
  $result.observations+=@{region_id=$c.region_id;slide_index=[int]$c.slide;slide_id=[int]$sl.SlideID;shape_id=[int]$o.Id;parent_shape_id=$parentId;text=(Plain $tr.Text);font_size=[double]$f.Size;font_name=[string]$f.Name;left=[double]$o.Left;top=[double]$o.Top;width=[double]$o.Width;height=[double]$o.Height;rotation=[double]$o.Rotation;orientation=[int]$tf.Orientation;wordwrap=[int]$tf.WordWrap;autosize=[int]$tf.AutoSize;space_within=[double]$p.SpaceWithin;line_rule_within=[int]$p.LineRuleWithin;bound=@{left=[double]$tr.BoundLeft;top=[double]$tr.BoundTop;width=[double]$tr.BoundWidth;height=[double]$tr.BoundHeight}}
  Release $p;Release $f;Release $tr;Release $tf;Release $o;if($null -ne $parentId){Release $parent;$parent=$null};Release $sl
 }
 $result.saved_sha256=Hash $saved;$result.success=$true
}catch{$result.error=$_.Exception.Message;$result.stack=$_.ScriptStackTrace}
finally{
 if($null -ne $pres){$pres.Saved=-1;$pres.Close();Release $pres;$pres=$null}
 if($null -ne $app){if($own -and $app.Presentations.Count -eq 0){$app.Quit()};Release $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();$result.source_sha256_after=Hash $source
 Json (Join-Path $OutputDirectory 'generation.json') $result
}
if(!$result.success){exit 5}
