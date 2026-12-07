param(
 [ValidateSet('metadata','render','inspect')][string]$Action='metadata',
 [string]$InputFile,[string]$OutputFile,[string]$EvidenceDirectory,[string]$ResponseFile,
 [switch]$InterruptAfterFirstSlide,[switch]$SimulateHang
)
$ErrorActionPreference='Stop'
$utf8=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=$utf8
function Write-JsonFile($file,$value){[IO.File]::WriteAllText($file,($value|ConvertTo-Json -Depth 40),$utf8)}
function Release-Com($value){if($null -ne $value -and [Runtime.InteropServices.Marshal]::IsComObject($value)){[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($value)}}
function Color-Number([string]$hex){return [Convert]::ToInt32($hex.Substring(0,2),16)+256*[Convert]::ToInt32($hex.Substring(2,2),16)+65536*[Convert]::ToInt32($hex.Substring(4,2),16)}
function Normalize-Text([string]$text){return $text.Replace("`r`n","`n").Replace("`r","`n").Replace([string][char]11,"`n").TrimEnd([char[]]"`r`n")}
function Set-Text($shape,[string]$text,[double]$size,[string]$color,[bool]$tableCell=$false){
 if(!$tableCell){$shape.TextFrame.WordWrap=-1;$shape.TextFrame.AutoSize=0}
 $shape.TextFrame.MarginLeft=8;$shape.TextFrame.MarginRight=8;$shape.TextFrame.MarginTop=4;$shape.TextFrame.MarginBottom=4
 $range=$shape.TextFrame.TextRange;$range.Text=$text;$range.Font.Name='Yu Gothic';$range.Font.Size=$size;$range.Font.Color.RGB=Color-Number $color
 $range.ParagraphFormat.SpaceAfter=0;Release-Com $range
}
function Snapshot($deck){
 $items=@();for($s=1;$s -le $deck.Slides.Count;$s++){$slide=$deck.Slides.Item($s);$shapes=@();for($n=1;$n -le $slide.Shapes.Count;$n++){$shape=$slide.Shapes.Item($n);$obj=[ordered]@{id=[string]$shape.Name;native_type=[int]$shape.Type;x=[Math]::Round($shape.Left,3);y=[Math]::Round($shape.Top,3);w=[Math]::Round($shape.Width,3);h=[Math]::Round($shape.Height,3);text='';rows=$null};if($shape.HasTable -eq -1){$table=$shape.Table;$rows=@();for($r=1;$r -le $table.Rows.Count;$r++){$row=@();for($c=1;$c -le $table.Columns.Count;$c++){$cell=$table.Cell($r,$c);$row+=Normalize-Text $cell.Shape.TextFrame.TextRange.Text;Release-Com $cell};$rows+=,@($row)};$obj.rows=@($rows);Release-Com $table}else{if($shape.HasTextFrame -eq -1){$obj.text=Normalize-Text $shape.TextFrame.TextRange.Text}};$shapes+=,$obj;Release-Com $shape};$items+=,[ordered]@{id=[string]$slide.Name;physical_id=[int]$slide.SlideID;shapes=@($shapes)};Release-Com $slide};return [ordered]@{slides=@($items)}
}
if($Action -eq 'metadata'){$p=Get-ItemProperty -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration';$v=[ordered]@{powershell=$PSVersionTable.PSVersion.ToString();office_version=$p.VersionToReport;office_platform=$p.Platform;current_powerpoint_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id);com_api='PowerPoint.Application';no_app_started=$true};Write-JsonFile $ResponseFile $v;exit 0}
if($SimulateHang){Start-Sleep -Seconds 20;exit 0}
$app=$null;$deck=$null;$owned=$false;$closed=$false;$openedReadOnly=$null
$before=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
$result=[ordered]@{success=$false;action=$Action;before_powerpoint_pids=$before;owned_process_ids=@();cleanup='not_started';error=$null;repair_prompt='manual_confirmation_required';normal_ui_edit='manual_confirmation_required'}
try {
 if($before.Count -gt 0){throw 'PowerPoint is already running; refusing to attach to user processes. Close it or use a separate session before this PoC.'}
 $app=New-Object -ComObject PowerPoint.Application;$app.Visible=-1;$app.DisplayAlerts=2
 $created=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Where-Object {$before -notcontains $_.Id}|Select-Object -ExpandProperty Id)
 $owned=$created.Count -eq 1;$result.owned_process_ids=$created;$result.application_version=[string]$app.Version
 Write-JsonFile (Join-Path $EvidenceDirectory 'process-lease.json') ([ordered]@{before_pids=$before;created_pids=$created;owned=$owned;owned_presentation=$OutputFile})
 if(!$owned){throw 'Could not prove ownership of exactly one PowerPoint process'}
 if($Action -eq 'inspect'){$deck=$app.Presentations.Open($InputFile,-1,0,0);$openedReadOnly=$true;$result.after=Snapshot $deck;$result.success=$true}
 else {
  $design=[IO.File]::ReadAllText($InputFile,$utf8)|ConvertFrom-Json
  $deck=$app.Presentations.Add(-1);$deck.PageSetup.SlideWidth=$design.page.width;$deck.PageSetup.SlideHeight=$design.page.height
  $index=0;foreach($spec in $design.slides){$index++;$result.stage='slide '+$spec.id;$slide=$deck.Slides.Add($index,12);$slide.Name=$spec.id
   foreach($s in $spec.shapes){
    $result.stage='shape '+$s.id+' '+$s.kind
    if($s.kind -eq 'text'){$shape=$slide.Shapes.AddTextbox(1,$s.x,$s.y,$s.w,$s.h);Set-Text $shape $s.text $s.size $s.color}
    elseif($s.kind -eq 'table'){$shape=$slide.Shapes.AddTable($s.rows.Count,$s.rows[0].Count,$s.x,$s.y,$s.w,$s.h);$table=$shape.Table;for($r=1;$r -le $s.rows.Count;$r++){for($c=1;$c -le $s.rows[0].Count;$c++){$cell=$table.Cell($r,$c);Set-Text $cell.Shape ([string]$s.rows[$r-1][$c-1]) $s.size $s.color $true;$bg='F7F9FC';if($r -eq 1){$bg='E8F0F8'};$cell.Shape.Fill.ForeColor.RGB=Color-Number $bg;Release-Com $cell}};Release-Com $table}
    else {$kind=1;if($s.kind -eq 'arrow'){$kind=33};$shape=$slide.Shapes.AddShape($kind,$s.x,$s.y,$s.w,$s.h);$shape.Fill.ForeColor.RGB=Color-Number $s.fill;$shape.Line.Visible=0;if($s.text){Set-Text $shape $s.text $s.size $s.color}}
    if($s.kind -eq 'text'){$shape.TextFrame.AutoSize=0;$shape.Width=$s.w;$shape.Height=$s.h}
    $shape.Name=$s.id;[void]$shape.Tags.Add('LOGICAL_ID',$s.id);Release-Com $shape
   };Release-Com $slide
   if($InterruptAfterFirstSlide){$deck.SaveAs((Join-Path $EvidenceDirectory 'partial.pptx'),24);$result.partial=Snapshot $deck;$result.interrupted=$true;throw 'Injected interruption after first slide; completed design checkpoint preserved'}
  }
  # Exercise native object editing and restore before saving; this is not a normal UI human check.
  $first=$deck.Slides.Item(1).Shapes.Item('cover.title');$original=$first.TextFrame.TextRange.Text;$first.TextFrame.TextRange.Text=$original+' [native edit probe]';$first.TextFrame.TextRange.Text=$original;Release-Com $first
  $result.native_edit_probe_restored=$true;$result.before=Snapshot $deck;$deck.SaveAs($OutputFile,24);$deck.Close();Release-Com $deck;$deck=$null
  $deck=$app.Presentations.Open($OutputFile,-1,0,0);$openedReadOnly=$true;$result.after=Snapshot $deck
  $images=@();for($s=1;$s -le $deck.Slides.Count;$s++){$slide=$deck.Slides.Item($s);$image=Join-Path $EvidenceDirectory ('slide-'+$s+'.png');$slide.Export($image,'PNG',1920,1080);$images+=$image;Release-Com $slide};$result.images=$images;$result.reopen_succeeded=$true;$result.success=$true
 }
}catch{$result.error=$_.Exception.Message;$result.hresult=$_.Exception.HResult;$result.script_stack=$_.ScriptStackTrace;$result.invocation_position=$_.InvocationInfo.PositionMessage}
finally {
 if($owned){try{$process=Get-Process -Id $result.owned_process_ids[0] -ErrorAction Stop;$result.powerpoint_peak_working_set_bytes=$process.PeakWorkingSet64;$result.powerpoint_working_set_bytes=$process.WorkingSet64}catch{$result.powerpoint_peak_working_set_bytes=$null;$result.memory_reason=$_.Exception.Message}}
 if($null -ne $deck){try{if($owned){$deck.Saved=-1};$deck.Close();Release-Com $deck;$deck=$null}catch{$result.close_error=$_.Exception.Message}}
 if($null -ne $app){try{if($owned -and $app.Presentations.Count -eq 0){$app.Quit();$closed=$true;$result.cleanup='quit_owned_empty_application'}else{$result.cleanup='left_open_to_preserve_non_owned_documents'}}catch{$result.cleanup='quit_failed';$result.cleanup_error=$_.Exception.Message};Release-Com $app;$app=$null}
 [GC]::Collect();[GC]::WaitForPendingFinalizers();[GC]::Collect()
 $result.after_powerpoint_pids=@(Get-Process POWERPNT -ErrorAction SilentlyContinue|Select-Object -ExpandProperty Id)
 if($ResponseFile){Write-JsonFile $ResponseFile $result}
}
if($result.success){exit 0}else{exit 5}
