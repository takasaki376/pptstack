param([string]$SpecJson,[string]$OutDir)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type -Path (Join-Path $PSScriptRoot 'SlideImgUtil.cs') -ReferencedAssemblies System.Drawing
Add-Type @"
using System;using System.Runtime.InteropServices;
public class FG2{
 [DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int c);
}
"@
$spec=Get-Content -Raw -Encoding UTF8 $SpecJson | ConvertFrom-Json
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$logPath=Join-Path $OutDir 'capture-log.json'
$logs=@()
function Snap($path){
 $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds
 $bmp=New-Object Drawing.Bitmap($b.Width,$b.Height)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.CopyFromScreen($b.Location,[Drawing.Point]::Empty,$b.Size)
 $g.Dispose();$bmp.Save([IO.Path]::GetFullPath($path),[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
$app=$null
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $officeVersion=$app.Version
 foreach($deck in $spec){
  $pres=$null
  try{
   $pres=$app.Presentations.Open([IO.Path]::GetFullPath($deck.pptx),-1,0,-1)
   $pres.Windows(1).WindowState=3
   Start-Sleep -Milliseconds 1200
   $hwnd=(Get-Process POWERPNT).MainWindowHandle
   [void][FG2]::ShowWindow($hwnd,9);[void][FG2]::SetForegroundWindow($hwnd)
   Start-Sleep -Milliseconds 800
   # ---- edit-view captures ----
   foreach($s in $deck.slides){
    $pres.Slides.Item($s.index).Select()
    Start-Sleep -Milliseconds 900
    $full=Join-Path $OutDir ($s.id+'-normal-full.png')
    Snap $full
    $crop=Join-Path $OutDir ($s.id+'-normal-slide.png')
    $res=[SlideImgUtil]::DetectCrop($full,$crop,'edit',$s.aspect)
    $logs+=[ordered]@{id=$s.id;phase='normal';pptx=$deck.pptx;slide_index=$s.index;capture=$full;crop=$crop;detect=($res|ConvertFrom-Json)}
   }
   # ---- show captures ----
   $pres.SlideShowSettings.Run()
   Start-Sleep -Milliseconds 2500
   $sw=$app.SlideShowWindows.Item(1)
   foreach($s in $deck.slides){
    $sw.View.GotoSlide($s.index)
    Start-Sleep -Milliseconds 1800
    $full=Join-Path $OutDir ($s.id+'-show-full.png')
    Snap $full
    $crop=Join-Path $OutDir ($s.id+'-show.png')
    $res=[SlideImgUtil]::DetectCrop($full,$crop,'show',$s.aspect)
    $logs+=[ordered]@{id=$s.id;phase='show';pptx=$deck.pptx;slide_index=$s.index;capture=$full;crop=$crop;detect=($res|ConvertFrom-Json)}
   }
   try{$sw.View.Exit()}catch{}
   Start-Sleep -Milliseconds 800
   $pres.Close()
   Start-Sleep -Milliseconds 500
  }finally{
   if($null -ne $pres){try{$pres.Close()}catch{}}
  }
 }
}finally{
 if($null -ne $app){try{if($app.Presentations.Count -eq 0){$app.Quit()}}catch{};if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}}
 ($logs|ConvertTo-Json -Depth 6)|Set-Content -Path $logPath -Encoding UTF8
 [ordered]@{office_version=$officeVersion;captured_at=(Get-Date).ToString('o');screen='1920x1200';logs=$logs.Count}|ConvertTo-Json|Set-Content -Path (Join-Path $OutDir 'capture-env.json') -Encoding UTF8
}
Write-Output "done logs=$($logs.Count) office=$officeVersion"
