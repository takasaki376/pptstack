param([string]$RequestFile,[string]$ResultFile)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false)
$req=Get-Content -LiteralPath $RequestFile -Raw -Encoding UTF8|ConvertFrom-Json
$p=$null;$d=$null;$result=[ordered]@{exit_code=4;status='stopped_publish_guard';published=$false}
function StreamHash($s){$s.Position=0;$sha=[Security.Cryptography.SHA256]::Create();try{return [BitConverter]::ToString($sha.ComputeHash($s)).Replace('-','').ToLowerInvariant()}finally{$sha.Dispose()}}
try{
 # FileShare.Read denies modification/deletion of P and completed D during publication.
 $p=[IO.File]::Open($req.Pfile,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]::Read)
 $d=[IO.File]::Open($req.Dfile,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]::Read)
 $result.P_sha256=StreamHash $p;$result.D_sha256=StreamHash $d
 if($result.P_sha256 -ne $req.expectedPHash -or $result.D_sha256 -ne $req.expectedDHash){throw 'Input changed before exclusive publish guard'}
 $probe=$null;try{$probe=[IO.File]::Open($req.Pfile,[IO.FileMode]::Open,[IO.FileAccess]::Write,[IO.FileShare]::ReadWrite);$result.competing_write_blocked=$false} catch [IO.IOException] {$result.competing_write_blocked=$true} finally {if($probe){$probe.Dispose()}}
 if(!$result.competing_write_blocked){throw 'Exclusive input writer guard not proved'}
 if(Test-Path -LiteralPath $req.output){throw 'Output already exists'}
 [IO.File]::Move($req.staged,$req.output)
 $result.exit_code=0;$result.status='published';$result.published=$true
}catch{$result.error=$_.Exception.Message}
finally{if($d){$d.Dispose()};if($p){$p.Dispose()};[IO.File]::WriteAllText($ResultFile,($result|ConvertTo-Json -Depth 10),$utf8)}
exit $result.exit_code
