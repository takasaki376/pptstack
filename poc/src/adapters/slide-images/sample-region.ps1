param([string]$A,[string]$B,[int]$X,[int]$Y,[int]$W,[int]$H)
Add-Type -AssemblyName System.Drawing
$ba=[System.Drawing.Bitmap]::FromFile((Resolve-Path $A))
$bb=[System.Drawing.Bitmap]::FromFile((Resolve-Path $B))
Write-Output ("A={0} {1}x{2}  B={3} {4}x{5}" -f $A,$ba.Width,$ba.Height,$B,$bb.Width,$bb.Height)
$xEnd=[Math]::Min($ba.Width-1,$X+$W); $yEnd=[Math]::Min($ba.Height-1,$Y+$H)
$xs=@(); for($i=0;$i -lt 8;$i++){$xs+=[Math]::Min($xEnd-1,[int]($X+($W-1)*$i/7))}
$ys=@(); for($i=0;$i -lt 6;$i++){$ys+=[Math]::Min($yEnd-1,[int]($Y+($H-1)*$i/5))}
foreach($y in $ys){
 $row=''
 foreach($x in $xs){
  $ca=$ba.GetPixel($x,$y)
  $bx=[Math]::Min($bb.Width-1,[int]($x*$bb.Width/$ba.Width))
  $by=[Math]::Min($bb.Height-1,[int]($y*$bb.Height/$ba.Height))
  $cb=$bb.GetPixel($bx,$by)
  $row += (" [{0:X2}{1:X2}{2:X2}|{3:X2}{4:X2}{5:X2}]" -f $ca.R,$ca.G,$ca.B,$cb.R,$cb.G,$cb.B)
 }
 Write-Output $row
}
$ba.Dispose();$bb.Dispose()
