param([string]$Out,[int]$W,[int]$H,[string]$Mode='white',[int]$RectX=0,[int]$RectY=0,[int]$RectW=0,[int]$RectH=0)
Add-Type -AssemblyName System.Drawing
$b=New-Object Drawing.Bitmap($W,$H)
$g=[Drawing.Graphics]::FromImage($b)
if($Mode -eq 'black'){$g.Clear([Drawing.Color]::Black)}else{$g.Clear([Drawing.Color]::White)}
if($RectW -gt 0){$g.FillRectangle([Drawing.Brushes]::Black,$RectX,$RectY,$RectW,$RectH)}
$b.Save($Out,[Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$b.Dispose()
