param([Parameter(Mandatory=$true)][string]$PlanFile,[Parameter(Mandatory=$true)][string]$OutputDirectory,[string]$OnlyIds='')
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
function Json($p,$o){[IO.File]::WriteAllText($p,($o|ConvertTo-Json -Depth 35),$utf8)}
function Hash($p){$s=[Security.Cryptography.SHA256]::Create();$f=[IO.File]::OpenRead($p);try{return ([BitConverter]::ToString($s.ComputeHash($f))).Replace('-','').ToLower()}finally{$f.Dispose();$s.Dispose()}}
function Release($o){if($null -ne $o -and [Runtime.InteropServices.Marshal]::IsComObject($o)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o)}}
function Plain([string]$s){return $s.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n")}
function Target($sl,$f){$p=$sl.Shapes.Item($f.parent_name);if($f.kind -eq 'table'){$o=$p.Table.Cell(1,1).Shape}elseif($f.kind -eq 'group'){$o=$p.GroupItems.Item($f.target_name)}else{$o=$p};return ,$o}
function Snap($pres,$sl,$fix,$when){
 $range=$sl.Duplicate();$s=$range.Item(1);$s.MoveTo($pres.Slides.Count);$s.Name=($fix.correction_id+'-'+$when)
 $keep=@($fix.parent_name);if($when -eq 'after' -and $fix.method -eq 'split'){$keep+=($fix.region_id+'-part2')}
 for($j=$s.Shapes.Count;$j -ge 1;$j--){$sh=$s.Shapes.Item($j);if($keep -notcontains $sh.Name){$sh.Delete()};Release $sh}
 $title=$s.Shapes.AddTextbox(1,24,12,900,50);$title.Name='review-title';$title.TextFrame.TextRange.Text=($fix.correction_id+' '+$fix.region_id+' '+$when);$title.TextFrame.TextRange.Font.Size=22;$title.TextFrame.AutoSize=0
 Release $title;$id=[int]$s.SlideID;Release $s;Release $range;return $id
}
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'existing PowerPoint; refusing attach'};if(Test-Path -LiteralPath $OutputDirectory){throw 'output collision'}
$plan=[IO.File]::ReadAllText($PlanFile,$utf8)|ConvertFrom-Json;$fixes=@($plan.fixes);if($OnlyIds){$ids=$OnlyIds.Split(',');$fixes=@($fixes|Where-Object {$ids -contains $_.region_id})}
$source=[IO.Path]::GetFullPath($plan.source);if((Hash $source) -ne $plan.source_sha256){throw 'source hash'}
New-Item -ItemType Directory -Path $OutputDirectory|Out-Null;[IO.File]::Copy($PSCommandPath,(Join-Path $OutputDirectory 'executed-script.ps1'));New-Item -ItemType Directory -Path (Join-Path $OutputDirectory 'png')|Out-Null
$result=[ordered]@{success=$false;input_sha256=(Hash $PlanFile);source_sha256_before=(Hash $source);rows=@();error=$null};$app=$null;$pres=$null;$own=$false
try{
 $work=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'working.pptx';Copy-Item -LiteralPath $source -Destination $work
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=1;$ids=@(Get-Process POWERPNT|Select-Object -ExpandProperty Id);$own=$ids.Count -eq 1;if(!$own){throw 'ownership ambiguous'};$result.owned_pid=$ids[0]
 $pres=$app.Presentations.Open($work,0,0,0);$originalIds=@();for($i=1;$i -le $pres.Slides.Count;$i++){$originalIds+=([int]$pres.Slides.Item($i).SlideID)}
 foreach($f in $fixes){
  $sl=$pres.Slides.FindBySlideID([int]$f.source_slide_id);$before=Snap $pres $sl $f 'before';$o=Target $sl $f;$tf=$o.TextFrame;$tr=$tf.TextRange
  if($f.method -eq 'split'){$tr.Text=$f.after_parts[0].Replace("`n","`r")}elseif((Plain $tr.Text) -ne $f.expected_text){$tr.Text=$f.expected_text.Replace("`n","`r")}
  if($tr.Font.Size -ne 18){throw 'target font changed'}
  if($f.kind -eq 'textbox'){$tf.WordWrap=[int]$f.wordwrap;$tf.AutoSize=0;$o.Left=[single]$f.frame.left;$o.Top=[single]$f.frame.top;$o.Width=[single]$f.frame.width;$o.Height=[single]$f.frame.height}
  $parts=@(@{name=$f.target_name;shape_id=[int]$o.Id;text=(Plain $tr.Text);font_size=[double]$tr.Font.Size})
  Release $tr;Release $tf;Release $o
  if($f.method -eq 'split'){
   $p=$f.second_frame;$s=$sl.Shapes.AddTextbox(1,[single]$p.left,[single]$p.top,[single]$p.width,[single]$p.height);$s.Name=($f.region_id+'-part2');$tf=$s.TextFrame;$tf.AutoSize=0;$tf.WordWrap=-1;$tf.MarginLeft=4;$tf.MarginRight=4;$tf.MarginTop=4;$tf.MarginBottom=4;$tf.VerticalAnchor=1
   $tr=$tf.TextRange;$tr.Text=$f.after_parts[1].Replace("`n","`r");$tr.Font.Name=$f.font_name;$tr.Font.NameFarEast=$f.font_name;$tr.Font.NameAscii=$f.font_name;$tr.Font.Size=18;$tr.Font.Color.RGB=0;$pf=$tr.ParagraphFormat;$pf.LineRuleWithin=-1;$pf.SpaceWithin=1;$pf.LineRuleBefore=0;$pf.SpaceBefore=0;$pf.LineRuleAfter=0;$pf.SpaceAfter=0;$pf.Bullet.Visible=0
   $tf.AutoSize=0;$s.Left=[single]$p.left;$s.Top=[single]$p.top;$s.Width=[single]$p.width;$s.Height=[single]$p.height;$s.Line.Visible=-1;$s.Line.ForeColor.RGB=7829367;$s.Line.Weight=0.65
   $parts+=@{name=$s.Name;shape_id=[int]$s.Id;text=(Plain $tr.Text);font_size=[double]$tr.Font.Size};Release $pf;Release $tr;Release $tf;Release $s
  }
  $after=Snap $pres $sl $f 'after';$result.rows+=@{correction_id=$f.correction_id;region_id=$f.region_id;method=$f.method;source_slide_id=[int]$f.source_slide_id;before_slide_id=$before;after_slide_id=$after;parts=$parts}
  Release $sl
 }
 $full=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'corrected-with-snapshots.pptx';$pres.SaveAs($full,24);$pres.Close();Release $pres;$pres=$null
 $pres=$app.Presentations.Open($full,-1,0,0);$result.reopened=$true
 foreach($row in $result.rows){foreach($when in @('before','after')){$sid=$(if($when -eq 'before'){$row.before_slide_id}else{$row.after_slide_id});$s=$pres.Slides.FindBySlideID([int]$sid);$file=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) ('png/'+$row.correction_id+'-'+$when+'.png');$s.Export($file,'PNG',1920,1080);Release $s}}
 $pres.Close();Release $pres;$pres=$null;$pres=$app.Presentations.Open($full,0,0,0)
 foreach($sid in $originalIds){$s=$pres.Slides.FindBySlideID([int]$sid);$s.Delete();Release $s}
 $review=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'review-source.pptx';$pres.SaveAs($review,24);$pres.Close();Release $pres;$pres=$null;$pres=$app.Presentations.Open($review,-1,0,0)
 foreach($row in $result.rows){$row.before_slide_index=[int]$pres.Slides.FindBySlideID([int]$row.before_slide_id).SlideIndex;$row.after_slide_index=[int]$pres.Slides.FindBySlideID([int]$row.after_slide_id).SlideIndex}
 $result.review_reopened=$true;$result.review_slide_count=$pres.Slides.Count;$result.corrected_sha256=Hash $full;$result.review_sha256=Hash $review;$result.success=$true
}catch{$result.error=$_.Exception.Message;$result.stack=$_.ScriptStackTrace}
finally{if($null -ne $pres){$pres.Saved=-1;$pres.Close();Release $pres;$pres=$null};if($null -ne $app){if($own -and $app.Presentations.Count -eq 0){$app.Quit()};Release $app;$app=$null};[GC]::Collect();[GC]::WaitForPendingFinalizers();$result.source_sha256_after=Hash $source;Json (Join-Path $OutputDirectory 'generation.json') $result}
if(!$result.success){exit 5}
