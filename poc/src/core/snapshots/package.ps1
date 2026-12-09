param([string]$RequestFile)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$utf8=New-Object Text.UTF8Encoding($false)
$jobs=Get-Content -LiteralPath $RequestFile -Raw -Encoding UTF8|ConvertFrom-Json
foreach($job in $jobs){
 if($job.action -eq 'write'){
  if(Test-Path -LiteralPath $job.output){throw 'Refusing existing package output'}
  Copy-Item -LiteralPath $job.input -Destination $job.output
  $zip=[IO.Compression.ZipFile]::Open($job.output,[IO.Compression.ZipArchiveMode]::Update)
  try{foreach($p in $job.parts.PSObject.Properties){$entry=$zip.GetEntry($p.Name);if($entry){$entry.Delete()};$entry=$zip.CreateEntry($p.Name);$w=New-Object IO.StreamWriter($entry.Open(),$utf8);try{$w.Write([string]$p.Value)}finally{$w.Dispose()}}}finally{$zip.Dispose()}
 }elseif($job.action -eq 'repack'){
  if(Test-Path -LiteralPath $job.output){throw 'Refusing existing package output'}
  $source=[IO.Compression.ZipFile]::OpenRead($job.input);$target=[IO.Compression.ZipFile]::Open($job.output,[IO.Compression.ZipArchiveMode]::Create)
  try{foreach($e in @($source.Entries|Sort-Object FullName -Descending)){$to=$target.CreateEntry($e.FullName);$to.LastWriteTime=[DateTimeOffset]::new(2020,1,1,0,0,0,[TimeSpan]::Zero);$a=$e.Open();$b=$to.Open();try{$a.CopyTo($b)}finally{$a.Dispose();$b.Dispose()}}}finally{$source.Dispose();$target.Dispose()}
 }elseif($job.action -eq 'read'){
  $zip=[IO.Compression.ZipFile]::OpenRead($job.input);$parts=[ordered]@{};$binary=[ordered]@{}
  try{foreach($e in $zip.Entries){if($e.FullName -match '\.(xml|rels)$'){$r=[IO.StreamReader]::new($e.Open());try{$parts[$e.FullName]=$r.ReadToEnd()}finally{$r.Dispose()}}elseif($e.FullName -match '^ppt/(media|embeddings)/'){$r=$e.Open();$sha=[Security.Cryptography.SHA256]::Create();try{$binary[$e.FullName]=[BitConverter]::ToString($sha.ComputeHash($r)).Replace('-','').ToLowerInvariant()}finally{$r.Dispose();$sha.Dispose()}}}
   [IO.File]::WriteAllText($job.output,(@{parts=$parts;binary=$binary}|ConvertTo-Json -Depth 10),$utf8)
  }finally{$zip.Dispose()}
 }else{throw 'Unknown package action'}
 Write-Output ($job.action+' '+$job.output)
}
