param([string]$SpecFile,[string]$CasesFile,[string]$RunId)
$ErrorActionPreference='Stop'
$utf8=New-Object Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
$spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
$casesDoc=[IO.File]::ReadAllText([IO.Path]::GetFullPath($CasesFile),$utf8)|ConvertFrom-Json
$runRoot=[IO.Path]::GetFullPath("poc/runs/$RunId/PoC05")
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function TryInt($v){try{return [int]$v}catch{return $null}}
function FillColor($s){try{$f=$s.Fill;if($f.Type -eq 1){$c=$f.ForeColor.RGB;Release $f;return [int]$c}}catch{};try{Release $f}catch{};return $null}
function LineColor($s){try{$l=$s.Line;$c=$l.ForeColor.RGB;$style=TryInt $l.EndArrowheadStyle;Release $l;return @{color=[int]$c;end_arrow=$style}}catch{return $null}}
function AuditShapes($items,$records){
 for($i=1;$i -le $items.Count;$i++){
  $s=$items.Item($i)
  $v=[ordered]@{name=[string]$s.Name;type=[int]$s.Type;x=[double]$s.Left;y=[double]$s.Top;w=[double]$s.Width;h=[double]$s.Height;rotation=[double]$s.Rotation;z=[int]$s.ZOrderPosition;text=$null;font=$null;fill=$null;line=$null;table=$null;table_fills=$null;chart=$null;connector=$null;picture=$null}
  if($s.HasTextFrame -eq -1){$t=$s.TextFrame.TextRange;$v.text=([string]$t.Text).Replace("`r","`n");$v.font=[ordered]@{name=[string]$t.Font.Name;size=[double]$t.Font.Size;bold=[int]$t.Font.Bold;italic=[int]$t.Font.Italic;color=[int]$t.Font.Color.RGB};Release $t}
  $v.fill=FillColor $s;$v.line=LineColor $s
  if($s.HasTable -eq -1){$table=$s.Table;$rows=@();for($a=1;$a -le $table.Rows.Count;$a++){$row=@();for($b=1;$b -le $table.Columns.Count;$b++){$row+=[string]$table.Cell($a,$b).Shape.TextFrame.TextRange.Text};$rows+=,@($row)};$v.table=$rows
   $hf=$null;$bf=$null;$hfont=$null;$bfont=$null
   try{$hs=$table.Cell(1,1).Shape;$hf=[int]$hs.Fill.ForeColor.RGB;$hfont=[ordered]@{size=[double]$hs.TextFrame.TextRange.Font.Size;color=[int]$hs.TextFrame.TextRange.Font.Color.RGB};Release $hs}catch{}
   try{$bs=$table.Cell(2,1).Shape;$bf=[int]$bs.Fill.ForeColor.RGB;$bfont=[ordered]@{size=[double]$bs.TextFrame.TextRange.Font.Size;color=[int]$bs.TextFrame.TextRange.Font.Color.RGB};Release $bs}catch{}
   $v.table_fills=[ordered]@{header=$hf;body=$bf;header_font=$hfont;body_font=$bfont};Release $table}
  if($s.HasChart -eq -1){$chart=$s.Chart;$series=@();for($j=1;$j -le $chart.SeriesCollection().Count;$j++){$si=$chart.SeriesCollection().Item($j);$series+=,[ordered]@{name=[string]$si.Name;values=@($si.Values);categories=@($si.XValues)};Release $si};$v.chart=[ordered]@{type=[int]$chart.ChartType;series=$series};Release $chart}
  if($s.Connector -eq -1){$c=$s.ConnectorFormat;$v.connector=[ordered]@{begin_connected=[int]$c.BeginConnected;end_connected=[int]$c.EndConnected;begin_name=if($c.BeginConnected){[string]$c.BeginConnectedShape.Name}else{$null};end_name=if($c.EndConnected){[string]$c.EndConnectedShape.Name}else{$null};begin_site=[int]$c.BeginConnectionSite;end_site=[int]$c.EndConnectionSite};Release $c}
  if($s.Type -eq 13){$v.picture=[ordered]@{type=[int]$s.Type}}
  [void]$records.Add($v);Release $s
 }
}
$logoHash=(Get-FileHash -LiteralPath ([IO.Path]::GetFullPath($spec.logo.file)) -Algorithm SHA256).Hash.ToLower()
$results=@()
$app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
try{
foreach($c in $casesDoc.cases){
 $id=$c.id;$dir=Join-Path $runRoot $id;$output=Join-Path $dir 'output.pptx';$auditPath=Join-Path $dir 'audit.json'
 if(!(Test-Path -LiteralPath $output)){throw "Missing output $output"}
 if(Test-Path -LiteralPath $auditPath){throw "Preserve existing $auditPath"}
 $d=$null
 try{
  $d=$app.Presentations.Open($output,-1,0,0)
  $objs=New-Object Collections.ArrayList;AuditShapes $d.Slides.Item(1).Shapes $objs
  $designs=@();for($k=1;$k -le $d.Designs.Count;$k++){$de=$d.Designs.Item($k);$names=@();for($m=1;$m -le $de.SlideMaster.Shapes.Count;$m++){$ms=$de.SlideMaster.Shapes.Item($m);$names+=[string]$ms.Name;Release $ms};$designs+=,[ordered]@{index=$k;name=[string]$de.Name;master_shape_names=$names};Release $de}
  $slide=$d.Slides.Item(1);$slideInfo=[ordered]@{index=1;name=[string]$slide.Name;design=[string]$slide.Design.Name;layout=[string]$slide.CustomLayout.Name;width=[double]$d.PageSetup.SlideWidth;height=[double]$d.PageSetup.SlideHeight;objects=@($objs.ToArray())};Release $slide
  $d.Close();Release $d;$d=$null
 }catch{if($null -ne $d){try{$d.Close()}catch{};Release $d};throw}
 $media=@();$emb=@()
 $zip=[IO.Compression.ZipFile]::OpenRead($output)
 try{
  foreach($e in $zip.Entries){if($e.FullName -like 'ppt/media/*' -and $e.Length -gt 0){$ms=New-Object IO.MemoryStream;$st=$e.Open();$st.CopyTo($ms);$st.Dispose();$sha=[Security.Cryptography.SHA256]::Create().ComputeHash($ms.ToArray());$media+=,[ordered]@{path=$e.FullName;sha256=([BitConverter]::ToString($sha)-replace '-','').ToLower()};$ms.Dispose()}
   elseif($e.FullName -like 'ppt/embeddings/*' -and $e.Length -gt 0){$emb+=$e.FullName}}
 }finally{$zip.Dispose()}
 $audit=[ordered]@{case_id=$id;slide=$slideInfo;designs=$designs;package=[ordered]@{media=$media;embeddings=$emb;logo_media_match=[bool]($media.sha256 -contains $logoHash)}}
 [IO.File]::WriteAllText($auditPath,($audit|ConvertTo-Json -Depth 60),(New-Object Text.UTF8Encoding($false)))
 $results+=,[ordered]@{case_id=$id;audit=$auditPath}
}
}finally{try{$app.Quit()}catch{};Release $app}
[IO.File]::WriteAllText((Join-Path $runRoot 'audit-result.json'),($results|ConvertTo-Json -Depth 20),(New-Object Text.UTF8Encoding($false)))
Write-Output ("audited="+$results.Count)
