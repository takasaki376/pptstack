using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
public class TemplateImageResult {
 public int Width,Height,BaselineWidth,BaselineHeight,ComparedPixels,ChangedPixels; public double ChangedRate,SSIM;
}
public static class TemplateImages {
 static Bitmap Normalize(string path,int w,int h){using(var src=Image.FromFile(path)){var dst=new Bitmap(w,h,PixelFormat.Format32bppArgb);using(var g=Graphics.FromImage(dst)){g.Clear(Color.White);g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.DrawImage(src,0,0,w,h);}return dst;}}
 static byte[] Bytes(Bitmap bmp){var data=bmp.LockBits(new Rectangle(0,0,bmp.Width,bmp.Height),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);var v=new byte[bmp.Width*bmp.Height*4];Marshal.Copy(data.Scan0,v,0,v.Length);bmp.UnlockBits(data);return v;}
 static bool Mask(int x,int y,int w,int h){double u=(double)x/w,v=(double)y/h;return (u>=.06&&u<=.94&&v>=.10&&v<=.29)||(u>=.06&&u<=.94&&v>=.31&&v<=.55)||(u>=.09&&u<=.91&&v>=.64&&v<=.80);}
 public static TemplateImageResult Compare(string baseline,string candidate,string overlay,int w,int h){
  int rawW,rawH;using(var raw=Image.FromFile(baseline)){rawW=raw.Width;rawH=raw.Height;}
  using(var a=Normalize(baseline,w,h))using(var b=Normalize(candidate,w,h)){
   var av=Bytes(a);var bv=Bytes(b);int compared=0,changed=0;double ssim=0;int windows=0;
   using(var g=Graphics.FromImage(b)){
    for(int by=0;by<h;by+=8)for(int bx=0;bx<w;bx+=8){double sx=0,sy=0,sxx=0,syy=0,sxy=0;int n=0;
     for(int y=by;y<Math.Min(by+8,h);y++)for(int x=bx;x<Math.Min(bx+8,w);x++){
      if(Mask(x,y,w,h))continue;int i=(y*w+x)*4;compared++;n++;
      if(Math.Abs((int)av[i]-bv[i])>8||Math.Abs((int)av[i+1]-bv[i+1])>8||Math.Abs((int)av[i+2]-bv[i+2])>8){changed++;g.FillRectangle(Brushes.Red,x,y,1,1);}
      double ax=.114*av[i]+.587*av[i+1]+.299*av[i+2],bb=.114*bv[i]+.587*bv[i+1]+.299*bv[i+2];sx+=ax;sy+=bb;sxx+=ax*ax;syy+=bb*bb;sxy+=ax*bb;
     }
     if(n>1){double mx=sx/n,my=sy/n,vx=Math.Max(0,sxx/n-mx*mx),vy=Math.Max(0,syy/n-my*my),cov=sxy/n-mx*my;
      ssim+=((2*mx*my+6.5025)*(2*cov+58.5225))/((mx*mx+my*my+6.5025)*(vx+vy+58.5225));windows++;}
    }
   }
   b.Save(overlay,ImageFormat.Png);
   return new TemplateImageResult{Width=w,Height=h,BaselineWidth=rawW,BaselineHeight=rawH,ComparedPixels=compared,ChangedPixels=changed,ChangedRate=(double)changed/compared,SSIM=ssim/windows};
  }
 }
}
