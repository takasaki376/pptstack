param([switch]$ProcessesOnly,[string]$ParseDirectory)
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=New-Object Text.UTF8Encoding($false)
$ids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
if($ProcessesOnly){ConvertTo-Json -InputObject $ids -Compress;exit 0}
$errors=@()
if($ParseDirectory){
 foreach($f in Get-ChildItem -LiteralPath $ParseDirectory -Filter '*.ps1'){
  $tokens=$null;$parseErrors=$null
  [void][Management.Automation.Language.Parser]::ParseFile($f.FullName,[ref]$tokens,[ref]$parseErrors)
  foreach($e in $parseErrors){$errors+=@{file=$f.Name;message=$e.Message}}
 }
}
$office=Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration'
$result=@{powershell=$PSVersionTable.PSVersion.ToString();powerpoint_pids=$ids;office_version=$office.VersionToReport;platform=$office.Platform;parse_errors=$errors}
$result | ConvertTo-Json -Depth 10 -Compress
if($ids.Count -gt 0 -or $errors.Count -gt 0){exit 5}else{exit 0}
