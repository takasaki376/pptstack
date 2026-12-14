param([string]$Dir)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot 'SlideImgUtil.cs') -ReferencedAssemblies System.Drawing
$sel=Get-Content -Raw -Encoding UTF8 'poc/expected/PoC08/selection.json'|ConvertFrom-Json
$map=@{};foreach($c in $sel.cases){$map[$c.id]=$c.aspect}
$log=Get-Content -Raw -Encoding UTF8 (Join-Path $Dir 'capture-log.json')|ConvertFrom-Json
foreach($e in $log){
 if($e.phase -ne 'normal'){continue}
 $full=Join-Path $Dir ($e.id+'-normal-full.png')
 $crop=Join-Path $Dir ($e.id+'-normal-slide.png')
 $res=[SlideImgUtil]::DetectCrop($full,$crop,'edit',[double]$map[$e.id])
 $e.detect=($res|ConvertFrom-Json)
 $e.crop=$crop
}
($log|ConvertTo-Json -Depth 6)|Set-Content -Path (Join-Path $Dir 'capture-log.json') -Encoding UTF8
$log|Where-Object{$_.phase -eq 'normal'}|ForEach-Object{"$($_.id) $($_.detect.confidence) $($_.detect.rect -join ',') asp=$($_.detect.aspect)"}
