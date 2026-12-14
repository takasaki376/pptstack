param([string]$Pptx,[int]$SlideIndex,[string]$OutPng,[int]$W=1920)
$ErrorActionPreference='Stop'
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
try{
 $pres=$app.Presentations.Open([IO.Path]::GetFullPath($Pptx),0,0,0)
 $sl=$pres.Slides.Item($SlideIndex)
 $sw=[double]$pres.PageSetup.SlideWidth;$sh=[double]$pres.PageSetup.SlideHeight
 $h=[Math]::Round($W*$sh/$sw)
 $sl.Export([IO.Path]::GetFullPath($OutPng),'PNG',[int]$W,[int]$h)
 $pres.Close()
}finally{
 try{$app.Quit()}catch{}
 if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
 $w=0;while(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -gt 0 -and $w -lt 300){Start-Sleep -Milliseconds 200;$w++}
}
Write-Output "exported $OutPng"
