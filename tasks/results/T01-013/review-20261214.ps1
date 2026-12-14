$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root=Join-Path (Get-Location) 'poc/runs/RUN-PoC08-review-20261214/PoC08'
New-Item -ItemType Directory -Path $root -Force | Out-Null
$p=Join-Path (Get-Location) 'poc/work/PoC08/RUN-PoC08-20261213/review/プレゼンテーション1.pptx'
$z=[IO.Compression.ZipFile]::OpenRead($p)
try {
  $parts=[ordered]@{}
  foreach($name in @('ppt/presProps.xml','ppt/presentation.xml','ppt/slides/slide1.xml')) {
    $e=$z.GetEntry($name)
    if($e){$reader=[IO.StreamReader]::new($e.Open());try{$parts[$name]=$reader.ReadToEnd()}finally{$reader.Dispose()}}
  }
  $result=[ordered]@{path=$p;sha256=(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLower();parts=$parts}
  $json=$result|ConvertTo-Json -Depth 8
  [IO.File]::WriteAllText((Join-Path $root 'baseline-inspection.json'),$json,[Text.UTF8Encoding]::new($false))
  Write-Output $json
}finally{$z.Dispose()}
