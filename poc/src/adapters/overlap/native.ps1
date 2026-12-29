param([Parameter(Mandatory=$true)][ValidateSet('generate','inspect','correct','review')][string]$Action,[string]$SpecFile,[string]$InputFile,[string]$BeforeFile,[Parameter(Mandatory=$true)][string]$OutDir,[string]$Baseline='resources/presentation-baselines/user-default/v1/baseline.pptx')
$ErrorActionPreference='Stop'
$utf8=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=$utf8
function Json($p,$v){[IO.File]::WriteAllText($p,($v|ConvertTo-Json -Depth 70),$utf8)}
function Hash($p){(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLower()}
function Release($o){if($null -ne $o -and [Runtime.InteropServices.Marshal]::IsComObject($o)){try{[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($o)}catch{}}}
function RGB([string]$hex){$n=[Convert]::ToInt32($hex,16);return (($n-band 255)-shl 16)+($n-band 65280)+(($n-shr 16)-band 255)}
function Find($items,[string]$name){for($i=1;$i -le $items.Count;$i++){$o=$items.Item($i);if($o.Name -eq $name){return ,$o};if($o.Type -eq 6){$hit=Find $o.GroupItems $name;if($null -ne $hit){return ,$hit}}};return $null}
function Observe($items,[string[]]$parents=@()){
 $records=@();for($i=1;$i -le $items.Count;$i++){$o=$items.Item($i);$id=[string]$o.Tags.Item('POC_ID');$row=[ordered]@{id=$id;physicalId=[int]$o.Id;name=[string]$o.Name;type=[int]$o.Type;parents=$parents;rect=@([double]$o.Left,[double]$o.Top,[double]$o.Width,[double]$o.Height);rotation=[double]$o.Rotation;z=[int]$o.ZOrderPosition;text='';font=$null;fill=$null;line=$null;connection=$null}
  if($o.Type -ne 6){$fill=$o.Fill;$line=$o.Line;$row.fill=@{visible=[int]$fill.Visible;transparency=[double]$fill.Transparency;rgb=[int]$fill.ForeColor.RGB};$row.line=@{visible=[int]$line.Visible;width=[double]$line.Weight;rgb=[int]$line.ForeColor.RGB;arrow=[int]$line.EndArrowheadStyle};Release $fill;Release $line}
  if($o.HasTextFrame -eq -1){$tf=$o.TextFrame;$tr=$tf.TextRange;$f=$tr.Font;$row.text=([string]$tr.Text).Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n");$row.font=@{name=[string]$f.Name;farEast=[string]$f.NameFarEast;size=[double]$f.Size;rgb=[int]$f.Color.RGB;bold=[int]$f.Bold;italic=[int]$f.Italic;margin=@([double]$tf.MarginLeft,[double]$tf.MarginTop,[double]$tf.MarginRight,[double]$tf.MarginBottom);bound=@([double]$tr.BoundLeft,[double]$tr.BoundTop,[double]$tr.BoundWidth,[double]$tr.BoundHeight)};Release $f;Release $tr;Release $tf}
  if($o.Connector -eq -1){$c=$o.ConnectorFormat;$bc=$c.BeginConnected;$ec=$c.EndConnected;if($bc -ne -1 -or $ec -ne -1){throw "Disconnected connector $id"};$b=$c.BeginConnectedShape;$e=$c.EndConnectedShape;$row.connection=@{begin=[string]$b.Tags.Item('POC_ID');end=[string]$e.Tags.Item('POC_ID');beginId=[int]$b.Id;endId=[int]$e.Id;beginSite=[int]$c.BeginConnectionSite;endSite=[int]$c.EndConnectionSite};Release $c}
  $records+=,$row;if($o.Type -eq 6){$records+=@(Observe $o.GroupItems ($parents+@($id)))}
 };return $records
}
function MakeShape($sl,$spec,$map){
 if($spec.kind -eq 'connector'){$b=$map[$spec.begin];$e=$map[$spec.end];if($null -eq $b -or $null -eq $e){throw 'Connector endpoint missing'};$o=$sl.Shapes.AddConnector(1,[single]0,[single]0,[single]100,[single]0);$cf=$o.ConnectorFormat;$cf.BeginConnect($b,[int]$spec.beginSite);$cf.EndConnect($e,[int]$spec.endSite);Release $cf;$o.Line.Visible=-1;$o.Line.ForeColor.RGB=0;$o.Line.Weight=[single]$spec.lineWidth;$o.Line.EndArrowheadStyle=[int]$spec.arrow
 }else{
  $r=$spec.rect;$o=$sl.Shapes.AddShape(1,[single]$r[0],[single]$r[1],[single]$r[2],[single]$r[3]);$o.Line.Visible=0;$o.Line.Weight=[single]$spec.lineWidth
  if($null -eq $spec.fill){$o.Fill.Visible=0}else{$o.Fill.Visible=-1;$o.Fill.Solid();$o.Fill.ForeColor.RGB=RGB $spec.fill;$o.Fill.Transparency=[single](1-[double]$spec.opacity)}
  $o.Shadow.Visible=0;$tf=$o.TextFrame;$tf.AutoSize=0;$tf.WordWrap=0;$tf.MarginLeft=[single]$spec.margin;$tf.MarginRight=[single]$spec.margin;$tf.MarginTop=[single]$spec.margin;$tf.MarginBottom=[single]$spec.margin;$tf.VerticalAnchor=1;$tr=$tf.TextRange;$tr.Text=([string]$spec.text).Replace("`n","`r");$f=$tr.Font;$f.Name='Yu Gothic';$f.NameFarEast='Yu Gothic';$f.Size=[single]$spec.fontSize;$f.Color.RGB=0;$f.Bold=0;$f.Italic=0;$p=$tr.ParagraphFormat;$p.Alignment=$(if($spec.align -eq 'right'){3}else{1});$p.Bullet.Visible=0;$p.LineRuleWithin=-1;$p.SpaceWithin=1.0;$p.SpaceBefore=0;$p.SpaceAfter=0;Release $p;Release $f;Release $tr;Release $tf;$o.Rotation=[single]$spec.rotation
 }
 $o.Name=$spec.id;$o.Tags.Add('POC_ID',[string]$spec.id);return ,$o
}
$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
if($before.Count){throw 'Existing PowerPoint; refusing to attach'}
if(Test-Path -LiteralPath $OutDir){throw 'Output collision'}
$baselinePath=[IO.Path]::GetFullPath($Baseline);$baselineHash=Hash $baselinePath
if($baselineHash -ne 'e1db0fade43d70f7f8e58c66a8bb21a0afc4c9bd12b16d308dde129e63712397'){throw 'Baseline hash mismatch'}
$out=[IO.Path]::GetFullPath($OutDir);$null=New-Item -ItemType Directory -Path $out
Copy-Item -LiteralPath $PSCommandPath -Destination (Join-Path $out 'executed-native.ps1')
$app=$null;$pres=$null;$owned=$false;$held=[Collections.Generic.List[object]]::new()
$result=[ordered]@{success=$false;action=$Action;started=(Get-Date).ToString('o');beforePids=$before;createdPids=@();baselineBefore=$baselineHash;reopened=$false;slides=@();error=$null;cleanup=$null}
try{
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=1
 $new=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$before -notcontains $_.Id}|Select-Object -ExpandProperty Id);$result.createdPids=$new;$owned=$new.Count -eq 1;if(!$owned){throw 'Ambiguous PowerPoint ownership'}
 $source=Join-Path $out 'source.pptx'
 if($Action -eq 'generate'){
  $spec=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
  $result.definitionCount=@($spec.cases).Count
  if($result.definitionCount -eq 0){throw 'No generation cases'}
  $working=Join-Path $out 'working.pptx';Copy-Item -LiteralPath $baselinePath -Destination $working;$pres=$app.Presentations.Open($working,0,0,0)
  for($i=$pres.Slides.Count;$i -ge 1;$i--){$pres.Slides.Item($i).Delete()}
  $result.afterClearCount=$pres.Slides.Count
  foreach($c in $spec.cases){
   $sl=$pres.Slides.Add($pres.Slides.Count+1,12);$sl.Tags.Add('POC_SLIDE',[string]$c.slideId);$sl.Tags.Add('POC_DECK',[string]$c.deckId);$map=@{};$grouped=$false
   foreach($id in $c.order){$s=$c.objects|Where-Object id -eq $id;$o=MakeShape $sl $s $map;$map[[string]$s.key]=$o;$held.Add($o)
    if($s.groupKey){$anchor=$sl.Shapes.AddShape(1,[single]($s.rect[0]+$s.rect[2]-.1),[single]($s.rect[1]+$s.rect[3]-.1),[single].1,[single].1);$anchor.Name=$s.id+'-ANCHOR';$anchor.Tags.Add('POC_ID',$anchor.Name);$anchor.Fill.Visible=0;$anchor.Line.Visible=0;$range=$sl.Shapes.Range([object[]]@([string]$o.Name,[string]$anchor.Name));$group=$range.Group();$group.Name=$s.id+'-GROUP';$group.Tags.Add('POC_ID',$group.Name);$held.Add($anchor);$held.Add($range);$held.Add($group)}
    if($null -ne $c.group -and !$grouped -and (@($c.group.members|Where-Object {!(Find $sl.Shapes $_)}).Count -eq 0)){
     $range=$sl.Shapes.Range([object[]]@($c.group.members));$group=$range.Group();$group.Name=$c.group.id;$group.Tags.Add('POC_ID',$group.Name);$group.Left=[single]($group.Left+$c.group.translate[0]);$group.Top=[single]($group.Top+$c.group.translate[1]);$held.Add($range);$held.Add($group);$grouped=$true
     foreach($key in @('A','B')){$map[$key]=Find $sl.Shapes ($c.pairToken+'-'+$key)}
    }
   }
   $sl.SlideShowTransition.AdvanceOnTime=0;$sl.SlideShowTransition.AdvanceOnClick=-1;$held.Add($sl)
  }
  $result.afterCreationCount=$pres.Slides.Count
  if($result.afterCreationCount -ne $result.definitionCount){throw 'Generated slide count mismatch before save'}
 }elseif($Action -eq 'review'){
  $plans=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json
  $working=Join-Path $out 'working.pptx';Copy-Item -LiteralPath $baselinePath -Destination $working;$pres=$app.Presentations.Open($working,0,0,0);for($i=$pres.Slides.Count;$i -ge 1;$i--){$pres.Slides.Item($i).Delete()}
  foreach($p in $plans.cases){foreach($phase in @('before','after')){$file=$(if($phase -eq 'before'){[IO.Path]::GetFullPath($BeforeFile)}else{[IO.Path]::GetFullPath($InputFile)});$n=$pres.Slides.InsertFromFile($file,$pres.Slides.Count,[int]$p.slideIndex,[int]$p.slideIndex);if($n -ne 1){throw 'Review insertion failed'};$sl=$pres.Slides.Item($pres.Slides.Count);$sl.Tags.Add('POC_SLIDE',($p.id+'-'+$phase).ToUpper());$sl.Tags.Add('POC_DECK','FX09-REVIEW');$sl.SlideShowTransition.AdvanceOnTime=0;$sl.SlideShowTransition.AdvanceOnClick=-1;$held.Add($sl)}}
 }else{
  $working=Join-Path $out 'working.pptx';Copy-Item -LiteralPath ([IO.Path]::GetFullPath($InputFile)) -Destination $working;$pres=$app.Presentations.Open($working,0,0,0)
  if($Action -eq 'correct'){$plans=[IO.File]::ReadAllText([IO.Path]::GetFullPath($SpecFile),$utf8)|ConvertFrom-Json;foreach($p in $plans.cases){$sl=$pres.Slides.Item([int]$p.slideIndex);$o=Find $sl.Shapes $p.target;if($null -eq $o){throw "Correction target missing $($p.target)"};$target=$o;try{$parent=$o.ParentGroup;if($null -ne $parent){$held.Add($parent);if($parent.Tags.Item('POC_ID') -eq ($p.target+'-GROUP')){$target=$parent}}}catch{}
    if($p.operation -eq 'move'){$target.Left=[single]($target.Left+$p.after[0]-$p.before[0]);$target.Top=[single]($target.Top+$p.after[1]-$p.before[1])}else{$target.Left=[single]$p.after[0];$target.Top=[single]$p.after[1]};$held.Add($o);$held.Add($sl)
  }}
 }
 if($Action -eq 'review'){for($i=1;$i -le $pres.Slides.Count;$i++){$sl=$pres.Slides.Item($i);$label=[string]$sl.Tags.Item('POC_SLIDE');$header=MakeShape $sl ([pscustomobject]@{kind='rect';id=('REVIEW-'+$label);rect=@(24,18,700,36);fill=$null;opacity=0;lineWidth=0.75;margin=0;text=$label;fontSize=20;rotation=0;align='left'}) @{};$held.Add($header);$held.Add($sl)}}
 $result.beforeSaveCount=$pres.Slides.Count;$result.beforeSaveName=[string]$pres.FullName
 $pres.SlideShowSettings.ShowType=1;$pres.SlideShowSettings.AdvanceMode=1;$pres.SaveAs($source,24);$result.savedHash=Hash $source;$pres.Close();Release $pres;$pres=$null
 foreach($o in $held){Release $o};$held.Clear();[GC]::Collect();[GC]::WaitForPendingFinalizers()
 $pres=$app.Presentations.Open($source,-1,0,0);$result.reopened=$true;$result.slideCount=$pres.Slides.Count
 $png=Join-Path $out 'png';$null=New-Item -ItemType Directory -Path $png
 for($i=1;$i -le $pres.Slides.Count;$i++){$sl=$pres.Slides.Item($i);$result.slides+=,@{index=$i;id=[string]$sl.Tags.Item('POC_SLIDE');physicalId=[int]$sl.SlideID;shapes=@(Observe $sl.Shapes)};$sl.Export((Join-Path $png ('slide-{0:D3}.png' -f $i)),'PNG',1920,1080);Release $sl}
 $result.outputHash=Hash $source;$result.success=$true
}catch{$result.error=$_.Exception.Message;$result.stack=$_.ScriptStackTrace;$result.hresult=$_.Exception.HResult}
finally{
 if($null -ne $pres){try{$pres.Saved=-1;$pres.Close()}catch{};Release $pres;$pres=$null};foreach($o in $held){Release $o};$held.Clear()
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$result.cleanup='quit_owned_empty'}else{$result.cleanup='left_unowned_or_nonempty'}}catch{$result.cleanupError=$_.Exception.Message};Release $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();$deadline=(Get-Date).AddSeconds(15);do{$remaining=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$result.createdPids -contains $_.Id}|Select-Object -ExpandProperty Id);if(!$remaining.Count){break};Start-Sleep -Milliseconds 200}while((Get-Date)-lt $deadline)
 $result.remainingOwnedPids=$remaining;$result.baselineAfter=Hash $baselinePath;$result.ended=(Get-Date).ToString('o');if($remaining.Count -or $result.baselineAfter -ne $result.baselineBefore){$result.success=$false};Json (Join-Path $out 'native-result.json') $result
}
if($result.success){exit 0}else{Write-Error ($result.error|Out-String);exit 5}
