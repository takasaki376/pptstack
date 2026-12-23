param([Parameter(Mandatory=$true)][string]$SpecJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
# PoC13 review deck builder.
# spec: {fixtureDir, reviewDir, sizes:{A:{src,file,w_pt,h_pt,nobadge},...}, cases:[{size,alt_no,slide_logical_id,badge_logical_id,badge_uuid,group_id,badge_text:[l1,l2],title_text,body_lines:[..]}], show:{...}}
$spec=[IO.File]::ReadAllText($SpecJson,[Text.Encoding]::UTF8)|ConvertFrom-Json
$results=@();$errors=@()
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$owned=$true
function Rel($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function ComRelease(){foreach($v in @($script:pres,$script:deck)){Rel $v};Rel $app;$script:pres=$null;$script:deck=$null}
try{
 foreach($sname in @($spec.sizes.PSObject.Properties.Name)){
  $sz=$spec.sizes.$sname;$pres=$null;$deck=$null
  try{
   $src=Join-Path $spec.fixtureDir $sz.src
   $nob=Join-Path $spec.reviewDir $sz.nobadge
   $ed=Join-Path $spec.reviewDir $sz.file
   $build=Join-Path $spec.reviewDir ("build-"+$sname+".pptx")
   Copy-Item -LiteralPath $src -Destination $build -Force
   $deck=$app.Presentations.Open($build,0,0,0)
   # record show settings before (property existence recorded; no silent defaults)
   $sss=$deck.SlideShowSettings
   $sssProps=@($sss.PSObject.Properties.Name)
   $readSss=({param($n) if($sssProps -contains $n){try{return $sss.$n}catch{return 'READ_ERR'}}else{return 'NO_PROP'}})
   $before=[ordered]@{show_type=(& $readSss 'ShowType');advance_mode=(& $readSss 'AdvanceMode');loop=(& $readSss 'LoopUntilStopped');with_narration=(& $readSss 'ShowWithNarration');use_timings=(& $readSss 'UseTimings');presenter_view=(& $readSss 'ShowPresenterView');props=$sssProps}
   # keep slide1 only, duplicate -> 2 slides
   for($i=$deck.Slides.Count;$i -ge 2;$i--){$deck.Slides.Item($i).Delete()}
   $slide1=$deck.Slides.Item(1)
   $cases=@($spec.cases|Where-Object {$_.size -eq $sname}|Sort-Object {[int]$_.alt_no})
   # fill slide1 = alt1
   function FillSlide($sl,$c){
    foreach($ph in $sl.Shapes.Placeholders){
     $t=$ph.PlaceholderFormat.Type
     if($t -eq 1){$ph.TextFrame.TextRange.Text=$c.title_text}
     elseif($t -eq 2){$ph.TextFrame.TextRange.Text=($c.body_lines -join "`r")}
    }
   }
   FillSlide $slide1 $cases[0]
   # duplicate slide1 -> slide2 = alt2
   $range=$slide1.Duplicate();$slide2=$range.Item(1)
   FillSlide $slide2 $cases[1]
   # slide names + tags + transitions
   foreach($pair in @(@($slide1,$cases[0]),@($slide2,$cases[1]))){
    $sl=$pair[0];$c=$pair[1]
    $sl.Name=$c.slide_logical_id
    [void]$sl.Tags.Add('POC_SLIDE',$c.slide_logical_id)
    [void]$sl.Tags.Add('POC_DECK','P13-'+$sname)
    try{$sl.SlideShowTransition.AdvanceOnClick=$true;$sl.SlideShowTransition.AdvanceOnTime=0}catch{$errors+=('transition set failed '+$sname+' '+$c.slide_logical_id+': '+$_.Exception.Message)}
   }
   # show settings for review copy: presenter/speaker(1) + manual click advance(ppSlideShowManualAdvance=1)
   $setErr=@()
   if(-not ($sssProps -contains 'ShowType')){$setErr+='ShowType missing'}else{$sss.ShowType=1}
   if(-not ($sssProps -contains 'AdvanceMode')){$setErr+='AdvanceMode missing'}else{$sss.AdvanceMode=1}
   if($sssProps -contains 'LoopUntilStopped'){$sss.LoopUntilStopped=$false}
   if($sssProps -contains 'ShowPresenterView'){$sss.ShowPresenterView=$true}
   if($setErr.Count){throw ('SlideShowSettings set failed: '+($setErr -join ','))}
   $after=[ordered]@{show_type=$sss.ShowType;advance_mode=$sss.AdvanceMode;loop=(& $readSss 'LoopUntilStopped');with_narration=(& $readSss 'ShowWithNarration');use_timings=(& $readSss 'UseTimings');presenter_view=(& $readSss 'ShowPresenterView');props=$sssProps}
   # save nobadge copy first (no badges yet)
   $deck.SaveAs($nob,24)  # ppSaveAsOpenXMLPresentation
   # add badges to both slides
   $badgeInfo=@()
   foreach($pair in @(@($slide1,$cases[0]),@($slide2,$cases[1]))){
    $sl=$pair[0];$c=$pair[1]
    $bx=$sz.w_pt+12.0;$by=($sz.h_pt-54.0)/2.0
    $bg=$sl.Shapes.AddShape(1,$bx,$by,150,54)   # msoShapeRectangle
    try{$bg.Fill.ForeColor.RGB=([int](0x70 + 0x30*256 + 0xA0*65536))}catch{}
    try{$bg.Line.Visible=0}catch{}
    try{$bg.Shadow.Visible=0}catch{}
    try{$bg.Name=('BADGE_'+$sname+'_'+$c.alt_no+'_BG')}catch{}
    $tb=$sl.Shapes.AddTextbox(1,$bx+6,$by+8,140,38)
    try{$tb.Name=('BADGE_'+$sname+'_'+$c.alt_no+'_LABEL')}catch{}
    try{$tf=$tb.TextFrame;$tf.WordWrap=1;$tf.VerticalAnchor=3}catch{}
    $tr=$tb.TextFrame.TextRange
    $tr.Text=($c.badge_text -join "`r")
    try{$tr.ParagraphFormat.Alignment=2}catch{}
    try{$tr.Font.Name='Yu Gothic';$tr.Font.Color.RGB=16777215;$tr.Font.Bold=-1}catch{}
    try{$tr.Paragraphs(1).Font.Size=18}catch{}
    try{$tr.Paragraphs(2).Font.Size=8.5;$tr.Paragraphs(2).Font.Bold=0}catch{}
    $rng=$sl.Shapes.Range([object[]]@($bg.Name,$tb.Name))
    $grp=$rng.Group()
    try{$grp.Name=('BADGE_'+$sname+'_'+$c.alt_no)}catch{}
    try{$grp.Left=$bx;$grp.Top=$by;$grp.Width=150;$grp.Height=54}catch{}
    try{$grp.Tags.Add('POC_ID',$c.badge_logical_id)}catch{$errors+=('tag POC_ID failed '+$sname)}
    try{$grp.Tags.Add('POC_UUID',$c.badge_uuid)}catch{}
    try{$grp.AlternativeText=('UUID='+$c.badge_uuid)}catch{}
    $badgeInfo+=[ordered]@{slide=$c.slide_logical_id;badge_id=$c.badge_logical_id;group_id=$c.group_id;name=$grp.Name;left=$grp.Left;top=$grp.Top;width=$grp.Width;height=$grp.Height}
   }
   $deck.SaveAs($ed,24)
   $results+=[ordered]@{size=$sname;nobadge=$nob;editable=$ed;slides=$deck.Slides.Count;badge=$badgeInfo;show_before=$before;show_after=$after;build_tmp=$build}
   try{$deck.Close()}catch{$errors+=('deck close failed '+$sname+': '+$_.Exception.Message)}
  }catch{
   $errors+=($sname+': '+$_.Exception.Message)
   if($deck){try{$deck.Close()}catch{}}
  }
 }
}finally{
 try{if($app.Presentations.Count -eq 0){$app.Quit()}}catch{}
 Rel $app
}
[IO.File]::WriteAllText((Join-Path $spec.reviewDir 'build-result.json'),($results|ConvertTo-Json -Depth 10),$utf8)
[IO.File]::WriteAllText((Join-Path $spec.reviewDir 'build-errors.json'),($errors|ConvertTo-Json -Depth 5),$utf8)
$results|ConvertTo-Json -Depth 6
if($errors.Count){Write-Output ('ERRORS: '+($errors -join ' | '))}
