param([string]$SpecJson)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
# spec: {runId, outDir, decks:[{pptx,sha256,slides:[{id,index,W,H}]}], batches:[{label,outputs:[{tag,width,reps}],measurePeak?:bool}]}
$spec=[IO.File]::ReadAllText($SpecJson,$utf8)|ConvertFrom-Json
$root=[IO.Path]::GetFullPath($spec.outDir)
New-Item -ItemType Directory -Force -Path $root | Out-Null
$hash=({param($p) (Get-FileHash -Algorithm SHA256 $p).Hash.ToLower()})
$rel=({param($p) $pp=[IO.Path]::GetFullPath($p); $r=[IO.Path]::GetFullPath((Get-Location).Path); if($pp.StartsWith($r)){'.'+$pp.Substring($r.Length)}else{$pp}})
$allFiles=@();$allErrors=@();$batchResults=@()
if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
$officeVersion=$app.Version
try{
 foreach($batch in $spec.batches){
  $outDir=Join-Path $root $batch.label
  New-Item -ItemType Directory -Force -Path $outDir | Out-Null
  $files=@();$errors=@()
  $batchStart=[DateTime]::UtcNow
  $exportPhaseMs=0.0
  $peakFile=Join-Path $env:TEMP ('pptpeak-'+[Guid]::NewGuid().ToString('N')+'.json')
  $job=$null
  if($batch.measurePeak){
   $job=Start-Job -ScriptBlock {
    param($pf)
    $max=0
    while($true){
     $ws=(Get-Process POWERPNT -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum
     if($ws -and $ws -gt $max){$max=$ws;(@{peak_bytes=$max}|ConvertTo-Json -Compress)|Set-Content -Path $pf -Encoding UTF8}
     Start-Sleep -Milliseconds 200
     if(Test-Path ($pf+'.stop')){break}
    }
   } -ArgumentList $peakFile
  }
  foreach($deck in $spec.decks){
   $pres=$null
   try{
    $pres=$app.Presentations.Open($deck.pptx,0,0,0)
    foreach($s in $deck.slides){
     $sl=$pres.Slides.Item([int]$s.index)
     foreach($o in $batch.outputs){
      $h=[Math]::Round($o.width*$s.H/$s.W)
      for($r=1;$r -le $o.reps;$r++){
       $name="{0}__{1}__r{2}.png" -f $s.id,$o.tag,$r
       $path=Join-Path $outDir $name
       $t0=[DateTime]::UtcNow
       try{
        $sl.Export($path,'PNG',[int]$o.width,[int]$h)
        $ms=([DateTime]::UtcNow-$t0).TotalMilliseconds;$exportPhaseMs+=$ms
        $files+=[ordered]@{id=$s.id;tag=$o.tag;rep=$r;width=$o.width;height_expected=$h;path=(& $rel $path);sha256=(& $hash $path);bytes=(Get-Item $path).Length;ms=[Math]::Round($ms,1);slide_index=$s.index;source_path=$deck.pptx;source_sha256=$deck.sha256}
       }catch{
        $errors+=[ordered]@{id=$s.id;tag=$o.tag;rep=$r;error=$_.Exception.Message}
       }
      }
     }
    }
    $pres.Close()
   }finally{ if($null -ne $pres){try{$pres.Close()}catch{}} }
  }
  if($job){
   Set-Content -Path ($peakFile+'.stop') -Value 'stop' -Encoding ASCII
   Wait-Job $job -Timeout 15 | Out-Null; Remove-Job $job -Force -ErrorAction SilentlyContinue
  }
  $batchMs=[Math]::Round(([DateTime]::UtcNow-$batchStart).TotalMilliseconds,1)
  $peakBytes=$null
  if(Test-Path $peakFile){try{$peakBytes=[int64]((Get-Content $peakFile -Raw|ConvertFrom-Json).peak_bytes)}catch{};Remove-Item $peakFile -Force -ErrorAction SilentlyContinue}
  $pocName=if($spec.poc){$spec.poc}else{'PoC08'}
  $manifest=[ordered]@{run_id=$spec.runId;poc=$pocName;batch=$batch.label;office_version=$officeVersion;created_at=(Get-Date).ToString('o');batch_total_ms=$batchMs;export_phase_ms=[Math]::Round($exportPhaseMs,1);peak_workingset64_bytes=$peakBytes;peak_method='background job polling Get-Process POWERPNT WorkingSet64 sum every 200ms';files=$files;errors=$errors}
  [IO.File]::WriteAllText((Join-Path $outDir 'manifest.json'),($manifest|ConvertTo-Json -Depth 8),$utf8)
  $allFiles+=$files;$allErrors+=$errors
  $batchResults+=[ordered]@{batch=$batch.label;files=$files.Count;errors=$errors.Count;batch_total_ms=$batchMs;export_phase_ms=[Math]::Round($exportPhaseMs,1);peak_workingset64_bytes=$peakBytes}
  Write-Output ("batch {0}: files={1} errors={2} total_ms={3} export_ms={4} peak={5}" -f $batch.label,$files.Count,$errors.Count,$batchMs,[Math]::Round($exportPhaseMs,1),$peakBytes)
 }
}finally{
 if($null -ne $app){
  try{while($app.Presentations.Count -gt 0){$app.Presentations.Item($app.Presentations.Count).Close()}}catch{}
  try{$app.Quit()}catch{}
  if([Runtime.InteropServices.Marshal]::IsComObject($app)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
 }
}
$pocName2=if($spec.poc){$spec.poc}else{'PoC08'}
$index=[ordered]@{run_id=$spec.runId;poc=$pocName2;created_at=(Get-Date).ToString('o');batches=$batchResults;total_files=$allFiles.Count;total_errors=$allErrors.Count}
[IO.File]::WriteAllText((Join-Path $root 'index.json'),($index|ConvertTo-Json -Depth 6),$utf8)
Write-Output ("ALL DONE files={0} errors={1}" -f $allFiles.Count,$allErrors.Count)
