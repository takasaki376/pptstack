param(
 [Parameter(Mandatory=$true)][string]$ResponseFile,
 [string]$BaselinePath,
 [string]$ExpectedBaselineSha256
)
$ErrorActionPreference='Stop'
$utf8=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=$utf8
function Write-JsonFile($file,$value){[IO.File]::WriteAllText($file,($value|ConvertTo-Json -Depth 40),$utf8)}
function Get-Sha256([string]$path){
 $sha=[System.Security.Cryptography.SHA256]::Create()
 $fs=[IO.File]::OpenRead($path)
 try{$bytes=$sha.ComputeHash($fs);return ([BitConverter]::ToString($bytes)).Replace('-','').ToLower()}finally{$fs.Dispose();$sha.Dispose()}
}
$blockers=@();$warnings=@()
$pptPids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
if($pptPids.Count -gt 0){$blockers+="powerpoint_processes_present:$($pptPids -join ',')"}
$nodeVer=$null;$nodeErr=$null
try{$nodeVer=(& node --version 2>$null)}catch{$nodeErr=$_.Exception.Message}
$psVer=$PSVersionTable.PSVersion.ToString()
$office=$null
try{$c=Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration';$office=[ordered]@{version_to_report=[string]$c.VersionToReport;platform=[string]$c.Platform;product_release_ids=[string]$c.ProductReleaseIds}}catch{$warnings+="office_registry_unavailable:$($_.Exception.Message)"}
$pptExe=$null
$candidate='C:\Program Files\Microsoft Office\root\Office16\POWERPNT.EXE'
if(Test-Path -LiteralPath $candidate){$pptExe=$candidate}else{$warnings+="powerpoint_exe_not_at_expected_path"}
$comClsid=$null
try{$comClsid=[string](Get-ItemProperty 'HKLM:\SOFTWARE\Classes\PowerPoint.Application\CLSID' -ErrorAction Stop).'(default)'}catch{
 try{$comClsid=[string](Get-Item 'HKLM:\SOFTWARE\Classes\PowerPoint.Application\CLSID').GetValue('')}catch{$warnings+="com_clsid_unavailable:$($_.Exception.Message)"}}
$fonts=@{}
try{
 $fontKey='HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts'
 $props=(Get-Item $fontKey).Property
 foreach($name in @('Yu Gothic','Meiryo','MS Gothic','Arial','Times New Roman')){
  $hit=@($props|Where-Object {$_ -like "*$name*"})
  $fonts[$name]=@($hit).Count -gt 0
 }
}catch{$warnings+="font_registry_unavailable:$($_.Exception.Message)"}
$baseline=$null
if($BaselinePath){
 if(Test-Path -LiteralPath $BaselinePath){
  $h=Get-Sha256 $BaselinePath
  $baseline=[ordered]@{path=$BaselinePath;sha256=$h;exists=$true}
  if($ExpectedBaselineSha256 -and $h -ne $ExpectedBaselineSha256.ToLower()){$blockers+="baseline_hash_mismatch:$h"}
 }else{$blockers+="baseline_missing:$BaselinePath"}
}
$execPolicy=@{}
foreach($scope in @('HKLM:\SOFTWARE\Microsoft\PowerShell\1\ShellIds\Microsoft.PowerShell','HKCU:\SOFTWARE\Microsoft\PowerShell\1\ShellIds\Microsoft.PowerShell')){
 try{$execPolicy[$scope]=(Get-ItemProperty $scope -Name ExecutionPolicy -ErrorAction Stop).ExecutionPolicy}catch{$execPolicy[$scope]=$null}
}
$missingFonts=@($fonts.GetEnumerator()|Where-Object {-not $_.Value}|ForEach-Object {$_.Key})
if($missingFonts.Count -gt 0){$warnings+="fonts_not_found:$($missingFonts -join ',')"}
$result=[ordered]@{
 schema_version='0.1';kind='preflight';created_at=(Get-Date).ToString('o');
 powershell=$psVer;node_version=$nodeVer;node_error=$nodeErr;
 office=$office;powerpoint_exe=$pptExe;com_clsid=$comClsid;
 powerpoint_pids_before=$pptPids;
 baseline=$baseline;fonts=$fonts;execution_policy=$execPolicy;
 blockers=$blockers;warnings=$warnings;
 com_started=$false;
}
Write-JsonFile $ResponseFile $result
if($blockers.Count -gt 0){exit 5}else{exit 0}
