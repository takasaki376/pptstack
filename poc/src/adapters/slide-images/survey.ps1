param([string]$ListFile)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot '..\reuse\snapshot.ps1')
$files=[IO.File]::ReadAllText([IO.Path]::GetFullPath($ListFile),$utf8) -split "`r?`n" | Where-Object {$_ -and -not $_.StartsWith('#')}
$app=$null
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $rows=@()
 foreach($f in $files){
  $path=[IO.Path]::GetFullPath($f)
  if(!(Test-Path -LiteralPath $path)){throw "Missing $path"}
  $d=$null
  try{
   $d=$app.Presentations.Open($path,-1,0,0)
   $snap=ReuseSnapshot $d
   foreach($s in $snap.slides){
    $rows+=[ordered]@{file=($path -replace [regex]::Escape((Get-Location).Path+'\'),'' -replace '\\','/');slide_index=$s.index;name=$s.name;layout=$s.layout;width=$snap.width;height=$snap.height;objects=$s.objects.Count;charts=@($s.objects|Where-Object{$_.chart}).Count;tables=@($s.objects|Where-Object{$_.table}).Count;media=@($s.objects|Where-Object{$_.media}).Count;pictures=@($s.objects|Where-Object{$_.type -eq 13}).Count;connectors=@($s.objects|Where-Object{$_.connector}).Count;groups=@($s.objects|Where-Object{$_.type -eq 6}).Count;smartart=@($s.objects|Where-Object{$_.smartart}).Count;effects=$s.effects.Count;notes_len=$s.notes.Length}
   }
   $d.Close();ReuseRelease $d;$d=$null
  }catch{if($null -ne $d){try{$d.Close()}catch{};ReuseRelease $d};throw}
 }
 [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'survey-result.json'),($rows|ConvertTo-Json -Depth 10),(New-Object Text.UTF8Encoding($false)))
 Write-Output ("slides="+$rows.Count)
}finally{if($null -ne $app){try{$app.Quit()}catch{};ReuseRelease $app}}
