param([string]$SpecFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop'
$utf8=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=$utf8
$spec=[IO.File]::ReadAllText($SpecFile,$utf8)|ConvertFrom-Json
function Release($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($x)}}
function Color([string]$x){return [Convert]::ToInt32($x.Substring(0,2),16)+256*[Convert]::ToInt32($x.Substring(2,2),16)+65536*[Convert]::ToInt32($x.Substring(4,2),16)}
function Text($s,$name,$text,$size){$s.Name=$name;$s.TextFrame.TextRange.Text=$text;$s.TextFrame.TextRange.Font.Name='Yu Gothic';$s.TextFrame.TextRange.Font.Size=$size;$s.TextFrame.TextRange.Font.Color.ObjectThemeColor=1;$s.TextFrame.WordWrap=-1;$s.TextFrame.AutoSize=0;$s.TextFrame.MarginLeft=4;$s.TextFrame.MarginTop=2;return $s}
function Box($shapes,$name,$text,$x,$y,$w,$h,$size){$s=$shapes.AddTextbox(1,$x,$y,$w,$h);[void](Text $s $name $text $size);Release $s}
$app=$null;$deck=$null;$owned=$false;$result=[ordered]@{success=$false;files=@();stage='start'}
try{
 if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count){throw 'PowerPoint already running; refusing to attach'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2;$owned=$true
 foreach($t in $spec.templates){
  $result.stage='template '+$t.id
  $deck=$app.Presentations.Add(-1);$deck.PageSetup.SlideWidth=$t.width;$deck.PageSetup.SlideHeight=$t.height
  $w=[double]$t.width;$h=[double]$t.height
  [void]$deck.Designs.Add('FX02-'+$t.id+'-M2')
  for($mi=1;$mi -le 2;$mi++){
   $master=$deck.Designs.Item($mi).SlideMaster;$master.Name='FX02-'+$t.id+'-M'+$mi
   $ms=$spec.masters[$mi-1]
   $master.Theme.ThemeColorScheme.Colors(5).RGB=Color $ms.accent1
   $master.Theme.ThemeColorScheme.Colors(2).RGB=Color $ms.background
   foreach($k in @(1,2,3)){$master.Theme.ThemeFontScheme.MajorFont($k).Name='Yu Gothic';$master.Theme.ThemeFontScheme.MinorFont($k).Name='Yu Gothic'}
   while($master.Shapes.Count -gt 0){$master.Shapes.Item(1).Delete()}
   $master.Background.Fill.Solid();$master.Background.Fill.ForeColor.ObjectThemeColor=2
   $logo=$master.Shapes.AddShape(1,($w*0.03),12,110,28);$logo.Name='FIXED_LOGO';$logo.Fill.ForeColor.ObjectThemeColor=5;$logo.Line.Visible=0;[void](Text $logo 'FIXED_LOGO' ('FX02 '+$t.id+' M'+$mi) 14);$logo.TextFrame.TextRange.Font.Color.ObjectThemeColor=2;Release $logo
   Box $master.Shapes 'FIXED_FOOTER' ('synthetic / '+$t.id+' / master '+$mi) ($w*0.03) ($h-28) ($w*0.75) 24 12
   while($master.CustomLayouts.Count -gt 1){$master.CustomLayouts.Item($master.CustomLayouts.Count).Delete()}
   for($li=1;$li -le 3;$li++){
    if($li -eq 1){$layout=$master.CustomLayouts.Item(1)}else{$layout=$master.CustomLayouts.Add($li)}
    $layout.Name='FX02-'+$t.id+'-M'+$mi+'-L'+$li
    while($layout.Shapes.Count -gt 0){$layout.Shapes.Item(1).Delete()}
    $layout.DisplayMasterShapes=-1;$layout.FollowMasterBackground=-1
    if($li -ne 3){
     $tr=$spec.regions_normalized.title;$br=$spec.regions_normalized.body
     $title=$layout.Shapes.AddPlaceholder(1,($w*$tr[0]),($h*$tr[1]),($w*$tr[2]),($h*$tr[3]));[void](Text $title 'TITLE_REGION' 'Title region' 26);Release $title
     $body=$layout.Shapes.AddPlaceholder(2,($w*$br[0]),($h*$br[1]),($w*$br[2]),($h*$br[3]));[void](Text $body 'BODY_REGION' 'Body region' 20);Release $body
    }
    $slide=$deck.Slides.AddSlide($deck.Slides.Count+1,$layout);$slide.Name=$layout.Name
    if($li -eq 3){foreach($side in @('left','right')){$r=$spec.regions_normalized.$side;Box $slide.Shapes ('TITLE_'+$side.ToUpper()) ('Candidate '+$side+' / mapping required') ($w*$r[0]) ($h*$r[1]) ($w*$r[2]) ($h*$r[3]) 20};$br=$spec.regions_normalized.body;Box $slide.Shapes 'BODY_REGION' 'Body region' ($w*$br[0]) ($h*$br[1]) ($w*$br[2]) ($h*$br[3]) 20}
    # Page number is an explicit fixed native object for this six-layout fixture.
    Box $slide.Shapes 'FIXED_PAGE' ([string]$slide.SlideIndex) ($w-50) ($h-28) 40 24 12
    Release $slide;Release $layout
   }
   Release $master
  }
  $file=Join-Path $OutputDirectory ($t.id+'-seed.pptx');if(Test-Path -LiteralPath $file){throw 'seed already exists'}
  $deck.SaveAs($file,24);$result.files+=,$file;$deck.Close();Release $deck;$deck=$null
 }
 $result.success=$true
}catch{$result.error=$_.Exception.Message;$result.position=$_.InvocationInfo.PositionMessage}
finally{if($null -ne $deck){try{$deck.Saved=-1;$deck.Close()}catch{};Release $deck};if($null -ne $app){if($owned -and $app.Presentations.Count -eq 0){$app.Quit()};Release $app};[GC]::Collect();[GC]::WaitForPendingFinalizers();[IO.File]::WriteAllText((Join-Path $OutputDirectory 'seed-result.json'),($result|ConvertTo-Json -Depth 15),$utf8)}
if(!$result.success){exit 5}
