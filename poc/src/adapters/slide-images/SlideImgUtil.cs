using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Text;

public static class SlideImgUtil {
    // Detect slide rectangle inside a full-screen capture and save the crop.
    // mode "show": letterbox is pure black -> bbox of pixels with max channel > blackThreshold
    // mode "edit": slide is the large bright rectangle -> column/row profiles of bright pixels
    // Returns JSON {rect:[x,y,w,h], method, confidence}
    public static string DetectCrop(string srcPath, string dstPath, string mode, double slideAspect) {
        using (Bitmap bmp = new Bitmap(srcPath)) {
            int W = bmp.Width, H = bmp.Height;
            BitmapData bd = bmp.LockBits(new Rectangle(0,0,W,H), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
            int stride = bd.Stride;
            byte[] buf = new byte[stride * H];
            Marshal.Copy(bd.Scan0, buf, 0, buf.Length);
            bmp.UnlockBits(bd);
            Func<int,int,int> px = (x,y) => {
                int i = y*stride + x*3;
                return buf[i+2]*65536 + buf[i+1]*256 + buf[i]; // R<<16|G<<8|B
            };
            int x0=-1,y0=-1,x1=-1,y1=-1; string method="";
            if (mode == "show") {
                // scan step 2 for speed; letterbox pure black
                for (int y=0;y<H && y0<0;y+=2){ for(int x=0;x<W;x+=2){ int p=px(x,y); int r=(p>>16)&255,g=(p>>8)&255,b=p&255; if(r>30||g>30||b>30){y0=y;break;} } }
                for (int y=H-1;y>=0 && y1<0;y-=2){ for(int x=0;x<W;x+=2){ int p=px(x,y); int r=(p>>16)&255,g=(p>>8)&255,b=p&255; if(r>30||g>30||b>30){y1=y;break;} } }
                for (int x=0;x<W && x0<0;x+=2){ for(int y=y0;y<=y1;y+=4){ int p=px(x,y); int r=(p>>16)&255,g=(p>>8)&255,b=p&255; if(r>30||g>30||b>30){x0=x;break;} } }
                for (int x=W-1;x>=0 && x1<0;x-=2){ for(int y=y0;y<=y1;y+=4){ int p=px(x,y); int r=(p>>16)&255,g=(p>>8)&255,b=p&255; if(r>30||g>30||b>30){x1=x;break;} } }
                method="non_black_bbox";
            } else {
                // edit view: bright = min channel > 140 (slide bg >=150 for all fixtures; UI grays are <=130)
                int[] col=new int[W], row=new int[H];
                for (int y=0;y<H;y++) for (int x=0;x<W;x++){ int p=px(x,y); int r=(p>>16)&255,g=(p>>8)&255,b=p&255; int m=Math.Min(r,Math.Min(g,b)); if(m>140){col[x]++;row[y]++;} }
                // find column with max count, then expand contiguous range above 45% of max
                int maxc=0; for(int x=0;x<W;x++) if(col[x]>maxc) maxc=col[x];
                int Hs=H-60;
                // widest contiguous run above threshold = slide (thin bright chrome like scrollbars lose)
                int thrC=Math.Max(100,(int)(maxc*0.3));
                int bx0=-1,bs=-1,rs=0;
                for(int x=0;x<=W;x++){ bool on=x<W&&col[x]>=thrC; if(on){if(rs==0)bx0=x;rs++;} else {if(rs>bs){bs=rs;x0=bx0;x1=x-1;} rs=0;} }
                // y-extent: within slide x-band, rows with enough bright pixels; longest run with gap bridging
                int bandW=(x1>=0?x1-x0+1:0); int thrY=Math.Max(60,(int)(bandW*0.15));
                bool[] ok=new bool[Hs];
                for(int y=0;y<Hs;y++){ int cnt=0; if(x0>=0){for(int x=x0;x<=x1;x+=2){int p=px(x,y);int r=(p>>16)&255,g=(p>>8)&255,b=p&255;int m=Math.Min(r,Math.Min(g,b));if(m>140)cnt++;}} ok[y]=cnt>=thrY; }
                // opening: drop isolated single-row hits (1px window separator lines)
                bool[] ok2=new bool[Hs];
                for(int y=0;y<Hs;y++){ if(!ok[y])continue; int nb=0; for(int d=-3;d<=3;d++){int yy=y+d; if(d!=0&&yy>=0&&yy<Hs&&ok[yy])nb++;} ok2[y]=nb>0; }
                ok=ok2;
                // aspect-constrained window: slide height = bandW/aspect; pick y-window maximizing bright-row coverage
                int hExp=(int)Math.Round(bandW/slideAspect);
                if(hExp<50)hExp=50; if(hExp>Hs)hExp=Hs;
                int bestScore=-1; y0=0;y1=hExp-1;
                int[] pre=new int[Hs+1]; for(int y=0;y<Hs;y++)pre[y+1]=pre[y]+(ok[y]?1:0);
                for(int s=0;s+hExp<=Hs;s+=2){ int sc=pre[s+hExp]-pre[s]; if(sc>bestScore){bestScore=sc;y0=s;y1=s+hExp-1;} }
                method="bright_profile_band+aspect_window";
            }
            if (x0<0||y0<0||x1<0||y1<0) return "{\"error\":\"detect_failed\"}";
            // snap to even bounds, clamp
            x0=Math.Max(0,x0&~1); y0=Math.Max(0,y0&~1); x1=Math.Min(W-1,x1|1); y1=Math.Min(H-1,y1|1);
            int w=x1-x0+1, h=y1-y0+1;
            double aspect=(double)w/h;
            double dev=Math.Abs(aspect-slideAspect)/slideAspect;
            string conf = dev<0.08?"ok":(dev<0.2?"warn":"bad");
            if (!String.IsNullOrEmpty(dstPath) && dstPath!="-") {
                using (Bitmap crop=new Bitmap(w,h)) {
                    using (Graphics g=Graphics.FromImage(crop)) {
                        g.DrawImage(bmp,new Rectangle(0,0,w,h),new Rectangle(x0,y0,w,h),GraphicsUnit.Pixel);
                    }
                    crop.Save(dstPath,ImageFormat.Png);
                }
            }
            StringBuilder sb=new StringBuilder();
            sb.Append("{\"rect\":[").Append(x0).Append(',').Append(y0).Append(',').Append(w).Append(',').Append(h)
              .Append("],\"method\":\"").Append(method).Append("\",\"aspect\":").Append(aspect.ToString("F4"))
              .Append(",\"expected_aspect\":").Append(slideAspect.ToString("F4"))
              .Append(",\"confidence\":\"").Append(conf).Append("\"}");
            return sb.ToString();
        }
    }
}
