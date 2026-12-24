param([Parameter(Mandatory=$true)][string]$Mode,[Parameter(Mandatory=$true)][string]$OutputFile)
$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Drawing
if(Test-Path -LiteralPath $OutputFile){throw 'audit output collision'}
Add-Type -ReferencedAssemblies System.Drawing @'
using System;using System.Drawing;using System.Drawing.Imaging;using System.Runtime.InteropServices;using System.Security.Cryptography;
public static class RegionPixels {
 public static string Hash(string file,int x,int y,int w,int h) {
  using(var src=new Bitmap(file))using(var dst=new Bitmap(w,h,PixelFormat.Format32bppArgb)) {
   using(var g=Graphics.FromImage(dst))g.DrawImage(src,new Rectangle(0,0,w,h),new Rectangle(x,y,w,h),GraphicsUnit.Pixel);
   var bits=dst.LockBits(new Rectangle(0,0,w,h),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
   byte[] buf=new byte[Math.Abs(bits.Stride)*h];Marshal.Copy(bits.Scan0,buf,0,buf.Length);dst.UnlockBits(bits);
   using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(buf)).Replace("-", "").ToLower();
  }
 }
 public static int[] Ink(string file,int x,int y,int w,int h) {
  int minX=Int32.MaxValue,maxX=-1,minY=Int32.MaxValue,maxY=-1,n=0;
  using(var src=new Bitmap(file))for(int j=y;j<y+h;j++)for(int i=x;i<x+w;i++) {var c=src.GetPixel(i,j);if(c.R<96&&c.G<96&&c.B<96){minX=Math.Min(minX,i);maxX=Math.Max(maxX,i);minY=Math.Min(minY,j);maxY=Math.Max(maxY,j);n++;}}
  return new int[]{minX,maxX,minY,maxY,n};
 }
}
'@
$base='poc/runs/RUN-PoC15-20261220-001/PoC15/W02';$rev=Join-Path $base 'boundary-revision-001'
$plan=[IO.File]::ReadAllText((Join-Path $rev 'plan.json'))|ConvertFrom-Json
$targets=@($plan.targets);if($Mode -eq 'smoke'){$targets=@($plan.targets|Where-Object {$_.variant -eq 1})}
$unchanged=@();$ink=@();$errors=@()
foreach($c in $plan.cases){
 $old=Join-Path $base ('generate/png/slide-{0:D3}.png' -f $c.slide);$new=Join-Path $rev ('{0}/png/slide-{1:D3}.png' -f $Mode,$c.slide)
 if($targets.region_id -notcontains $c.region_id){
  $a=[RegionPixels]::Hash([IO.Path]::GetFullPath($old),[int]($c.panel_left*2),[int]($c.panel_top*2),920,460)
  $b=[RegionPixels]::Hash([IO.Path]::GetFullPath($new),[int]($c.panel_left*2),[int]($c.panel_top*2),920,460)
  $unchanged+=@{region_id=$c.region_id;old_sha256=$a;new_sha256=$b;equal=($a -eq $b)};if($a -ne $b){$errors+=('region_pixels_changed:'+$c.region_id)}
 }else{
  $p=[RegionPixels]::Ink([IO.Path]::GetFullPath($new),[int]($c.rect.left*2),[int]($c.rect.top*2),800,80)
  $delta=($p[1]+1)/2.0-($c.rect.left+$c.rect.width)
  $pass=($p[4] -gt 100 -and [Math]::Abs($delta-$(if($c.defect_intent){1}else{-1})) -lt 0.01)
  $ink+=@{region_id=$c.region_id;ink_px=$p;visible_ink_outside_outer_frame_pt=$delta;dimension_delta_pt=$c.calibration_ref.delta_pt;pass=$pass}
  if(!$pass){$errors+=('visible_boundary_not_established:'+$c.region_id)}
 }
}
$res=@{mode=$Mode;unchanged=$unchanged;changed_target_ink=$ink;errors=$errors;pass=($errors.Count -eq 0);not_formal_detector_evaluation=$true}
[IO.File]::WriteAllText([IO.Path]::GetFullPath($OutputFile),($res|ConvertTo-Json -Depth 15),(New-Object Text.UTF8Encoding($false)))
if($errors.Count){exit 5}
