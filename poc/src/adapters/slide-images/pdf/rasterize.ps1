param([Parameter(Mandatory=$true)][string]$PdfPath,[Parameter(Mandatory=$true)][string]$OutDir,[double]$Scale=1.0,[string]$Pages='')
$ErrorActionPreference='Stop'
# WinRT PDF rasterizer via Windows.Data.Pdf (no external deps).
# Scale = output pixels per PDF point (72dpi => 1.0).
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
Add-Type -AssemblyName System.Runtime.WindowsRuntime -ErrorAction SilentlyContinue

# AsTask bridges
$ext=[System.WindowsRuntimeSystemExtensions]
$script:asTaskGen=($ext.GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
$script:asTaskAct=($ext.GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and -not $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'})[0]
function Await-Op($op,[type]$t){
 if($null -eq $t){ $m=$script:asTaskAct } else { $m=$script:asTaskGen.MakeGenericMethod($t) }
 $task=$m.Invoke($null,@($op)); [void]$task.Wait(-1); return $task.Result
}

$tFolder=[Windows.Storage.StorageFolder,Windows.Storage,ContentType=WindowsRuntime]
$tFile=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$tPdfDoc=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]
$tRenderOpts=[Windows.Data.Pdf.PdfPageRenderOptions,Windows.Data.Pdf,ContentType=WindowsRuntime]
$tMemStream=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$tDecoder=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$tEncoder=[Windows.Graphics.Imaging.BitmapEncoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$tAccess=[Windows.Storage.FileAccessMode,Windows.Storage,ContentType=WindowsRuntime]
$tCollision=[Windows.Storage.CreationCollisionOption,Windows.Storage,ContentType=WindowsRuntime]
$tRAS=[Windows.Storage.Streams.IRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]

$folder=Await-Op ($tFolder::GetFolderFromPathAsync($OutDir)) $tFolder
$file=Await-Op ($tFile::GetFileFromPathAsync([IO.Path]::GetFullPath($PdfPath))) $tFile
$doc=Await-Op ($tPdfDoc::LoadFromFileAsync($file)) $tPdfDoc

$n=$doc.PageCount
$pageList=@()
if($Pages){$pageList=$Pages -split ','|ForEach-Object{[int]$_}}else{$pageList=1..$n}
Write-Output "pages=$n render=$($pageList -join ',')"

$pngId=$tEncoder::PngEncoderId
$results=@()
foreach($i in $pageList){
 if($i -lt 1 -or $i -gt $n){continue}
 $page=$doc.GetPage([uint32]($i-1))
 $wPt=[double]$page.Size.Width; $hPt=[double]$page.Size.Height
 $outW=[int][Math]::Round($wPt*$Scale); $outH=[int][Math]::Round($hPt*$Scale)
 $ras=New-Object $tMemStream
 $opts=New-Object $tRenderOpts
 $opts.DestinationWidth=[uint32]$outW; $opts.DestinationHeight=[uint32]$outH
 Await-Op ($page.RenderToStreamAsync($ras,$opts)) $null | Out-Null
 $ras.Seek(0)
 $dec=Await-Op ($tDecoder::CreateAsync($ras)) $tDecoder
 $bmp=Await-Op ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime])
 $name='page-{0:D3}.png' -f $i
 $sf=Await-Op ($folder.CreateFileAsync($name,$tCollision::ReplaceExisting)) $tFile
 $outs=Await-Op ($sf.OpenAsync($tAccess::ReadWrite)) $tRAS
 $enc=Await-Op ($tEncoder::CreateAsync($pngId,$outs)) $tEncoder
 $enc.SetSoftwareBitmap($bmp)
 Await-Op ($enc.FlushAsync()) $null | Out-Null
 try{$outs.Dispose()}catch{}; try{$page.Dispose()}catch{}
 $results+=[ordered]@{page=$i;width=$outW;height=$outH;pt=@{w=$wPt;h=$hPt}}
}
try{$doc.Dispose()}catch{}
[pscustomobject]@{pdf=$PdfPath;pages_rendered=$results.Count;results=$results} | ConvertTo-Json -Depth 5
