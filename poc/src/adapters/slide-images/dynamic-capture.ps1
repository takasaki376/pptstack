param([string]$Pptx,[int]$SlideIndex,[string]$OutDir,[string]$CaseId)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;using System.Runtime.InteropServices;
public class FG3{
 [DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int c);
}
"@
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
function Snap($name){
 $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds
 $bmp=New-Object Drawing.Bitmap($b.Width,$b.Height)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.CopyFromScreen($b.Location,[Drawing.Point]::Empty,$b.Size)
 $g.Dispose();$bmp.Save((Join-Path $OutDir $name),[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
$records=[ordered]@{case_id=$CaseId;pptx=[IO.Path]::GetFullPath($Pptx);slide_index=$SlideIndex;events=@();note='dynamic playback records; still PNG expectation = show start frame before any click'}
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
 $sw.View.GotoSlide($SlideIndex)
 Start-Sleep -Milliseconds 2000
 $t0=Get-Date
 Snap 'frame-0-start.png'
 $records.events+=,[ordered]@{seq=0;action='show_start';file='frame-0-start.png';offset_ms=[int]((Get-Date)-$t0).TotalMilliseconds}
 # advance clicks: animation case needs 2 clicks; media case 1 click then wait for playback
 $clicks=if($CaseId -eq 'IMG07'){2}else{1}
 for($i=1;$i -le $clicks;$i++){
  $sw.View.Next()
  Start-Sleep -Milliseconds 1200
  Snap "frame-$i-click$i.png"
  $records.events+=,[ordered]@{seq=$i;action="click_$i";file="frame-$i-click$i.png";offset_ms=[int]((Get-Date)-$t0).TotalMilliseconds}
 }
 if($CaseId -eq 'IMG08'){
  Start-Sleep -Milliseconds 2500
  Snap 'frame-2-after-play.png'
  $records.events+=,[ordered]@{seq=2;action='after_play_wait_2500ms';file='frame-2-after-play.png';offset_ms=[int]((Get-Date)-$t0).TotalMilliseconds;note='audio playback audible verification is manual; PNG cannot contain audio'}
 }
 try{$sw.View.Exit()}catch{}
 Start-Sleep -Milliseconds 800
}finally{
 if($null -ne $pres){try{$pres.Close()}catch{};if([Runtime.InteropServices.Marshal]::IsComObject($pres)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($pres)}}
 if($null -ne $app){
  try{while($app.Presentations.Count -gt 0){$app.Presentations.Item($app.Presentations.Count).Close()}}catch{}
  try{$app.Quit()}catch{}
  if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
 }
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 450){Start-Sleep -Milliseconds 200;$w++}
 ($records|ConvertTo-Json -Depth 6)|Set-Content -Path (Join-Path $OutDir 'dynamic-record.json') -Encoding UTF8
}
Write-Output "done $CaseId"
