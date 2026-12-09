param([ValidateSet('native','rebind')][string]$Mode='native',[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
. (Join-Path $PSScriptRoot 'snapshot.ps1')
$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory)
$app=$null;$source=$null;$dest=$null;$owned=$false;$r=[ordered]@{success=$false;mode=$Mode;stage='start';routes=@();repair_warning='requires separate normal UI confirmation';external_navigation=$false}
function WriteReuse($p,$v){if(Test-Path -LiteralPath $p){throw 'Preserve evidence'};[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 80),$utf8)}
try{
 $confirmation=[IO.File]::ReadAllText([IO.Path]::GetFullPath('poc/expected/FX03/source-confirmation.json'),$utf8)|ConvertFrom-Json;if($confirmation.status -ne 'confirmed'){throw 'Initial normal fixture confirmation required'}
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);if($pids.Count -ne 1){throw 'Ownership unproved'};$owned=$true;$r.owned_pids=$pids
 $sourceFile=[IO.Path]::GetFullPath('poc/fixtures/FX03/source.pptx');$source=$app.Presentations.Open($sourceFile,-1,0,-1);$before=ReuseSnapshot $source;WriteReuse (Join-Path $OutputDirectory 'source-snapshot.json') $before
 foreach($route in @('single','batch')){
  $r.stage=$route;$folder=Join-Path $OutputDirectory $route;[void][IO.Directory]::CreateDirectory($folder);$working=Join-Path $folder 'working.pptx';if(Test-Path -LiteralPath $working){throw 'Preserve target'};Copy-Item -LiteralPath ([IO.Path]::GetFullPath('poc/fixtures/FX02/A.pptx')) -Destination $working
  $dest=$app.Presentations.Open($working,0,0,-1);while($dest.Slides.Count){$dest.Slides.Item(1).Delete()}
  # Advance physical SlideIDs to exercise logical internal-link remapping explicitly.
  for($i=1;$i -le 2;$i++){[void]$dest.Slides.Add(1,12);$dest.Slides.Item(1).Delete()}
  $operations=@();$mapping=@{}
  if($route -eq 'single'){for($i=1;$i -le 12;$i++){$slide=$source.Slides.Item($i);$slide.Copy();Start-Sleep -Milliseconds 100;$pasted=$dest.Slides.Paste();$new=$pasted.Item(1);$mapping[[string]$slide.SlideID]=[int]$new.SlideID;$operations+=,[ordered]@{input_index=$i;input_slide_id=[int]$slide.SlideID;output_index=[int]$new.SlideIndex;output_slide_id=[int]$new.SlideID;source_name=[string]$slide.Name;operation='native one-slide copy/paste, same source template'};ReuseRelease $new;ReuseRelease $pasted;ReuseRelease $slide}}
  else{$source.Slides.Range([object[]](1..12)).Copy();Start-Sleep -Milliseconds 100;$pasted=$dest.Slides.Paste();for($i=1;$i -le 12;$i++){$a=$source.Slides.Item($i);$b=$dest.Slides.Item($i);$mapping[[string]$a.SlideID]=[int]$b.SlideID;$operations+=,[ordered]@{input_index=$i;input_slide_id=[int]$a.SlideID;output_index=$i;output_slide_id=[int]$b.SlideID;source_name=[string]$a.Name;operation='native twelve-slide range copy/paste, same source template'};ReuseRelease $a;ReuseRelease $b};ReuseRelease $pasted}
  if($Mode -eq 'rebind'){
   $clone=$dest.Designs.Clone($source.Slides.Item(1).Design);$clone.Name=[string]$source.Slides.Item(1).Design.Name
   for($n=1;$n -le 12;$n++){
    $a=$source.Slides.Item($n);$b=$dest.Slides.Item($n);$b.Name=[string]$a.Name;$b.Design=$clone
    $matches=@();for($z=1;$z -le $clone.SlideMaster.CustomLayouts.Count;$z++){$l=$clone.SlideMaster.CustomLayouts.Item($z);if($l.Name -eq $a.CustomLayout.Name){$matches+=,$l}else{ReuseRelease $l}}
    if($matches.Count -ne 1){throw 'Source custom layout mapping ambiguous'};$b.CustomLayout=$matches[0];ReuseRelease $matches[0]
    # Layout assignment can regenerate empty placeholders absent from the source.
    # Remove only proved-new EMPTY placeholders, never arbitrary unknown content.
    $sourceNames=@($before.slides[$n-1].objects|ForEach-Object {$_.name})
    for($z=$b.Shapes.Count;$z -ge 1;$z--){$q=$b.Shapes.Item($z);if($q.Name -notin $sourceNames){if($q.Type -eq 14 -and $q.HasTextFrame -eq -1 -and [string]::IsNullOrEmpty([string]$q.TextFrame.TextRange.Text)){$q.Delete()}else{throw 'Unexpected new content after layout assignment'}};ReuseRelease $q}

    $b.FollowMasterBackground=$a.FollowMasterBackground;$b.DisplayMasterShapes=$a.DisplayMasterShapes;ReuseRelease $a;ReuseRelease $b
   };ReuseRelease $clone
  }
  $rebinding=@();if($Mode -eq 'rebind'){
   for($i=1;$i -le 12;$i++){$a=$source.Slides.Item($i);$b=$dest.Slides.Item($i);for($j=1;$j -le $a.Shapes.Count;$j++){$old=$a.Shapes.Item($j);$observed=@($before.slides[$i-1].objects|Where-Object {$_.name -eq $old.Name -and $null -ne $_.links});if(!$observed.Count){ReuseRelease $old;continue};$h=$old.ActionSettings(1).Hyperlink;$sub=[string]$h.SubAddress;if($sub){$bits=$sub.Split(',');if(!$mapping.ContainsKey($bits[0])){throw 'Internal target not in directed import mapping'};$targetId=$mapping[$bits[0]];$target=$null;for($k=1;$k -le $dest.Slides.Count;$k++){$q=$dest.Slides.Item($k);if($q.SlideID -eq $targetId){$target=$q;break};ReuseRelease $q};if($null -eq $target){throw 'Missing mapped target'};$value=([string]$target.SlideID)+','+([string]$target.SlideIndex)+','+([string]$target.Name);$b.Shapes.Item([string]$old.Name).ActionSettings(1).Hyperlink.SubAddress=$value;$rebinding+=,[ordered]@{slide=$i;shape=[string]$old.Name;before=$sub;after=$value;basis='recorded source-to-output native copy operation, not oracle/name similarity'};ReuseRelease $target};ReuseRelease $h;ReuseRelease $old};ReuseRelease $a;ReuseRelease $b}
  }
  $file=Join-Path $folder 'output.pptx';if(Test-Path -LiteralPath $file){throw 'Preserve output'};$dest.SaveAs($file,24);$dest.Close();ReuseRelease $dest;$dest=$app.Presentations.Open($file,-1,0,-1)
  $after=ReuseSnapshot $dest;WriteReuse (Join-Path $folder 'snapshot.json') $after;WriteReuse (Join-Path $folder 'operations.json') $operations;WriteReuse (Join-Path $folder 'link-rebinding.json') $rebinding
  for($i=1;$i -le 12;$i++){$dest.Slides.Item($i).Export((Join-Path $folder ('slide-'+$i+'.png')),'PNG',1920,1080)}
  $r.routes+=,[ordered]@{route=$route;slides=$dest.Slides.Count;output=$file;reopened=$true;source_format='same exact confirmed source master/template; actual preservation evaluated separately'};$dest.Close();ReuseRelease $dest;$dest=$null
 };$r.success=$true
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{foreach($d in @($dest,$source)){if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d}};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($r|ConvertTo-Json -Depth 80),$utf8)}
if(!$r.success){exit 5}
