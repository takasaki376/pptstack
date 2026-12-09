function ReuseRelease($x){if($null -ne $x -and [Runtime.InteropServices.Marshal]::IsComObject($x)){[void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)}}
function ReuseShapes($items,$parent,$records){
 for($i=1;$i -le $items.Count;$i++){
  $s=$items.Item($i);$v=[ordered]@{name=[string]$s.Name;type=[int]$s.Type;parent=$parent;x=[double]$s.Left;y=[double]$s.Top;w=[double]$s.Width;h=[double]$s.Height;rotation=[double]$s.Rotation;z=[int]$s.ZOrderPosition;text=$null;font=$null;table=$null;chart=$null;smartart=$null;connector=$null;links=$null;crop=$null;media=$null}
  if($s.HasTextFrame -eq -1){$t=$s.TextFrame.TextRange;$v.text=([string]$t.Text).Replace("`r","`n");$v.font=[ordered]@{name=[string]$t.Font.Name;size=[double]$t.Font.Size;bold=[int]$t.Font.Bold;italic=[int]$t.Font.Italic;color=[int]$t.Font.Color.RGB};ReuseRelease $t}
  if($s.HasTable -eq -1){$table=$s.Table;$rows=@();for($a=1;$a -le $table.Rows.Count;$a++){$row=@();for($b=1;$b -le $table.Columns.Count;$b++){$row+=[string]$table.Cell($a,$b).Shape.TextFrame.TextRange.Text};$rows+=,@($row)};$v.table=$rows;ReuseRelease $table}
  if($s.HasChart -eq -1){$chart=$s.Chart;$series=@();for($j=1;$j -le $chart.SeriesCollection().Count;$j++){$seriesItem=$chart.SeriesCollection().Item($j);$series+=,[ordered]@{name=[string]$seriesItem.Name;values=@($seriesItem.Values);categories=@($seriesItem.XValues)};ReuseRelease $seriesItem};$v.chart=[ordered]@{type=[int]$chart.ChartType;series=$series};ReuseRelease $chart}
  if($s.HasSmartArt -eq -1){$art=$s.SmartArt;$nodes=@();for($j=1;$j -le $art.AllNodes.Count;$j++){$n=$art.AllNodes.Item($j);$nodes+=,[ordered]@{text=[string]$n.TextFrame2.TextRange.Text;level=[int]$n.Level};ReuseRelease $n};$v.smartart=$nodes;ReuseRelease $art}
  if($s.Connector -eq -1){$c=$s.ConnectorFormat;$v.connector=[ordered]@{begin_connected=[int]$c.BeginConnected;end_connected=[int]$c.EndConnected;begin_name=if($c.BeginConnected){[string]$c.BeginConnectedShape.Name}else{$null};end_name=if($c.EndConnected){[string]$c.EndConnectedShape.Name}else{$null};begin_site=[int]$c.BeginConnectionSite;end_site=[int]$c.EndConnectionSite};ReuseRelease $c}
  $h=$null;try{$h=$s.ActionSettings(1).Hyperlink;if($h.Address -or $h.SubAddress){$v.links=[ordered]@{address=[string]$h.Address;subaddress=[string]$h.SubAddress}}}catch{if($s.Name -in @('EXTERNAL_LINK','INTERNAL_LINK')){throw};$v.action_settings='unsupported_for_shape_kind; XML relationships inventoried separately'}finally{ReuseRelease $h}
  if($s.Type -eq 13 -or $s.Name -eq 'VECTOR'){$v.crop=[ordered]@{left=[double]$s.PictureFormat.CropLeft;right=[double]$s.PictureFormat.CropRight;top=[double]$s.PictureFormat.CropTop;bottom=[double]$s.PictureFormat.CropBottom}}
  if($s.Type -eq 16){$v.media=[ordered]@{type=[int]$s.MediaType;length_ms=[int]$s.MediaFormat.Length;play_on_entry=[int]$s.AnimationSettings.PlaySettings.PlayOnEntry;loop=[int]$s.AnimationSettings.PlaySettings.LoopUntilStopped}}
  [void]$records.Add($v);if($s.Type -eq 6){ReuseShapes $s.GroupItems ([string]$s.Name) $records};ReuseRelease $s
 }
}
function ReuseSnapshot($d){
 $rows=@();for($i=1;$i -le $d.Slides.Count;$i++){
  $s=$d.Slides.Item($i);$objects=New-Object Collections.ArrayList;ReuseShapes $s.Shapes $null $objects;$notes='';for($j=1;$j -le $s.NotesPage.Shapes.Count;$j++){$n=$s.NotesPage.Shapes.Item($j);if($n.Type -eq 14 -and $n.PlaceholderFormat.Type -eq 2){$notes=([string]$n.TextFrame.TextRange.Text).Replace("`r","`n")};ReuseRelease $n}
  $effects=@();for($j=1;$j -le $s.TimeLine.MainSequence.Count;$j++){$e=$s.TimeLine.MainSequence.Item($j);$effects+=,[ordered]@{target=[string]$e.Shape.Name;effect=[int]$e.EffectType;trigger=[int]$e.Timing.TriggerType;duration=[double]$e.Timing.Duration};ReuseRelease $e}
  $rows+=,[ordered]@{index=$i;slide_id=[int]$s.SlideID;name=[string]$s.Name;design=[string]$s.Design.Name;layout=[string]$s.CustomLayout.Name;follow_background=[int]$s.FollowMasterBackground;display_master=[int]$s.DisplayMasterShapes;notes=$notes;objects=@($objects.ToArray());effects=$effects};ReuseRelease $s
 };return [ordered]@{width=[double]$d.PageSetup.SlideWidth;height=[double]$d.PageSetup.SlideHeight;design_count=[int]$d.Designs.Count;slides=$rows}
}
