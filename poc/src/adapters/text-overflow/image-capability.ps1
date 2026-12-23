param(
 [Parameter(Mandatory=$true)][string]$PolicyFile,
 [Parameter(Mandatory=$true)][string]$SpecFile,
 [Parameter(Mandatory=$true)][string]$CaseId,
 [Parameter(Mandatory=$true)][string]$PngPath,
 [Parameter(Mandatory=$true)][string]$OutputDirectory,
 [Parameter(Mandatory=$true)][string]$ResponseFile
)
$ErrorActionPreference='Stop'
$utf8=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=$utf8
function Write-JsonFile($file,$value){[IO.File]::WriteAllText($file,($value|ConvertTo-Json -Depth 40),$utf8)}
function Get-Sha256([string]$path){
 $sha=[System.Security.Cryptography.SHA256]::Create()
 $fs=[IO.File]::OpenRead($path)
 try{$bytes=$sha.ComputeHash($fs);return ([BitConverter]::ToString($bytes)).Replace('-','').ToLower()}finally{$fs.Dispose();$sha.Dispose()}
}
Add-Type -AssemblyName System.Drawing
$policy=[IO.File]::ReadAllText($PolicyFile,$utf8)|ConvertFrom-Json
$spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json
$case=$spec.cases|Where-Object {$_.case_id -eq $CaseId}|Select-Object -First 1
if(-not $case){throw "case_not_in_spec:$CaseId"}
$pcase=$policy.cases.$CaseId
if(-not $pcase){throw "case_not_in_policy:$CaseId"}
$region=$case.regions|Where-Object {$_.region_id -eq ($pcase.region_id)}|Select-Object -First 1
if(-not $region){$region=$case.regions[0]}
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$res=[ordered]@{schema_version='0.1';kind='image-capability';case_id=$CaseId;policy=$PolicyFile;policy_sha256=Get-Sha256 $PolicyFile;png=$PngPath;png_sha256=Get-Sha256 $PngPath;status='not_run';normal=$null;mutants=@();artifacts=@();notes=@()}
$src=$null;$crop=$null;$expectedBmp=$null;$mutBmp=$null
try{
 $cx=[int]$pcase.crop_px[0];$cy=[int]$pcase.crop_px[1];$cw=[int]$pcase.crop_px[2];$ch=[int]$pcase.crop_px[3]
 $src=[Drawing.Bitmap]::FromFile($PngPath)
 $cropRect=New-Object Drawing.Rectangle $cx,$cy,$cw,$ch
 # PowerPoint may export indexed PNG. Graphics.FromImage cannot mutate it.
 # Render into a separate 32bpp canvas; leave the saved slide PNG untouched.
 $crop=New-Object Drawing.Bitmap $cw,$ch,([Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $cg=[Drawing.Graphics]::FromImage($crop)
 try{$cg.Clear([Drawing.Color]::White);$cg.DrawImage($src,(New-Object Drawing.Rectangle 0,0,$cw,$ch),$cx,$cy,$cw,$ch,[Drawing.GraphicsUnit]::Pixel)}finally{$cg.Dispose()}
 $artCrop=Join-Path $OutputDirectory 'actual-crop.png';$crop.Save($artCrop,[Drawing.Imaging.ImageFormat]::Png);$res.artifacts+=$artCrop
 # expected render: same pixel size, 144dpi so 1pt=2px
 $expectedBmp=New-Object Drawing.Bitmap $cw,$ch
 $expectedBmp.SetResolution([double]$policy.render.dpi,[double]$policy.render.dpi)
 $g=[Drawing.Graphics]::FromImage($expectedBmp)
 try{
  $g.Clear([Drawing.Color]::White)
  $g.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint=[Drawing.Text.TextRenderingHint]::AntiAlias
  $fontSize=[double]$spec.font.size_pt
  $font=New-Object Drawing.Font([string]$spec.font.name,$fontSize,[Drawing.GraphicsUnit]::Point)
  $brush=New-Object Drawing.SolidBrush ([Drawing.Color]::Black)
  $fmt=New-Object Drawing.StringFormat
  $fmt.Alignment=[Drawing.StringAlignment]::Near
  $fmt.LineAlignment=[Drawing.StringAlignment]::Near
  $ox=[double]$pcase.text_origin_offset_px[0];$oy=[double]$pcase.text_origin_offset_px[1]
  $g.DrawString([string]$region.creation.text,$font,$brush,(New-Object Drawing.PointF($ox,$oy)),$fmt)
  $font.Dispose();$brush.Dispose();$fmt.Dispose()
 }finally{$g.Dispose()}
 $artExp=Join-Path $OutputDirectory 'expected-render.png';$expectedBmp.Save($artExp,[Drawing.Imaging.ImageFormat]::Png);$res.artifacts+=$artExp
 # masks
 $lumMax=[int]$policy.metric.dark_luminance_max
 $dilate=[int]$policy.metric.dilate_px
 function Get-Mask($bmp){
  $w=$bmp.Width;$h=$bmp.Height
  $rect=New-Object Drawing.Rectangle 0,0,$w,$h
  $data=$bmp.LockBits($rect,[Drawing.Imaging.ImageLockMode]::ReadOnly,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $stride=[Math]::Abs($data.Stride);$bytes=$stride*$h
  $buf=New-Object byte[] $bytes
  [Runtime.InteropServices.Marshal]::Copy($data.Scan0,$buf,0,$bytes)
  $bmp.UnlockBits($data)
  $m=New-Object 'bool[]' ($w*$h)
  for($y=0;$y -lt $h;$y++){for($x=0;$x -lt $w;$x++){
   $i=$y*$stride+$x*4;$b=$buf[$i];$g2=$buf[$i+1];$r=$buf[$i+2]
   $lum=(299*$r+587*$g2+114*$b)/1000
   if($lum -lt $lumMax){$m[$y*$w+$x]=$true}
  }}
  return ,$m
 }
 function Dilate($m,$w,$h,$r){
  $out=New-Object 'bool[]' ($w*$h)
  for($y=0;$y -lt $h;$y++){for($x=0;$x -lt $w;$x++){
   $hit=$false
   for($dy=-$r;$dy -le $r -and -not $hit;$dy++){for($dx=-$r;$dx -le $r;$dx++){
    $nx=$x+$dx;$ny=$y+$dy
    if($nx -ge 0 -and $ny -ge 0 -and $nx -lt $w -and $ny -lt $h -and $m[$ny*$w+$nx]){$hit=$true;break}
   }}
   if($hit){$out[$y*$w+$x]=$true}
  }}
  return ,$out
 }
 function Recall($expMask,$actMaskDil,$w,$h){
  $e=0;$hit=0
  for($i=0;$i -lt $w*$h;$i++){if($expMask[$i]){$e++;if($actMaskDil[$i]){$hit++}}}
  if($e -eq 0){return @{recall=$null;expected_ink=0}}
  return @{recall=[Math]::Round($hit/$e,4);expected_ink=$e}
 }
 $w=$crop.Width;$h=$crop.Height
 $expMask=Get-Mask $expectedBmp
 $actMask=Get-Mask $crop
 $actInk=0;foreach($v in $actMask){if($v){$actInk++}}
 $actDil=Dilate $actMask $w $h $dilate
 $rec=Recall $expMask $actDil $w $h
 $minRecall=[double]$policy.metric.normal_pass_min_recall
 $minInk=[int]$policy.metric.normal_pass_min_actual_ink_px
 $normalPass=($rec.recall -ne $null -and $rec.recall -ge $minRecall -and $actInk -ge $minInk)
 $res.normal=[ordered]@{recall=$rec.recall;expected_ink=$rec.expected_ink;actual_ink_px=$actInk;pass=$normalPass}
 # mutants
 foreach($mut in $pcase.mutations){
  $m=$crop.Clone()
  try{
   $mg=[Drawing.Graphics]::FromImage($m)
   try{
    $white=New-Object Drawing.SolidBrush ([Drawing.Color]::White)
    $mx=([int]$mut.rect_px[0])-$cx;$my=([int]$mut.rect_px[1])-$cy
    $mw=[int]$mut.rect_px[2];$mh=[int]$mut.rect_px[3]
    $mr=New-Object Drawing.Rectangle -ArgumentList @($mx,$my,$mw,$mh)
    $mg.FillRectangle($white,$mr)
    $white.Dispose()
   }finally{$mg.Dispose()}
   $artM=Join-Path $OutputDirectory ('mutant-'+$mut.id+'.png');$m.Save($artM,[Drawing.Imaging.ImageFormat]::Png);$res.artifacts+=$artM
   $mMask=Get-Mask $m;$mDil=Dilate $mMask $w $h $dilate
   $mrec=Recall $expMask $mDil $w $h
   $rejMax=[double]$policy.metric.mutant_reject_max_recall
   $rejected=($mrec.recall -ne $null -and $mrec.recall -lt $rejMax)
   $res.mutants+=,[ordered]@{id=$mut.id;expect=$mut.expect;recall=$mrec.recall;actual_ink_px=($mMask|Where-Object {$_}).Count;rejected=$rejected}
  }finally{$m.Dispose()}
 }
 $allRejected=@($res.mutants|Where-Object {-not $_.rejected}).Count -eq 0
 if($normalPass -and $allRejected){$res.status='ok'}else{$res.status='unsupported_at_smoke'}
 $res.notes+='capability probe only; main thresholds fixed in W02/W03 review'
}catch{
 $res.status='error';$res.error=$_.Exception.Message;$res.hresult=$_.Exception.HResult
}finally{
 if($src){$src.Dispose()};if($crop){$crop.Dispose()};if($expectedBmp){$expectedBmp.Dispose()};if($mutBmp){$mutBmp.Dispose()}
 Write-JsonFile $ResponseFile $res
}
if($res.status -eq 'error'){exit 5}else{exit 0}
