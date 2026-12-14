param([string]$Png)
Add-Type -AssemblyName System.Drawing
$bmp=[System.Drawing.Bitmap]::FromFile((Resolve-Path $Png))
$minx=9999;$miny=9999;$maxx=-1;$maxy=-1;$cnt=0
# scan coarse grid for non-black bbox
for($y=0;$y -lt $bmp.Height;$y+=4){
 for($x=0;$x -lt $bmp.Width;$x+=4){
  $c=$bmp.GetPixel($x,$y)
  if($c.R -gt 8 -or $c.G -gt 8 -or $c.B -gt 8){
   $cnt++
   if($x -lt $minx){$minx=$x};if($x -gt $maxx){$maxx=$x}
   if($y -lt $miny){$miny=$y};if($y -gt $maxy){$maxy=$y}
  }
 }
}
Write-Output ("{0} {1}x{2} nonblack~{3} bbox=[{4},{5},{6},{7}]" -f $Png,$bmp.Width,$bmp.Height,$cnt,$minx,$miny,$maxx,$maxy)
$bmp.Dispose()
