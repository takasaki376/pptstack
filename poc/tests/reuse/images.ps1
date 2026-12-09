param([string]$OutputDirectory)
$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Drawing
Add-Type -Path ([IO.Path]::GetFullPath('poc/src/adapters/reuse/ImageMetrics.cs')) -ReferencedAssemblies System.Drawing
$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory);[void][IO.Directory]::CreateDirectory($OutputDirectory)
$base=Join-Path $OutputDirectory 'base.png';$same=Join-Path $OutputDirectory 'same.png';$changed=Join-Path $OutputDirectory 'header-missing.png'
foreach($p in @($base,$same,$changed)){if(Test-Path -LiteralPath $p){throw 'Preserve image test'}}
$bmp=New-Object Drawing.Bitmap(64,64);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::White);$g.FillRectangle([Drawing.Brushes]::Black,0,0,64,8);$bmp.Save($base);$bmp.Save($same);$g.Clear([Drawing.Color]::White);$bmp.Save($changed);$g.Dispose();$bmp.Dispose()
$a=[TemplateImages]::Compare($base,$same,(Join-Path $OutputDirectory 'same-overlay.png'),64,64)
$b=[TemplateImages]::Compare($base,$changed,(Join-Path $OutputDirectory 'missing-overlay.png'),64,64)
if($a.ChangedRate -ne 0 -or $a.SSIM -ne 1){throw 'Identical-image metric failed'}
if($b.ChangedRate -ne 0.125 -or $b.SSIM -ge 0.99){throw 'Unmasked missing-header metric failed'}
if($a.ComparedPixels -ne 4096){throw 'Unexpected masking'}
[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),(@{tests=3;passed=3;identical=$a;missing_header=$b;mask='none'}|ConvertTo-Json -Depth 8),(New-Object Text.UTF8Encoding($false)))
