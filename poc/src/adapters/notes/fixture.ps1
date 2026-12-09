param([string]$SourceFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop';$utf8=New-Object Text.UTF8Encoding($false);. (Join-Path $PSScriptRoot '../reuse/snapshot.ps1')
$src=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SourceFile),$utf8)|ConvertFrom-Json;$OutputDirectory=[IO.Path]::GetFullPath($OutputDirectory);[void][IO.Directory]::CreateDirectory($OutputDirectory);$out=Join-Path $OutputDirectory 'source.pptx';if(Test-Path -LiteralPath $out){throw 'Preserve fixture'}
function Txt($items,$name,$text,$x,$y,$w,$h,$font){$q=$items.AddTextbox(1,$x,$y,$w,$h);$q.Name=$name;$q.TextFrame.TextRange.Text=$text;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=[single]$font;$q.TextFrame.TextRange.Font.Color.RGB=0;$q.TextFrame.WordWrap=-1;$q.TextFrame.AutoSize=0;ReuseRelease $q}
function Body($s){$found=@();for($i=1;$i -le $s.NotesPage.Shapes.Count;$i++){$q=$s.NotesPage.Shapes.Item($i);if($q.Type -eq 14 -and $q.PlaceholderFormat.Type -eq 2){$found+=,$q}else{ReuseRelease $q}};if($found.Count -ne 1){throw 'Ambiguous notes body'};return $found[0]}
$app=$null;$d=$null;$owned=$false;$r=[ordered]@{success=$false}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint running; do not attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$owned=(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -eq 1);if(!$owned){throw 'Ownership unproved'};$d=$app.Presentations.Add();$d.PageSetup.SlideWidth=960;$d.PageSetup.SlideHeight=540
 Txt $d.NotesMaster.Shapes 'FX11_NOTES_MASTER_MARK' $src.fixed_notes.header 30 8 480 22 10
 $i=0;foreach($c in $src.slides){$i++;$s=$d.Slides.Add($i,12);$s.Name='FX11-'+$c.id;Txt $s.Shapes 'HEAD' $c.head 48 55 864 75 24;Txt $s.Shapes 'BODY' $c.body 55 175 850 200 18;Txt $s.Shapes 'SOURCE' 'FX11 synthetic; notes test only' 55 465 850 30 11
  $q=Body $s;$q.TextFrame.TextRange.Text=[string]$c.notes;$q.TextFrame.TextRange.Font.Name='Yu Gothic';$q.TextFrame.TextRange.Font.Size=12;ReuseRelease $q
  Txt $s.NotesPage.Shapes 'FIXED_DATE' $src.fixed_notes.date 25 35 500 20 9;Txt $s.NotesPage.Shapes 'FIXED_FOOTER' $src.fixed_notes.footer 25 695 400 20 9;Txt $s.NotesPage.Shapes 'FIXED_NUMBER' ([string]$i) 460 695 50 20 9;ReuseRelease $s
 };$d.SaveAs($out,24);$d.Close();ReuseRelease $d;$d=$app.Presentations.Open($out,-1,0,0);[IO.File]::WriteAllText((Join-Path $OutputDirectory 'snapshot.json'),((ReuseSnapshot $d)|ConvertTo-Json -Depth 90),$utf8)
 for($i=1;$i -le $d.Slides.Count;$i++){$d.Slides.Item($i).Export((Join-Path $OutputDirectory ('S0'+$i+'.png')),'PNG',1920,1080)};$r.success=$true;$r.powerpoint_version=$app.Version;$r.build=$app.Build;$d.Close();ReuseRelease $d;$d=$null
}catch{$r.error=$_.Exception.Message;$r.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $d){try{$d.Saved=-1;$d.Close()}catch{};ReuseRelease $d};if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit()}}catch{};ReuseRelease $app};[IO.File]::WriteAllText((Join-Path $OutputDirectory 'result.json'),($r|ConvertTo-Json -Depth 20),$utf8)}
if(!$r.success){exit 5}
