param([string]$Pptx,[int]$SlideIndex,[string]$OutPng,[string]$OutJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
$app=$null;$pres=$null
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
function Snap($path){
 $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds
 $bmp=New-Object Drawing.Bitmap($b.Width,$b.Height)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.CopyFromScreen($b.Location,[Drawing.Point]::Empty,$b.Size)
 $g.Dispose();$bmp.Save([IO.Path]::GetFullPath($path),[Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 Snap "$OutPng.before.png"
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $pres=$app.Presentations.Open([IO.Path]::GetFullPath($Pptx),-1,0,-1)
 $pres.Windows(1).WindowState=3
 Start-Sleep -Milliseconds 800
 $pres.SlideShowSettings.ShowType=3
 $pres.SlideShowSettings.Run()
 Start-Sleep -Milliseconds 2500
 $sw=$app.SlideShowWindows.Item(1)
 if($SlideIndex -gt 1){$sw.View.GotoSlide($SlideIndex)}
 Start-Sleep -Milliseconds 2000
 Snap $OutPng
 $bb=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds
 $meta=[ordered]@{pptx=[IO.Path]::GetFullPath($Pptx);slide_index=$SlideIndex;screen=@{x=$bb.X;y=$bb.Y;width=$bb.Width;height=$bb.Height};show=@{left=$sw.Left;top=$sw.Top;width=$sw.Width;height=$sw.Height}}
 if($OutJson){($meta|ConvertTo-Json -Compress)|Set-Content -Path ([IO.Path]::GetFullPath($OutJson)) -Encoding UTF8}
 try{$sw.View.Exit()}catch{}
 Start-Sleep -Milliseconds 800
}finally{
 if($null -ne $pres){try{$pres.Close()}catch{};if([Runtime.InteropServices.Marshal]::IsComObject($pres)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($pres)}}
 if($null -ne $app){try{if($app.Presentations.Count -eq 0){$app.Quit()}}catch{};if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}}
}
Write-Output "captured=$OutPng"
