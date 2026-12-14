param([string]$Pptx,[string]$OutDir,[int]$AnimSlide=4,[int]$AudioSlide=5,[int]$NavCount=6)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$records=[ordered]@{pptx=[IO.Path]::GetFullPath($Pptx);started=(Get-Date).ToString('o');events=@();note='COM-driven slideshow event log; no screen pixels (session-isolated capture unavailable)'}
$app=$null;$pres=$null
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pres=$app.Presentations.Open([IO.Path]::GetFullPath($Pptx),-1,0,-1)
 $pres.Windows(1).WindowState=3
 Start-Sleep -Milliseconds 800
 $pres.SlideShowSettings.Run()
 Start-Sleep -Milliseconds 2500
 $sw=$app.SlideShowWindows.Item(1)
 $view=$sw.View
 $records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='show_started';slide=$view.Slide.SlideIndex}
 # navigate 1->5 via Next() (equivalent to click/enter when no pending animations)
 for($i=0;$i -lt $NavCount;$i++){
  try{$view.Next();Start-Sleep -Milliseconds 800
   $records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='next';slide=$view.Slide.SlideIndex}
  }catch{ $records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='next_error';error=$_.Exception.Message};break}
 }
 # go to slide 4 (FX03-S11) and fire clicks via GotoClick
 try{$view.GotoSlide($AnimSlide);Start-Sleep -Milliseconds 800;$records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='goto_slide';slide=$view.Slide.SlideIndex}}catch{$records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='goto_error';error=$_.Exception.Message}}
 # fire clicks via Next() (advances pending animations before slide)
 for($i=1;$i -le 4;$i++){
  try{$view.Next();Start-Sleep -Milliseconds 1200
   $records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action="next_on_anim_$i";slide=$view.Slide.SlideIndex}
  }catch{ $records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action="click_error_$i";error=$_.Exception.Message}}
 }
 # go to audio slide and click once
 try{$view.GotoSlide($AudioSlide);Start-Sleep -Milliseconds 800;$records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='goto_slide';slide=$view.Slide.SlideIndex}}catch{}
 try{$view.Next();Start-Sleep -Milliseconds 3000;$records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='audio_click_wait3000';slide=$view.Slide.SlideIndex}}catch{$records.events+=,[ordered]@{t=(Get-Date).ToString('HH:mm:ss.fff');action='audio_error';error=$_.Exception.Message}}
 try{$view.Exit()}catch{}
 Start-Sleep -Milliseconds 800
}finally{
 if($null -ne $pres){try{$pres.Close()}catch{};if([Runtime.InteropServices.Marshal]::IsComObject($pres)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($pres)}}
 if($null -ne $app){try{while($app.Presentations.Count -gt 0){$app.Presentations.Item($app.Presentations.Count).Close()}}catch{};try{$app.Quit()}catch{};if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}}
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 450){Start-Sleep -Milliseconds 200;$w++}
 ($records|ConvertTo-Json -Depth 8)|Set-Content -Path (Join-Path $OutDir 'slideshow-event-log.json') -Encoding UTF8
}
Write-Output 'done'
