using System;
using System.IO;
using System.Threading.Tasks;
using Windows.Data.Pdf;
using Windows.Graphics.Imaging;
using Windows.Storage;
using Windows.Storage.Streams;
using System.Runtime.InteropServices.WindowsRuntime;

public static class PdfRaster
{
    // Renders each PDF page to PNG. scale: output pixels per PDF point (72dpi=1.0).
    public static int Render(string pdfPath, string outDir, double scale)
    {
        var fileTask = StorageFile.GetFileFromPathAsync(pdfPath).AsTask();
        fileTask.Wait();
        var file = fileTask.Result;
        var docTask = PdfDocument.LoadFromFileAsync(file).AsTask();
        docTask.Wait();
        using (var doc = docTask.Result)
        {
            int n = doc.PageCount;
            for (uint i = 0; i < n; i++)
            {
                var page = doc.GetPage(i);
                double wPt = page.Size.Width, hPt = page.Size.Height;
                int outW = (int)Math.Round(wPt * scale);
                int outH = (int)Math.Round(hPt * scale);
                using (var ras = new InMemoryRandomAccessStream())
                {
                    var opts = new PdfPageRenderOptions();
                    opts.DestinationWidth = (uint)outW;
                    opts.DestinationHeight = (uint)outH;
                    var rt = page.RenderAsync(ras, opts).AsTask();
                    rt.Wait();
                    ras.Seek(0);
                    var decTask = BitmapDecoder.CreateAsync(ras).AsTask();
                    decTask.Wait();
                    var dec = decTask.Result;
                    var bmpTask = dec.GetSoftwareBitmapAsync().AsTask();
                    bmpTask.Wait();
                    var bmp = bmpTask.Result;
                    var outPath = Path.Combine(outDir, "page-" + (i + 1).ToString("D3") + ".png");
                    using (var fs = File.Create(outPath))
                    {
                        var outStream = fs.AsRandomAccessStream();
                        var encTask = BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, outStream).AsTask();
                        encTask.Wait();
                        var enc = encTask.Result;
                        enc.SetSoftwareBitmap(bmp);
                        var fl = enc.FlushAsync().AsTask();
                        fl.Wait();
                    }
                }
                page.Dispose();
            }
            return n;
        }
    }
}
