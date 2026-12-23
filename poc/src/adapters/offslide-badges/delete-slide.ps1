param([Parameter(Mandatory=$true)][string]$SpecJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
# PoC13 deletion trial.
# spec: {dst, slide_name, expect_slides_before, expect_slides_after,
#        deleted_badge_id, survive_badge_id, result_json,
#        expect_show_type, expect_advance_mode}
# Flow: open owned copy -> delete ONE slide (slide .Name = logical id) -> Save ->
# Close -> REOPEN same file in same owned app -> verify slide count, badge ID
# set (deleted absent / survivor present), ShowType/AdvanceMode -> Close ->
# write evidence JSON. Never attaches to a user PowerPoint instance.
$spec=[IO.File]::ReadAllText($SpecJson,[Text.Encoding]::UTF8)|ConvertFrom-Json
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$deck=$null
function Get-ShapeBadgeIds($pres){
 $ids=@()
 foreach($sl in $pres.Slides){
  foreach($sh in $sl.Shapes){
   try{
    $t=$sh.Tags
    if($null -ne $t){
     $v=$null
     try{$v=$t.Item('POC_ID')}catch{$v=$null}
     if($v -and ("$v") -like 'P13-BDG-*'){$ids+=@{slide=$sl.Name;badge_id="$v"}}
    }
   }catch{}
  }
 }
 return $ids
}
function Read-SS($pres){
 $sss=$pres.SlideShowSettings
 return [ordered]@{show_type=$sss.ShowType;advance_mode=$sss.AdvanceMode;loop=$sss.LoopUntilStopped}
}
try{
 if(-not (Test-Path -LiteralPath $spec.dst)){throw "dst missing: $($spec.dst)"}
 $deck=$app.Presentations.Open($spec.dst,0,0,0)
 if($deck.Slides.Count -ne $spec.expect_slides_before){throw "slide count before=$($deck.Slides.Count) expected $($spec.expect_slides_before)"}
 $hit=$null
 for($i=1;$i -le $deck.Slides.Count;$i++){
  $sl=$deck.Slides.Item([int]$i)
  if($sl.Name -eq $spec.slide_name){$hit=$sl;break}
 }
 if($null -eq $hit){throw "slide not found: $($spec.slide_name)"}
 $hit.Delete()
 if($deck.Slides.Count -ne $spec.expect_slides_after){throw "slide count after=$($deck.Slides.Count) expected $($spec.expect_slides_after)"}
 $deck.Save()
 $deck.Close();$deck=$null
 # reopen verification (same owned app instance)
 $reopen=$app.Presentations.Open($spec.dst,0,0,0)
 $reopenErr=@()
 try{
  $ev=[ordered]@{ok=$true;dst=$spec.dst;deleted_slide=$spec.slide_name}
  $ev.slides_after_reopen=$reopen.Slides.Count
  if($reopen.Slides.Count -ne $spec.expect_slides_after){$reopenErr+="slide_count_reopen=$($reopen.Slides.Count)"}
  $ev.slide_names=@();for($i=1;$i -le $reopen.Slides.Count;$i++){$ev.slide_names+=$reopen.Slides.Item([int]$i).Name}
  $ev.badge_ids=Get-ShapeBadgeIds $reopen
  $ev.badge_id_set=@($ev.badge_ids|ForEach-Object{$_.badge_id}|Sort-Object)
  $delPresent=@($ev.badge_ids|Where-Object{$_.badge_id -eq $spec.deleted_badge_id}).Count -gt 0
  $survPresent=@($ev.badge_ids|Where-Object{$_.badge_id -eq $spec.survive_badge_id}).Count -gt 0
  $ev.deleted_present=$delPresent;$ev.survivor_present=$survPresent
  if($delPresent){$reopenErr+='deleted_badge_still_present'}
  if(-not $survPresent){$reopenErr+='survivor_badge_missing'}
  $ss=Read-SS $reopen;$ev.show_settings=$ss
  if($null -ne $spec.expect_show_type -and $ss.show_type -ne $spec.expect_show_type){$reopenErr+="show_type=$($ss.show_type)"}
  if($null -ne $spec.expect_advance_mode -and $ss.advance_mode -ne $spec.expect_advance_mode){$reopenErr+="advance_mode=$($ss.advance_mode)"}
  $ev.ok=($reopenErr.Count -eq 0)
  if($reopenErr){$ev.errors=$reopenErr}
 }finally{try{$reopen.Close()}catch{}}
 if($spec.result_json){[IO.File]::WriteAllText($spec.result_json,($ev|ConvertTo-Json -Depth 10),$utf8)}
 $ev|ConvertTo-Json -Depth 6
 if($reopenErr -and $reopenErr.Count){exit 2}
}finally{
 if($null -ne $deck){try{$deck.Close()}catch{}}
 try{if($app.Presentations.Count -eq 0){$app.Quit()}}catch{}
 if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
}
