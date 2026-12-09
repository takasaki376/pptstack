param([string]$RequestFile,[string]$ResultFile)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false)
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
$app=$null;$deck=$null;$owned=$false;$results=New-Object Collections.ArrayList
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach to user application'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Cannot prove application ownership'};$owned=$true
 $jobs=Get-Content -LiteralPath $RequestFile -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($job in $jobs){
  $row=[ordered]@{case_id=$job.case_id;input=$job.input;success=$false;action=$job.action;started_at=[DateTimeOffset]::Now.ToString('o')}
  try{
   $deck=$app.Presentations.Open($job.input,-1,0,0)
   $row.slide_count=$deck.Slides.Count
   if($job.action -eq 'notes'){
    $deck.Close();Release $deck;$deck=$app.Presentations.Open($job.input,0,0,0)
    $slide=$deck.Slides.Item([int]$job.slide);$body=$null
    for($i=1;$i -le $slide.NotesPage.Shapes.Count;$i++){$s=$slide.NotesPage.Shapes.Item($i);if($s.Type -eq 14 -and $s.PlaceholderFormat.Type -eq 2){$body=$s;break};Release $s}
    if($null -eq $body){throw 'Notes body placeholder unavailable'}
    $body.TextFrame.TextRange.Text=$job.text;Release $body;Release $slide
   }
   if($job.action -eq 'notes' -or $job.action -eq 'save'){
    if(Test-Path -LiteralPath $job.output){throw 'Preserve prior native output'}
    $deck.SaveAs($job.output,24);$deck.Close();Release $deck;$deck=$app.Presentations.Open($job.output,-1,0,0);$row.output=$job.output;$row.reopened_saved_output=$true
   }elseif($job.action -eq 'reopen'){$deck.Close();Release $deck;$deck=$app.Presentations.Open($job.input,-1,0,0);$row.reopened=$true}
   foreach($slideIndex in $job.render_slides){$slide=$deck.Slides.Item([int]$slideIndex);$image=Join-Path $job.image_dir ('slide-'+$slideIndex+'.png');if(Test-Path -LiteralPath $image){throw 'Preserve previous render'};$slide.Export($image,'PNG',1920,1080);Release $slide}
   $row.rendered_slides=$job.render_slides;$row.success=$true
  }catch{$row.error=$_.Exception.Message;$row.position=$_.InvocationInfo.PositionMessage}
  finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{$row.close_error=$_.Exception.Message};Release $deck;$deck=$null};[GC]::Collect();[GC]::WaitForPendingFinalizers()}
  [void]$results.Add($row);[IO.File]::WriteAllText($ResultFile,(@{owned_pids=$pids;results=@($results.ToArray());cleanup='pending'}|ConvertTo-Json -Depth 25),$utf8)
  Write-Output ($job.case_id+' success='+$row.success)
 }
}finally{
 $cleanup='application_not_created'
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$cleanup='quit_owned_empty_application'}else{$cleanup='preserved_other_presentations'}}catch{$cleanup=$_.Exception.Message};Release $app}
 [GC]::Collect();[GC]::WaitForPendingFinalizers()
 [IO.File]::WriteAllText($ResultFile,(@{owned_pids=$pids;results=@($results.ToArray());cleanup=$cleanup}|ConvertTo-Json -Depth 25),$utf8)
}
