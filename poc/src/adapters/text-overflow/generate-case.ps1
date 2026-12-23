param(
 [Parameter(Mandatory=$true)][ValidateSet('S001','S002')][string]$CaseId,
 [Parameter(Mandatory=$true)][string]$SpecFile,
 [Parameter(Mandatory=$true)][string]$Baseline,
 [Parameter(Mandatory=$true)][string]$WorkFile,
 [Parameter(Mandatory=$true)][string]$OutputFile,
 [Parameter(Mandatory=$true)][string]$EvidenceDirectory,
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
function Normalize-Text([string]$text){if($null -eq $text){return ''};return $text.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n").Replace([string][char]12,"`n")}
function Set-TextLines($tr,[string]$text){
 $t=$text -replace "`r`n","`n" -replace "`r","`n"
 $tr.Text=($t -replace "`n","`r")
}
function Apply-Font($tr,$font){
 $tr.Font.Name=[string]$font.name
 try{$tr.Font.NameFarEast=[string]$font.name_far_east}catch{}
 try{$tr.Font.NameAscii=[string]$font.name_ascii}catch{}
 $tr.Font.Size=[double]$font.size_pt
 $tr.Font.Bold=$(if($font.bold){-1}else{0})
 $tr.Font.Italic=$(if($font.italic){-1}else{0})
}
function Apply-Paragraph($tr,$p){
 $pf=$tr.ParagraphFormat
 $pf.Alignment=[int]$p.alignment
 $pf.LineRuleWithin=[int]$p.line_rule_within
 $pf.SpaceWithin=[single]$p.space_within
 $pf.LineRuleBefore=[int]$p.line_rule_before
 $pf.SpaceBefore=[single]$p.space_before
 $pf.LineRuleAfter=[int]$p.line_rule_after
 $pf.SpaceAfter=[single]$p.space_after
 Release-Com $pf
}
function Apply-TextRegion($shape,$region){
 $c=$region.creation
 $tf=$shape.TextFrame
 $tf.WordWrap=[int]$c.wordwrap
 $tf.AutoSize=[int]$c.autosize
 $tf.MarginLeft=[double]$c.margins_pt.left
 $tf.MarginRight=[double]$c.margins_pt.right
 $tf.MarginTop=[double]$c.margins_pt.top
 $tf.MarginBottom=[double]$c.margins_pt.bottom
 try{$tf.Orientation=[int]$c.orientation}catch{}
 try{$tf.VerticalAnchor=[int]$c.vertical_anchor}catch{}
 $tr=$tf.TextRange
 Set-TextLines $tr ([string]$c.text)
 Apply-Font $tr $spec.font
 Apply-Paragraph $tr $c.paragraph
 # Text/paragraph/orientation changes may resize a newly created textbox.
 # Restore the independently specified frame AFTER all typography writes.
 $tf.AutoSize=0
 $shape.Left=[single]$c.left;$shape.Top=[single]$c.top
 $shape.Width=[single]$c.width;$shape.Height=[single]$c.height
 Release-Com $tr
}
function Snapshot-Slide($slide){
 $shapes=@()
 for($n=1;$n -le $slide.Shapes.Count;$n++){
  $shape=$slide.Shapes.Item($n)
  $pft=$null;try{$pft=[int]$shape.PlaceholderFormat.Type}catch{}
  $obj=[ordered]@{name=[string]$shape.Name;type=[int]$shape.Type;placeholder_type=$pft;x=[Math]::Round([double]$shape.Left,3);y=[Math]::Round([double]$shape.Top,3);w=[Math]::Round([double]$shape.Width,3);h=[Math]::Round([double]$shape.Height,3);rotation=[Math]::Round([double]$shape.Rotation,3);text='';has_text_frame=$false;has_table=$false}
  try{$obj.has_text_frame=($shape.HasTextFrame -eq -1)}catch{}
  try{$obj.has_table=($shape.HasTable -eq -1)}catch{}
  if($obj.has_text_frame){$tr=$shape.TextFrame.TextRange;$obj.text=Normalize-Text $tr.Text;Release-Com $tr}
  $shapes+=,$obj;Release-Com $shape
 }
 return [ordered]@{name=[string]$slide.Name;shape_count=$shapes.Count;shapes=@($shapes)}
}
# PNG dark-pixel stats via LockBits (24/32bpp handled by Format32bppArgb read).
function Get-PngStats($pngPath,$regions){
 Add-Type -AssemblyName System.Drawing
 $bmp=[Drawing.Bitmap]::FromFile($pngPath)
 try{
  $w=$bmp.Width;$h=$bmp.Height
  $rect=New-Object Drawing.Rectangle 0,0,$w,$h
  $data=$bmp.LockBits($rect,[Drawing.Imaging.ImageLockMode]::ReadOnly,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $bytes=[Math]::Abs($data.Stride)*$h
  $buf=New-Object byte[] $bytes
  [Runtime.InteropServices.Marshal]::Copy($data.Scan0,$buf,0,$bytes)
  $bmp.UnlockBits($data)
  $lumMax=128
  $total=0
  $stride=[Math]::Abs($data.Stride)
  for($y=0;$y -lt $h;$y++){
   $row=$y*$stride
   for($x=0;$x -lt $w;$x++){
    $i=$row+$x*4;$b=$buf[$i];$g=$buf[$i+1];$r=$buf[$i+2]
    $lum=(299*$r+587*$g+114*$b)/1000
    if($lum -lt $lumMax){$total++}
   }
  }
  $regionStats=@{}
  foreach($rg in $regions){
   $px=[Math]::Round($rg.left*2);$py=[Math]::Round($rg.top*2);$pw=[Math]::Round($rg.width*2);$ph=[Math]::Round($rg.height*2)
   $cnt=0
   for($y=$py;$y -lt [Math]::Min($py+$ph,$h);$y++){
    $row=$y*$stride
    for($x=$px;$x -lt [Math]::Min($px+$pw,$w);$x++){
     $i=$row+$x*4;$b=$buf[$i];$g=$buf[$i+1];$r=$buf[$i+2]
     $lum=(299*$r+587*$g+114*$b)/1000
     if($lum -lt $lumMax){$cnt++}
    }
   }
   $regionStats[$rg.name]=[ordered]@{crop_px=@($px,$py,$pw,$ph);dark_pixels=$cnt}
  }
  return [ordered]@{width=$w;height=$h;dark_luminance_max=$lumMax;dark_pixels_total=$total;regions=$regionStats}
 }finally{if($bmp){$bmp.Dispose()}}
}

$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
$app=$null;$deck=$null;$deck2=$null;$owned=$false;$closed=$false
$result=[ordered]@{success=$false;case_id=$CaseId;action='generate-smoke-case';before_powerpoint_pids=$before;owned_process_ids=@();cleanup='not_started';error=$null;stage='init'}
try{
 if(Test-Path -LiteralPath $OutputFile){throw "output_exists:$OutputFile"}
 if($before.Count -gt 0){throw "PowerPoint already running; refusing to attach: $($before -join ',')"}
 $spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json
 $case=$spec.cases|Where-Object {$_.case_id -eq $CaseId}|Select-Object -First 1
 if(-not $case){throw "case_not_in_spec:$CaseId"}
 $result.spec_sha256=Get-Sha256 $SpecFile
 $result.baseline_sha256_before=Get-Sha256 $Baseline
 New-Item -ItemType Directory -Force -Path $EvidenceDirectory | Out-Null
 New-Item -ItemType Directory -Force -Path (Split-Path -Parent $WorkFile) | Out-Null
 if(Test-Path -LiteralPath $WorkFile){throw "work_file_exists:$WorkFile"}
 if(Test-Path -LiteralPath $ResponseFile){throw "response_file_exists:$ResponseFile"}
 Copy-Item -LiteralPath $Baseline -Destination $WorkFile
 $app=New-Object -ComObject PowerPoint.Application
 $app.Visible=-1
 $app.DisplayAlerts=1
 $result.display_alerts_set=1
 try{$result.display_alerts_readback=[int]$app.DisplayAlerts}catch{$result.display_alerts_readback=$null}
 try{$result.visible_readback=[int]$app.Visible}catch{$result.visible_readback=$null}
 $created=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$before -notcontains $_.Id}|Select-Object -ExpandProperty Id)
 $owned=$created.Count -eq 1
 $result.owned_process_ids=$created
 $result.application_version=[string]$app.Version
 Write-JsonFile (Join-Path $EvidenceDirectory 'process-lease.json') ([ordered]@{before_pids=$before;created_pids=$created;owned=$owned;case_id=$CaseId})
 if(!$owned){throw "Could not prove ownership of exactly one PowerPoint process: $($created -join ',')"}
 $result.stage='open_work'
 $deck=$app.Presentations.Open([IO.Path]::GetFullPath($WorkFile),0,0,0)
 $slide=$deck.Slides.Item(1)
 $result.stage='context_placeholders'
 $ctxSet=@()
 for($i=1;$i -le $slide.Shapes.Count;$i++){
  $sh=$slide.Shapes.Item($i)
  $pft=$null;try{$pft=[int]$sh.PlaceholderFormat.Type}catch{}
  $nm=[string]$sh.Name
  $isTitle=($pft -eq 3 -or $pft -eq 1 -or $nm -match 'Title|タイトル')
  $isSub=($pft -eq 4 -or $pft -eq 2 -or $nm -match 'Subtitle|副題')
  if($isTitle -and -not ($ctxSet -contains 'title')){
   $rng=$sh.TextFrame.TextRange;$rng.Text=[string]$spec.context_placeholders.title_text;Release-Com $rng;$ctxSet+='title'
  }elseif($isSub -and -not ($ctxSet -contains 'subtitle')){
   $rng=$sh.TextFrame.TextRange;$rng.Text=[string]$spec.context_placeholders.subtitle_text;Release-Com $rng;$ctxSet+='subtitle'
  }
  Release-Com $sh
 }
 $result.context_set=$ctxSet
 $result.stage='scored_regions'
 foreach($region in $case.regions){
  $result.stage='region '+$region.shape_name
  $shape=$slide.Shapes.AddTextbox(1,[double]$region.creation.left,[double]$region.creation.top,[double]$region.creation.width,[double]$region.creation.height)
  $shape.Name=[string]$region.shape_name
  Apply-TextRegion $shape $region
  Release-Com $shape
 }
 Release-Com $slide
 $result.stage='saveas'
 $deck.SaveAs([IO.Path]::GetFullPath($OutputFile),24)
 $result.output_sha256=Get-Sha256 $OutputFile
 $result.work_sha256_after=Get-Sha256 $WorkFile
 $deck.Close();Release-Com $deck;$deck=$null
 $result.stage='reopen'
 $deck2=$app.Presentations.Open([IO.Path]::GetFullPath($OutputFile),-1,0,0)
 $snapSlide=$deck2.Slides.Item(1)
 $snap=Snapshot-Slide $snapSlide
 Write-JsonFile (Join-Path $EvidenceDirectory 'reopen-snapshot.json') ([ordered]@{case_id=$CaseId;slide_count=$deck2.Slides.Count;slides=@($snap)})
 $result.slide_count=$deck2.Slides.Count
 $pngName=$case.png_file
 $pngPath=Join-Path $EvidenceDirectory $pngName
 $snapSlide.Export([IO.Path]::GetFullPath($pngPath),'PNG',1920,1080)
 $result.png_path=$pngPath
 $result.png_sha256=Get-Sha256 $pngPath
 $regionSpecs=@($case.regions|ForEach-Object {[ordered]@{name=$_.shape_name;left=$_.creation.left;top=$_.creation.top;width=$_.creation.width;height=$_.creation.height}})
 $stats=Get-PngStats $pngPath $regionSpecs
 Write-JsonFile (Join-Path $EvidenceDirectory 'png-info.json') ([ordered]@{case_id=$CaseId;file=$pngName;sha256=$result.png_sha256;stats=$stats})
 $result.png_info=$stats
 Release-Com $snapSlide
 $result.reopen_succeeded=$true
 $result.success=$true
}catch{
 $result.error=$_.Exception.Message;$result.hresult=$_.Exception.HResult;$result.script_stack=$_.ScriptStackTrace;$result.invocation_position=$_.InvocationInfo.PositionMessage
}finally{
 if($owned){try{$process=Get-Process -Id $result.owned_process_ids[0] -ErrorAction Stop;$result.powerpoint_peak_working_set_bytes=$process.PeakWorkingSet64;$result.powerpoint_working_set_bytes=$process.WorkingSet64}catch{$result.memory_reason=$_.Exception.Message}}
 foreach($d in @($deck,$deck2)){if($null -ne $d){try{if($owned){$d.Saved=-1};$d.Close()}catch{$result.close_error=$_.Exception.Message};Release-Com $d}}
 $deck=$null;$deck2=$null
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$closed=$true;$result.cleanup='quit_owned_empty_application'}else{$result.cleanup='left_open_to_preserve_non_owned_documents'}}catch{$result.cleanup='quit_failed';$result.cleanup_error=$_.Exception.Message};Release-Com $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();[GC]::Collect()
 # Final shutdown is also observed by the Node parent AFTER this PowerShell
 # process exits, when its remaining transient RCWs have been released.
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 5){Start-Sleep -Milliseconds 200;$w++}
 $result.after_powerpoint_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
 Write-JsonFile (Join-Path $EvidenceDirectory 'cleanup-result.json') ([ordered]@{case_id=$CaseId;cleanup=$result.cleanup;owned=$owned;after_pids=$result.after_powerpoint_pids;cleanup_error=$result.cleanup_error})
 if($ResponseFile){Write-JsonFile $ResponseFile $result}
}
if($result.success){exit 0}else{exit 5}
