param([string]$RequestFile,[string]$ResultFile)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false)
$req=Get-Content -LiteralPath $RequestFile -Raw -Encoding UTF8|ConvertFrom-Json
$p=$null;$d=$null;$s=$null;$out=$null;$result=[ordered]@{exit_code=4;status='stopped_publish_guard';published=$false}
function StreamHash($stream){$stream.Position=0;$sha=[Security.Cryptography.SHA256]::Create();try{return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','').ToLowerInvariant()}finally{$sha.Dispose()}}
try{
 $p=[IO.File]::Open($req.Pfile,'Open','Read','Read');$d=[IO.File]::Open($req.Dfile,'Open','Read','Read')
 $s=[IO.File]::Open($req.staged,'Open','Read','Read')
 $result.P_sha256=StreamHash $p;$result.D_sha256=StreamHash $d;$result.staged_sha256=StreamHash $s
 if($result.P_sha256 -ne $req.expectedPHash -or $result.D_sha256 -ne $req.expectedDHash -or $result.staged_sha256 -ne $req.expectedStagedHash){throw 'Input or validated stage changed'}
 # Copy bytes from the SAME locked, verified stream. CreateNew never replaces an output.
 # A crash during copy leaves a non-replayable output: safe stop, no availability claim.
 $out=[IO.File]::Open($req.output,'CreateNew','Write','None');$s.Position=0;$s.CopyTo($out);$out.Flush($true);$out.Dispose();$out=$null
 $result.exit_code=0;$result.status='published';$result.published=$true
}catch{$result.error=$_.Exception.Message}
finally{if($out){$out.Dispose()};if($s){$s.Dispose()};if($d){$d.Dispose()};if($p){$p.Dispose()};[IO.File]::WriteAllText($ResultFile,($result|ConvertTo-Json -Depth 10),$utf8)}
exit $result.exit_code
