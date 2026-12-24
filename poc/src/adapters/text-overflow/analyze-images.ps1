param([Parameter(Mandatory=$true)][string]$PlanFile,[Parameter(Mandatory=$true)][string]$OutputDirectory,[switch]$Probe)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);Add-Type -AssemblyName System.Drawing
if(Test-Path -LiteralPath $OutputDirectory){throw 'output collision'};New-Item -ItemType Directory -Path $OutputDirectory|Out-Null
[IO.File]::Copy($PSCommandPath,(Join-Path $OutputDirectory 'executed-analyzer.ps1'))
Add-Type -ReferencedAssemblies System.Drawing @'
using System;using System.Collections.Generic;using System.Drawing;using System.Drawing.Imaging;using System.Runtime.InteropServices;
public class ImageStats {public int width,height,actualInk,referenceInk,matchedInk,outsideFrame,outsideSlide,changedPixels;public double inkRecall;public bool clipped;}
public static class TextImageCompare {
 static byte[] Pixels(Bitmap src) {using(var d=new Bitmap(src.Width,src.Height,PixelFormat.Format32bppArgb)){using(var g=Graphics.FromImage(d)){g.Clear(Color.White);g.DrawImage(src,new Rectangle(0,0,d.Width,d.Height),new Rectangle(0,0,src.Width,src.Height),GraphicsUnit.Pixel);}var b=d.LockBits(new Rectangle(0,0,d.Width,d.Height),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);byte[] a=new byte[Math.Abs(b.Stride)*d.Height];Marshal.Copy(b.Scan0,a,0,a.Length);d.UnlockBits(b);return a;}}
 static bool Dark(byte[] a,int i){return a[i]<96&&a[i+1]<96&&a[i+2]<96;}
 public static ImageStats Compare(string actual,string reference,double left,double top,double fw,double fh,double rotation,double sx,double sy,bool cell) {
  using(var a=new Bitmap(actual))using(var b=new Bitmap(reference)){if(a.Width!=1920||a.Height!=1080||a.Width!=b.Width||a.Height!=b.Height)throw new Exception("image_dimensions");var pa=Pixels(a);var pb=Pixels(b);var r=new ImageStats();r.width=a.Width;r.height=a.Height;double angle=rotation*Math.PI/180,co=Math.Cos(angle),si=Math.Sin(angle),cx=left+fw/2,cy=top+fh/2;
   for(int y=0;y<a.Height;y++)for(int x=0;x<a.Width;x++){double px=(x+.5)/2,py=(y+.5)/2;if(cell&&(px<left||px>left+fw||py<top||py>top+fh))continue;int i=(y*a.Width+x)*4;bool da=Dark(pa,i),db=Dark(pb,i);if(db){r.referenceInk++;if(da)r.matchedInk++;}if(!da)continue;r.actualInk++;double dx=px-cx,dy=py-cy,u=dx*co+dy*si,v=-dx*si+dy*co;if(Math.Abs(u)>fw/2||Math.Abs(v)>fh/2)r.outsideFrame++;if(px<sx||py<sy||px>sx+960||py>sy+540)r.outsideSlide++;if(x==0||y==0||x==a.Width-1||y==a.Height-1)r.clipped=true;}
   r.inkRecall=r.referenceInk==0?Double.NaN:(double)r.matchedInk/r.referenceInk;return r;
  }
 }
 public static int Mutate(string from,string to,bool blank){using(var src=new Bitmap(from))using(var dst=new Bitmap(src.Width,src.Height,PixelFormat.Format32bppArgb)){using(var g=Graphics.FromImage(dst)){g.Clear(Color.White);g.DrawImage(src,new Rectangle(0,0,dst.Width,dst.Height),new Rectangle(0,0,src.Width,src.Height),GraphicsUnit.Pixel);}int changed=0;
  if(blank){using(var g=Graphics.FromImage(dst))g.Clear(Color.White);changed=src.Width*src.Height;}
  else {var bytes=Pixels(dst);int seed=-1;for(int x=dst.Width-1;x>=0&&seed<0;x--)for(int y=0;y<dst.Height;y++)if(Dark(bytes,(y*dst.Width+x)*4)){seed=y*dst.Width+x;break;}if(seed<0)throw new Exception("no_ink_for_mutation");var seen=new HashSet<int>();var todo=new Queue<int>();todo.Enqueue(seed);seen.Add(seed);while(todo.Count>0){int p=todo.Dequeue(),x=p%dst.Width,y=p/dst.Width;dst.SetPixel(x,y,Color.White);changed++;for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){int nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=dst.Width||ny>=dst.Height)continue;int n=ny*dst.Width+nx;if(!seen.Contains(n)&&Dark(bytes,n*4)){seen.Add(n);todo.Enqueue(n);}}}}
  dst.Save(to,ImageFormat.Png);return changed;
 }}
}
'@
$plan=[IO.File]::ReadAllText($PlanFile,$utf8)|ConvertFrom-Json
function Evaluate($c,$actual){
 $s=[TextImageCompare]::Compare([string]$actual,[string]$c.reference_png,[double]$c.frame.left,[double]$c.frame.top,[double]$c.frame.width,[double]$c.frame.height,[double]$c.frame.rotation,[double]$c.shift_x,[double]$c.shift_y,[bool]$c.cell)
 $classes=@();if($s.referenceInk -gt 0 -and $s.inkRecall -lt 0.995){$classes+='missing_text'};if($s.outsideFrame -gt 2){$classes+='frame_overflow'};if($s.outsideSlide -gt 2){$classes+='slide_outside'}
 return @{region_id=$c.region_id;actual_png=$actual;reference_png=$c.reference_png;observations=$s;prediction=@{classes=$classes;has_defect=$(if($s.referenceInk -eq 0 -or $s.clipped){$null}else{$classes.Count -gt 0})};status=$(if($s.referenceInk -eq 0 -or $s.clipped){'unknown'}else{'measured'})}
}
$rows=@();foreach($c in $plan.rows){$rows+=,(Evaluate $c $c.actual_png)}
$mutants=@();if($Probe){$c=$plan.rows|Where-Object {$_.region_id -eq 'R016'}|Select-Object -First 1;if(!$c){throw 'normal R016 probe missing'};foreach($type in @('blank','last_glyph')){$p=Join-Path ([IO.Path]::GetFullPath($OutputDirectory)) ($type+'.png');$changed=[TextImageCompare]::Mutate($c.actual_png,$p,($type -eq 'blank'));$e=Evaluate $c $p;$mutants+=@{type=$type;changed_dark_or_canvas_pixels=$changed;evaluation=$e}}}
$result=@{rows=$rows;mutants=$mutants;policy=@{dark_channel_max_exclusive=96;min_ink_recall=0.995;outside_pixel_threshold_exclusive=2;pixels_per_pt=2};ground_truth_read=$false}
[IO.File]::WriteAllText((Join-Path $OutputDirectory 'measurements.json'),($result|ConvertTo-Json -Depth 30),$utf8)
