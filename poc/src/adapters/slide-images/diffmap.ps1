param([string]$Overlay)
Add-Type -AssemblyName System.Drawing
$bmp=[System.Drawing.Bitmap]::FromFile((Resolve-Path $Overlay))
# grid histogram: 20x12 cells, count red diff pixels
$gx=20;$gy=12
$grid=New-Object 'int[,]' $gx,$gy
$minx=9999;$miny=9999;$maxx=0;$maxy=0;$cnt=0
for($y=0;$y -lt $bmp.Height;$y++){
 for($x=0;$x -lt $bmp.Width;$x++){
  $c=$bmp.GetPixel($x,$y)
  if($c.R -gt 200 -and $c.G -lt 80 -and $c.B -lt 80){
   $cnt++
   if($x -lt $minx){$minx=$x}; if($x -gt $maxx){$maxx=$x}
   if($y -lt $miny){$miny=$y}; if($y -gt $maxy){$maxy=$y}
   $cx=[Math]::Min($gx-1,[int]($x*$gx/$bmp.Width)); $cy=[Math]::Min($gy-1,[int]($y*$gy/$bmp.Height))
   $grid[$cx,$cy]++
  }
 }
}
Write-Output ("red={0} bbox=[{1},{2},{3},{4}] size={5}x{6}" -f $cnt,$minx,$miny,$maxx,$maxy,$bmp.Width,$bmp.Height)
for($cy=0;$cy -lt $gy;$cy++){
 $row=''
 for($cx=0;$cx -lt $gx;$cx++){
  $v=$grid[$cx,$cy]
  $row += $(if($v -eq 0){'.'}elseif($v -lt 50){'+'}elseif($v -lt 500){'*'}else{'#'})
 }
 Write-Output ("y{0:d2} {1}" -f $cy,$row)
}
$bmp.Dispose()
