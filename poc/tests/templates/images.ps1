param([string]$OutputDirectory)
$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot '../../src/adapters/com-powershell/template-analysis/ImageMetrics.cs') -ReferencedAssemblies System.Drawing
$white=New-Object Drawing.Bitmap(64,64);$g=[Drawing.Graphics]::FromImage($white);$g.Clear([Drawing.Color]::White);$g.Dispose();$a=Join-Path $OutputDirectory 'white.png';$white.Save($a);$white.Dispose()
$same=[TemplateImages]::Compare($a,$a,(Join-Path $OutputDirectory 'same-overlay.png'),64,64);if($same.ChangedRate -ne 0 -or [Math]::Abs($same.SSIM-1) -gt 0.000001){throw 'identical image check failed'}
$bad=[Drawing.Bitmap]::FromFile($a);$g=[Drawing.Graphics]::FromImage($bad);$g.FillRectangle([Drawing.Brushes]::Black,0,0,64,5);$g.Dispose();$b=Join-Path $OutputDirectory 'bad.png';$bad.Save($b);$bad.Dispose();$difference=[TemplateImages]::Compare($a,$b,(Join-Path $OutputDirectory 'bad-overlay.png'),64,64);if($difference.ChangedRate -le .01 -or $difference.SSIM -ge .99){throw 'missing header not detected'}
$masked=[Drawing.Bitmap]::FromFile($a);$g=[Drawing.Graphics]::FromImage($masked);$g.FillRectangle([Drawing.Brushes]::Black,10,8,40,8);$g.Dispose();$m=Join-Path $OutputDirectory 'masked.png';$masked.Save($m);$masked.Dispose();$mask=[TemplateImages]::Compare($a,$m,(Join-Path $OutputDirectory 'mask-overlay.png'),64,64);if($mask.ChangedRate -ne 0){throw 'pre-fixed content mask failed'}
@{tests=3;passed=3;identical=$same;missing_header=$difference;content_mask=$mask}|ConvertTo-Json -Depth 8
