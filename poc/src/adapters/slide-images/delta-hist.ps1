param([string]$A,[string]$B)
Add-Type -AssemblyName System.Drawing
$ba=[System.Drawing.Bitmap]::FromFile((Resolve-Path $A))
$bb=[System.Drawing.Bitmap]::FromFile((Resolve-Path $B))
$w=[Math]::Min($ba.Width,$bb.Width);$h=[Math]::Min($ba.Height,$bb.Height)
# buckets: <=8, 9-20, 21-40, 41-80, 81-160, >160
$buckets=@(0,0,0,0,0,0);$large=@()
for($y=0;$y -lt $h;$y++){
 for($x=0;$x -lt $w;$x++){
  $ca=$ba.GetPixel($x,$y);$cb=$bb.GetPixel($x,$y)
  $d=[Math]::Max([Math]::Abs($ca.R-$cb.R),[Math]::Max([Math]::Abs($ca.G-$cb.G),[Math]::Abs($ca.B-$cb.B)))
  if($d -le 8){$buckets[0]++}
  elseif($d -le 20){$buckets[1]++}
  elseif($d -le 40){$buckets[2]++}
  elseif($d -le 80){$buckets[3]++}
  elseif($d -le 160){$buckets[4]++}
  else{$buckets[5]++; if($large.Count -lt 20){$large+=,@($x,$y,$d,$ca.R,$ca.G,$ca.B,$cb.R,$cb.G,$cb.B)}}
 }
}
$total=$w*$h
Write-Output ("{0} vs {1}  {2}x{3} total={4}" -f $A,$B,$w,$h,$total)
Write-Output ("<=8: {0} ({1:P2})" -f $buckets[0],($buckets[0]/$total))
Write-Output ("9-20: {0} ({1:P2})" -f $buckets[1],($buckets[1]/$total))
Write-Output ("21-40: {0} ({1:P2})" -f $buckets[2],($buckets[2]/$total))
Write-Output ("41-80: {0} ({1:P2})" -f $buckets[3],($buckets[3]/$total))
Write-Output ("81-160: {0} ({1:P2})" -f $buckets[4],($buckets[4]/$total))
Write-Output (">160: {0} ({1:P2})" -f $buckets[5],($buckets[5]/$total))
Write-Output "large-diff samples (x,y,delta, A rgb, B rgb):"
foreach($l in $large){Write-Output ("  {0},{1} d={2} A={3},{4},{5} B={6},{7},{8}" -f $l[0],$l[1],$l[2],$l[3],$l[4],$l[5],$l[6],$l[7],$l[8])}
$ba.Dispose();$bb.Dispose()
