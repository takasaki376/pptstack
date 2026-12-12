param([string]$JobsFile)
$ErrorActionPreference='Stop';$jobs=Get-Content -LiteralPath $JobsFile -Raw -Encoding UTF8|ConvertFrom-Json
foreach($job in $jobs){& (Join-Path ([IO.Directory]::GetCurrentDirectory()) 'poc/src/adapters/charts-data/package.ps1') -InputFile $job.input -OutputFile $job.output}
