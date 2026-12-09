param([ValidateSet('analyze','render')][string]$Action,[string]$InputFile,[string]$OutputDirectory,[string]$SpecFile,[string]$MappingFile,[ValidateSet('addslide','duplicate')][string]$Mode='duplicate')
$ErrorActionPreference='Stop';$utf8=New-Object System.Text.UTF8Encoding($false);[Console]::OutputEncoding=$utf8
function WriteJson($p,$v){[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 60),$utf8)}
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function Shapes($items){$r=@();for($i=1;$i -le $items.Count;$i++){$s=$items.Item($i);$v=[ordered]@{name=[string]$s.Name;type=[int]$s.Type;x=[Math]::Round($s.Left,3);y=[Math]::Round($s.Top,3);w=[Math]::Round($s.Width,3);h=[Math]::Round($s.Height,3);rotation=[Math]::Round($s.Rotation,3);text='';placeholder=$null;font=$null;fill_rgb=$null;fill_theme=$null};if($s.Type -eq 14){$v.placeholder=[int]$s.PlaceholderFormat.Type};if($s.HasTextFrame -eq -1){$v.text=([string]$s.TextFrame.TextRange.Text).Replace("`r","`n").TrimEnd([char[]]"`n");if($v.text){$v.font=[ordered]@{name=[string]$s.TextFrame.TextRange.Font.Name;size=[double]$s.TextFrame.TextRange.Font.Size;color_theme=[int]$s.TextFrame.TextRange.Font.Color.ObjectThemeColor;color_rgb=[int]$s.TextFrame.TextRange.Font.Color.RGB}}};try{$v.fill_rgb=[int]$s.Fill.ForeColor.RGB;$v.fill_theme=[int]$s.Fill.ForeColor.ObjectThemeColor}catch{};$r+=,$v;Release $s};return $r}
function Snapshot($d){$masters=@();for($mi=1;$mi -le $d.Designs.Count;$mi++){$design=$d.Designs.Item($mi);$m=$design.SlideMaster;$layouts=@();for($li=1;$li -le $m.CustomLayouts.Count;$li++){$l=$m.CustomLayouts.Item($li);$layouts+=,[ordered]@{name=[string]$l.Name;shapes=@(Shapes $l.Shapes)};Release $l};$colors=@();for($c=1;$c -le 12;$c++){$colors+=[int]$m.Theme.ThemeColorScheme.Colors($c).RGB};$fonts=@();for($c=1;$c -le 3;$c++){$fonts+=,[ordered]@{major=[string]$m.Theme.ThemeFontScheme.MajorFont($c).Name;minor=[string]$m.Theme.ThemeFontScheme.MinorFont($c).Name}};$masters+=,[ordered]@{name=[string]$m.Name;design=[string]$design.Name;colors=$colors;fonts=$fonts;background_rgb=[int]$m.Background.Fill.ForeColor.RGB;background_theme=[int]$m.Background.Fill.ForeColor.ObjectThemeColor;shapes=@(Shapes $m.Shapes);layouts=$layouts};Release $m;Release $design};$slides=@();for($i=1;$i -le $d.Slides.Count;$i++){$s=$d.Slides.Item($i);$slides+=,[ordered]@{index=$i;name=[string]$s.Name;layout=[string]$s.CustomLayout.Name;design=[string]$s.Design.Name;shapes=@(Shapes $s.Shapes)};Release $s};return [ordered]@{width=[double]$d.PageSetup.SlideWidth;height=[double]$d.PageSetup.SlideHeight;masters=$masters;slides=$slides}}
function PutText($s,[string]$text){$s.TextFrame.TextRange.Text=$text.Replace("`n","`r")}
function FindRegion($slide,$role){for($i=1;$i -le $slide.Shapes.Count;$i++){$s=$slide.Shapes.Item($i);if($s.Type -eq 14){$p=[int]$s.PlaceholderFormat.Type;if(($role -eq 'title' -and $p -eq 1) -or ($role -eq 'body' -and $p -eq 2)){return $s}};if($role -eq 'body' -and $s.Name -eq 'BODY_REGION'){return $s};Release $s};return $null}
function AddDiagram($s,$spec,$w,$h){for($n=0;$n -lt 3;$n++){$box=$s.Shapes.AddShape(1,($w*(0.10+0.30*$n)),($h*0.65),($w*0.20),($h*0.14));$box.Name='CONTENT_NODE_'+($n+1);$box.Fill.ForeColor.ObjectThemeColor=5;$box.Line.Visible=0;$box.TextFrame.TextRange.Text=$spec.diagram_labels[$n];$box.TextFrame.TextRange.Font.Name='+mn-ea';$box.TextFrame.TextRange.Font.Size=20;$box.TextFrame.TextRange.Font.Color.ObjectThemeColor=2;$box.TextFrame.TextRange.ParagraphFormat.Alignment=2;$box.TextFrame.VerticalAnchor=3;Release $box;if($n -lt 2){$arrow=$s.Shapes.AddShape(33,($w*(0.31+0.30*$n)),($h*0.69),($w*0.08),($h*0.06));$arrow.Name='CONTENT_ARROW_'+($n+1);$arrow.Fill.ForeColor.ObjectThemeColor=5;$arrow.Line.Visible=0;Release $arrow}}}
$result=[ordered]@{success=$false;action=$Action;mode=$Mode;input=$InputFile;stage='start';before_processes=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)};$app=$null;$deck=$null;$owned=$false
try{
 if($result.before_processes.Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$owned=$true
 $deck=$app.Presentations.Open($InputFile,-1,0,0);$result.before=Snapshot $deck
 $detected=@();for($i=1;$i -le 6;$i++){$slide=$deck.Slides.Item($i);$title=FindRegion $slide 'title';$body=FindRegion $slide 'body';$direct=@($result.before.slides[$i-1].shapes|Where-Object {$_.name -like 'TITLE_*'});$detected+=,[ordered]@{slide=$i;layout=[string]$slide.CustomLayout.Name;title=if($null -ne $title){[string]$title.Name}else{$null};body=if($null -ne $body){[string]$body.Name}else{$null};ambiguous=$null -eq $title;title_candidates=@($direct|ForEach-Object {$_.name})};Release $title;Release $body;Release $slide}
 $result.detection=$detected
 if($Action -eq 'render'){
  $spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json;$mapping=[IO.File]::ReadAllText($MappingFile,$utf8)|ConvertFrom-Json
  if(!$mapping.confirmed){throw 'human mapping not confirmed'}
  for($i=1;$i -le 6;$i++){
   $result.stage='layout '+$i;$seed=$deck.Slides.Item($i)
   if($Mode -eq 'duplicate'){$range=$seed.Duplicate();$slide=$range.Item(1);$slide.MoveTo($deck.Slides.Count);Release $range}else{$slide=$deck.Slides.AddSlide($deck.Slides.Count+1,$seed.CustomLayout)}
   $slide.Name='OUTPUT-'+$seed.Name
   $title=FindRegion $slide 'title';if($null -eq $title){$side=if($i -eq 3){$mapping.master1_title}else{$mapping.master2_title};try{$title=$slide.Shapes.Item($side)}catch{$title=$null}}
   $body=FindRegion $slide 'body'
   if($null -ne $title){PutText $title $spec.title};if($null -ne $body){PutText $body $spec.body};AddDiagram $slide $spec $deck.PageSetup.SlideWidth $deck.PageSetup.SlideHeight
   Release $title;Release $body;Release $slide;Release $seed
  }
  $out=Join-Path $OutputDirectory 'output.pptx';if(Test-Path -LiteralPath $out){throw 'output exists'};$deck.SaveAs($out,24);$deck.Close();Release $deck;$deck=$app.Presentations.Open($out,-1,0,0);$result.after=Snapshot $deck
  for($i=1;$i -le 6;$i++){$s=$deck.Slides.Item($i+6);$s.Export((Join-Path $OutputDirectory ('slide-'+$i+'.png')),'PNG',1920,[int][Math]::Round(1920*$deck.PageSetup.SlideHeight/$deck.PageSetup.SlideWidth));Release $s}
  $result.output=$out;$result.reopened=$true
 }
 $result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{};Release $deck};if($null -ne $app){if($owned -and $app.Presentations.Count -eq 0){$app.Quit()};Release $app};[GC]::Collect();[GC]::WaitForPendingFinalizers();WriteJson (Join-Path $OutputDirectory 'adapter-result.json') $result}
if(!$result.success){exit 5}
