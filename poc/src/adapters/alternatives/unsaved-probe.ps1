param([string]$RequestFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false)
$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory)
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
$req=Get-Content -LiteralPath $RequestFile -Raw -Encoding UTF8|ConvertFrom-Json
$app=$null;$deck=$null;$shape=$null;$owned=$false;$result=[ordered]@{success=$false;probe='actual_owned_COM_unsaved_edit';forced_save_calls=0;before_hash=(Get-FileHash -LiteralPath $req.Pfile -Algorithm SHA256).Hash.ToLowerInvariant()}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $result.owned_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($result.owned_pids.Count -ne 1){throw 'Cannot establish single owned process'};$owned=$true
 $deck=$app.Presentations.Open([IO.Path]::GetFullPath($req.Pfile),0,0,0);$shape=$deck.Slides.Item(1).Shapes.Item('S01-E03')
 $result.disk_text_before=[string]$shape.TextFrame.TextRange.Text
 $shape.TextFrame.TextRange.Text='UNSAVED-SYNTHETIC-DO-NOT-SAVE'
 $result.saved_before_guard=($deck.Saved -eq -1)
 if($result.saved_before_guard){throw 'Failed to create real unsaved state'}
 $req.runtime=[pscustomobject]@{document_path=[IO.Path]::GetFullPath($req.Pfile);saved=$result.saved_before_guard;origin='observed actual owned COM Presentation.Saved'}
 $runtime=Join-Path $OutputDirectory 'runtime-request.json';[IO.File]::WriteAllText($runtime,($req|ConvertTo-Json -Depth 50),$utf8)
 $nodeLog=Join-Path $OutputDirectory 'guard-stdout.log';$errLog=Join-Path $OutputDirectory 'guard-stderr.log'
 & node (Join-Path $PSScriptRoot '../../core/alternatives/worker.mjs') 'B' $runtime 1> $nodeLog 2> $errLog
 $result.guard_exit_code=$LASTEXITCODE
 $result.memory_text_after=[string]$shape.TextFrame.TextRange.Text;$result.saved_after_guard=($deck.Saved -eq -1)
 $result.disk_hash_after_guard=(Get-FileHash -LiteralPath $req.Pfile -Algorithm SHA256).Hash.ToLowerInvariant()
 $deck.Slides.Item(1).Export((Join-Path $OutputDirectory 'unsaved-slide-1.png'),'PNG',1920,1080)
 $result.success=($result.guard_exit_code -eq 4 -and !$result.saved_after_guard -and $result.memory_text_after -eq 'UNSAVED-SYNTHETIC-DO-NOT-SAVE' -and $result.disk_hash_after_guard -eq $result.before_hash)
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{
 Release $shape
 if($null -ne $deck){try{$deck.Saved=-1;$deck.Close();$result.cleanup='discarded_only_owned_synthetic_unsaved_test_edit_without_saving'}catch{$result.close_error=$_.Exception.Message};Release $deck}
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$result.application_cleanup='quit_owned_empty_application'}else{$result.application_cleanup='preserved_other_presentations'}}catch{$result.quit_error=$_.Exception.Message};Release $app}
 [GC]::Collect();[GC]::WaitForPendingFinalizers()
 $result.disk_hash_after_close=(Get-FileHash -LiteralPath $req.Pfile -Algorithm SHA256).Hash.ToLowerInvariant()
 [IO.File]::WriteAllText((Join-Path $OutputDirectory 'unsaved-result.json'),($result|ConvertTo-Json -Depth 30),$utf8)
}
if(!$result.success){exit 5}
