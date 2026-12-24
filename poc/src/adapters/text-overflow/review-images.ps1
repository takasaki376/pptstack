param([Parameter(Mandatory=$true)][string]$Root,[switch]$CaptureUI,[int]$Limit=25,[string]$CaptureName='ui-001',[string]$SourceFolder='generate',[string]$SlideNumbers='')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$utf8=New-Object Text.UTF8Encoding($false)
$Root=[IO.Path]::GetFullPath($Root)
function Release($o){if($null -ne $o -and [Runtime.InteropServices.Marshal]::IsComObject($o)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o)}}
function FileHash($p){$s=[Security.Cryptography.SHA256]::Create();$f=[IO.File]::OpenRead($p);try{return ([BitConverter]::ToString($s.ComputeHash($f))).Replace('-','').ToLower()}finally{$f.Dispose();$s.Dispose()}}
if(!$CaptureUI){
 $dest=Join-Path $Root 'contact';if(Test-Path -LiteralPath $dest){throw 'contact output exists'}
 New-Item -ItemType Directory -Path $dest|Out-Null
 for($start=1;$start -le 25;$start+=5){
  $bmp=New-Object Drawing.Bitmap(960,2700);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::White)
  for($j=0;$j -lt 5;$j++){$i=$start+$j;$im=[Drawing.Image]::FromFile((Join-Path $Root ('generate/png/slide-{0:D3}.png' -f $i)));$g.DrawImage($im,0,($j*540),960,540);$im.Dispose()}
  $bmp.Save((Join-Path $dest ('pages-{0:D3}.png' -f $start)),[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$bmp.Dispose()
 }
 exit 0
}
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'Existing PowerPoint: refusing to attach'}
$dest=Join-Path $Root $CaptureName;if(Test-Path -LiteralPath $dest){throw 'UI output exists'}
New-Item -ItemType Directory -Path $dest|Out-Null
Add-Type @'
using System;using System.Runtime.InteropServices;
public static class OwnedWindowCapture {
 [StructLayout(LayoutKind.Sequential)] public struct RECT {public int Left,Top,Right,Bottom;}
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h,out RECT r);
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h,IntPtr dc,uint f);
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll")] public static extern bool RedrawWindow(IntPtr h,IntPtr rect,IntPtr rgn,uint flags);
}
'@
$app=$null;$pres=$null;$win=$null;$own=$false
$sourcePath=Join-Path $Root ($SourceFolder+'/source.pptx')
$result=[ordered]@{source=$sourcePath;source_sha256_before=(FileHash $sourcePath);method='Win32 PrintWindow(owned HWND, flags0); native normal view, not exported slide';rows=@();success=$false}
try{
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1
 $ids=@(Get-Process POWERPNT|Select-Object -ExpandProperty Id);$own=$ids.Count -eq 1;if(!$own){throw 'ownership ambiguous'}
 $pres=$app.Presentations.Open($result.source,-1,0,-1);$win=$pres.Windows.Item(1);$win.ViewType=9
 $process=Get-Process -Id $ids[0];$process.Refresh();$hwnd=$process.MainWindowHandle
 if($hwnd -eq [IntPtr]::Zero){throw 'owned process has no main window'}
 $ownerId=[uint32]0;[void][OwnedWindowCapture]::GetWindowThreadProcessId($hwnd,[ref]$ownerId)
 if($ids -notcontains [int]$ownerId){throw 'HWND is not owned'}
 $result.owned_pid=$ownerId
 $indices=@(1..([Math]::Min($Limit,$pres.Slides.Count)));if($SlideNumbers){$indices=@($SlideNumbers.Split(',')|ForEach-Object {[int]$_})}
 foreach($i in $indices){
  $view=$win.View;$view.GotoSlide($i);[void][OwnedWindowCapture]::RedrawWindow($hwnd,[IntPtr]::Zero,[IntPtr]::Zero,1413);Start-Sleep -Milliseconds 600
  if($view.Slide.SlideIndex -ne $i){throw 'wrong slide'}
  $rect=New-Object OwnedWindowCapture+RECT
  if(![OwnedWindowCapture]::GetWindowRect($hwnd,[ref]$rect)){throw 'GetWindowRect failed'}
  $w=$rect.Right-$rect.Left;$h=$rect.Bottom-$rect.Top;if($w -lt 300 -or $h -lt 300){throw 'invalid window dimensions'}
  $bmp=New-Object Drawing.Bitmap($w,$h);$g=[Drawing.Graphics]::FromImage($bmp);$dc=$g.GetHdc()
  try{$ok=[OwnedWindowCapture]::PrintWindow($hwnd,$dc,0)}finally{$g.ReleaseHdc($dc)}
  if(!$ok){throw 'PrintWindow failed'}
  $file=Join-Path $dest ('GT-slide-{0:D3}.png' -f $i);$bmp.Save($file,[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$bmp.Dispose()
  $result.rows+=@{slide=$i;slide_id=[int]$view.Slide.SlideID;view_type=[int]$win.ViewType;file=$file;width=$w;height=$h;sha256=(FileHash $file);visual_validity='pending_codex_review'}
  Release $view
 }
 $result.success=$true
}catch{$result.error=$_.Exception.Message;$result.stack=$_.ScriptStackTrace}
finally{
 Release $win;$win=$null
 if($null -ne $pres){$pres.Saved=-1;$pres.Close();Release $pres;$pres=$null}
 if($null -ne $app){if($own -and $app.Presentations.Count -eq 0){$app.Quit()};Release $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers()
 $result.source_sha256_after=FileHash $result.source
 [IO.File]::WriteAllText((Join-Path $dest 'capture.json'),($result|ConvertTo-Json -Depth 15),$utf8)
}
if(!$result.success){exit 5}
