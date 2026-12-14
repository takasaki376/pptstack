param([string]$PlanFile,[string]$ResponseFile)
$ErrorActionPreference='Stop';$utf8=New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot '..\reuse\ImageMetrics.cs') -ReferencedAssemblies System.Drawing
$plan=[IO.File]::ReadAllText($PlanFile,$utf8)|ConvertFrom-Json;$results=@()
foreach($p in $plan){
 $metric=[TemplateImages]::Compare($p.baseline,$p.candidate,$p.overlay,[int]$p.width,[int]$p.height)
 $results+=,[ordered]@{id=$p.id;baseline=$p.baseline;candidate=$p.candidate;width=$p.width;height=$p.height;metric=$metric;pass=($metric.ChangedRate -le 0.01 -and $metric.SSIM -ge 0.99);mask='none; entire slide compared';normalization='both normalized to compare canvas; bicubic'}
}
[IO.File]::WriteAllText($ResponseFile,($results|ConvertTo-Json -Depth 15),$utf8)
Write-Output ("compared={0}" -f $results.Count)
