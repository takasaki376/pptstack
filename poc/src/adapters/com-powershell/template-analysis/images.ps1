param([string]$PlanFile,[string]$ResponseFile)
$ErrorActionPreference='Stop';$utf8=New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot 'ImageMetrics.cs') -ReferencedAssemblies System.Drawing
$plan=[IO.File]::ReadAllText($PlanFile,$utf8)|ConvertFrom-Json;$results=@()
foreach($p in $plan){$metric=[TemplateImages]::Compare($p.baseline,$p.candidate,$p.overlay,[int]$p.width,[int]$p.height);$results+=,[ordered]@{id=$p.id;metric=$metric;pass=($metric.ChangedRate -le 0.01 -and $metric.SSIM -ge 0.99);mask='pre-fixed spec title/body/diagram regions; fixed header/footer/logo/background remain compared';normalization='same 1920-wide canvas; raw manual baseline dimension recorded; bicubic if needed';ssim_definition='mean luminance SSIM over non-masked 8x8 windows, population variance, C1=6.5025,C2=58.5225'}}
[IO.File]::WriteAllText($ResponseFile,($results|ConvertTo-Json -Depth 15),$utf8)
