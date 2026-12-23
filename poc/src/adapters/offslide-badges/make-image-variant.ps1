param([Parameter(Mandatory=$true)][string]$Base,[Parameter(Mandatory=$true)][string]$Out,
 [int]$RectX=0,[int]$RectY=0,[int]$RectW=0,[int]$RectH=0,
 [string]$Mode='badge',[string]$ColorHex='7030A0',[switch]$Blank)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$src=[Drawing.Bitmap]::FromFile($Base)
$b=New-Object Drawing.Bitmap($src.Width,$src.Height,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g=[Drawing.Graphics]::FromImage($b)
$g.DrawImage($src,0,0)
$src.Dispose()
if($Blank){$g.Clear([Drawing.Color]::White)}
if($RectW -gt 0 -and $RectH -gt 0){
 if($Mode -eq 'badge'){
  $c=[Drawing.Color]::FromArgb(0x70,0x30,0xA0)
 }else{$c=[Drawing.Color]::FromArgb(200,30,30)}
 $br=New-Object Drawing.SolidBrush($c)
 $g.FillRectangle($br,$RectX,$RectY,$RectW,$RectH)
 $br.Dispose()
}
$b.Save($Out,[Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$b.Dispose()
Write-Output "wrote $Out"
