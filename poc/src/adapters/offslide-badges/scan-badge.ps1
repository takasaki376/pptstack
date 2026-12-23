param([Parameter(Mandatory=$true)][string]$Png,[int]$R=112,[int]$G=48,[int]$B=160,[int]$Tol=24)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Runtime.InteropServices
$bmp=[Drawing.Bitmap]::FromFile((Resolve-Path $Png))
$w=$bmp.Width;$h=$bmp.Height
$rect=New-Object Drawing.Rectangle(0,0,$w,$h)
$data=$bmp.LockBits($rect,[Drawing.Imaging.ImageLockMode]::ReadOnly,[Drawing.Imaging.PixelFormat]::Format24bppRgb)
$bytes=New-Object byte[] ($data.Stride*$h)
[System.Runtime.InteropServices.Marshal]::Copy($data.Scan0,$bytes,0,$bytes.Length)
$bmp.UnlockBits($data);$bmp.Dispose()
$hit=0;$total=0;$rowBytes=$w*3
for($y=0;$y -lt $h;$y++){
 $rowStart=$y*$data.Stride
 for($x=0;$x -lt $rowBytes;$x+=3){
  $bb=$bytes[$rowStart+$x];$gg=$bytes[$rowStart+$x+1];$rr=$bytes[$rowStart+$x+2]  # BGR order
  $total++
  if([Math]::Abs($rr-$R) -le $Tol -and [Math]::Abs($gg-$G) -le $Tol -and [Math]::Abs($bb-$B) -le $Tol){$hit++}
 }
}
$o=[ordered]@{}
$o.png=$Png
$o.width=$w
$o.height=$h
$o.badge_color_rgb="$R,$G,$B"
$o.tolerance=$Tol
$o.total_px=$total
$o.badge_px=$hit
$o.ratio=($hit/$total)
$o|ConvertTo-Json -Compress
