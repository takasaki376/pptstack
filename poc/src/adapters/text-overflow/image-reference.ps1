param([Parameter(Mandatory=$true)][string]$InputFile,[Parameter(Mandatory=$true)][string]$OutputDirectory,[string]$OnlyIds='')
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
function Json($p,$v){[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 30),$utf8)}
function Hash($p){$s=[Security.Cryptography.SHA256]::Create();$f=[IO.File]::OpenRead($p);try{return ([BitConverter]::ToString($s.ComputeHash($f))).Replace('-','').ToLower()}finally{$f.Dispose();$s.Dispose()}}
function Release($o){if($null -ne $o -and [Runtime.InteropServices.Marshal]::IsComObject($o)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o)}}
function Plain([string]$s){return $s.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n")}
function Target($sl,$r){$par=$sl.Shapes.Item($r.parent_name);if($r.kind -eq 'table'){$o=$par.Table.Cell(1,1).Shape}elseif($r.kind -eq 'group'){$o=$par.GroupItems.Item($r.target_name)}else{$o=$par};return ,$o}
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'Existing PowerPoint; refusing to attach'}
if(Test-Path -LiteralPath $OutputDirectory){throw 'output exists'}
$inputData=[IO.File]::ReadAllText($InputFile,$utf8)|ConvertFrom-Json;$regions=@($inputData.regions);if($OnlyIds){$ids=$OnlyIds.Split(',');$regions=@($regions|Where-Object {$ids -contains $_.region_id})}
$source=[IO.Path]::GetFullPath($inputData.source_path);if((Hash $source) -ne $inputData.source_sha256){throw 'source hash mismatch'}
New-Item -ItemType Directory -Path $OutputDirectory|Out-Null;[IO.File]::Copy($PSCommandPath,(Join-Path $OutputDirectory 'executed-script.ps1'))
New-Item -ItemType Directory -Path (Join-Path $OutputDirectory 'png')|Out-Null
$res=[ordered]@{success=$false;source_sha256_before=(Hash $source);input_sha256=(Hash $InputFile);canvas_pt=@{width=960;height=540};pixels_per_pt=2;rows=@();error=$null}
$app=$null;$pres=$null;$own=$false
try{
 $work=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'working.pptx';Copy-Item -LiteralPath $source -Destination $work
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=1
 $pids=@(Get-Process POWERPNT|Select-Object -ExpandProperty Id);$own=$pids.Count -eq 1;if(!$own){throw 'ambiguous owned process'};$res.owned_pid=$pids[0]
 $pres=$app.Presentations.Open($work,0,0,0);$originalIds=@();for($i=1;$i -le $pres.Slides.Count;$i++){$originalIds+=([int]$pres.Slides.Item($i).SlideID)}
 if($pres.PageSetup.SlideWidth -ne 960 -or $pres.PageSetup.SlideHeight -ne 540){throw 'unexpected original canvas'}
 foreach($r in $regions){foreach($variant in @('actual','reference')){
  $original=$pres.Slides.FindBySlideID([int]$r.slide_id);$range=$original.Duplicate();$sl=$range.Item(1);$sl.MoveTo($pres.Slides.Count);$sl.Name=($r.region_id+'-'+$variant)
  for($i=$sl.Shapes.Count;$i -ge 1;$i--){$sh=$sl.Shapes.Item($i);if($sh.Name -ne $r.parent_name){$sh.Delete()};Release $sh}
  if($sl.Shapes.Count -ne 1){throw 'isolated parent not unique'}
  $dx=$(if($r.orientation -eq 4){650}else{350})-[double]$r.frame.left;$dy=150-[double]$r.frame.top
  $par=$sl.Shapes.Item($r.parent_name);$par.Left=[single]($par.Left+$dx);$par.Top=[single]($par.Top+$dy);Release $par
  $o=Target $sl $r;$tf=$o.TextFrame;$tr=$tf.TextRange
  if($variant -eq 'reference' -and (Plain $tr.Text) -ne $r.source_text){$tr.Text=$r.source_text.Replace("`n","`r")}
  $res.rows+=@{region_id=$r.region_id;variant=$variant;shift_x=$dx;shift_y=$dy;slide_id=[int]$sl.SlideID;slide_name=[string]$sl.Name;parent_name=$r.parent_name;shape_id=[int]$o.Id;text=(Plain $tr.Text);font_size=[double]$tr.Font.Size;orientation=[int]$tf.Orientation;wordwrap=[int]$tf.WordWrap}
  Release $tr;Release $tf;Release $o;Release $sl;Release $range;Release $original
 }}
 foreach($id in $originalIds){$s=$pres.Slides.FindBySlideID([int]$id);$s.Delete();Release $s}
 $saved=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) 'isolated.pptx';$pres.SaveAs($saved,24);$pres.Close();Release $pres;$pres=$null
 $pres=$app.Presentations.Open($saved,-1,0,0);$res.reopened=$true;$res.slide_count=$pres.Slides.Count
 foreach($row in $res.rows){$s=$pres.Slides.FindBySlideID([int]$row.slide_id);$row.slide_index=[int]$s.SlideIndex;$file=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) ('png/'+$row.slide_name+'.png');$s.Export($file,'PNG',1920,1080);$row.png=$file;$row.png_sha256=Hash $file;Release $s}
 $res.saved_sha256=Hash $saved;$res.success=$true
}catch{$res.error=$_.Exception.Message;$res.stack=$_.ScriptStackTrace}
finally{
 if($null -ne $pres){$pres.Saved=-1;$pres.Close();Release $pres;$pres=$null}
 if($null -ne $app){if($own -and $app.Presentations.Count -eq 0){$app.Quit()};Release $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();$res.source_sha256_after=Hash $source;Json (Join-Path $OutputDirectory 'generation.json') $res
}
if(!$res.success){exit 5}
