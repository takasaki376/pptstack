param([ValidateSet('contact','blank','erase')][string]$Action='contact',[string]$Catalog,[string]$InputPng,[Parameter(Mandatory=$true)][string]$Output)
$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Drawing
if($Action -eq 'contact'){
 if(Test-Path -LiteralPath $Output){throw 'Contact output collision'};$null=New-Item -ItemType Directory -Path $Output
 $items=Get-Content -LiteralPath $Catalog -Raw|ConvertFrom-Json;$font=[Drawing.Font]::new('Yu Gothic',18);$brush=[Drawing.SolidBrush]::new([Drawing.Color]::Black);$index=@()
 for($i=0;$i -lt $items.Count;$i+=4){$b=[Drawing.Bitmap]::new(1920,1160);$g=[Drawing.Graphics]::FromImage($b);$g.Clear([Drawing.Color]::White);$labels=@();for($j=0;$j -lt 4 -and ($i+$j) -lt $items.Count;$j++){$item=$items[$i+$j];$x=($j%2)*960;$y=[int][Math]::Floor($j/2)*580;$img=[Drawing.Image]::FromFile([IO.Path]::GetFullPath($item.path));$g.DrawString(([string]$item.label),$font,$brush,[single]($x+12),[single]($y+4));$g.DrawImage($img,[int]$x,[int]($y+40),960,540);$img.Dispose();$labels+=,[string]$item.label};$file=Join-Path $Output ('sheet-{0:D3}.png' -f ([int]($i/4)+1));$b.Save([IO.Path]::GetFullPath($file),[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$b.Dispose();$index+=,@{file=$file;labels=$labels}}
 $font.Dispose();$brush.Dispose();$index|ConvertTo-Json -Depth 6|Set-Content -LiteralPath (Join-Path $Output 'index.json') -Encoding utf8
}else{
 if(Test-Path -LiteralPath $Output){throw 'Image mutation output collision'};$original=[Drawing.Bitmap]::FromFile([IO.Path]::GetFullPath($InputPng));$b=[Drawing.Bitmap]::new($original);$original.Dispose();$g=[Drawing.Graphics]::FromImage($b)
 if($Action -eq 'blank'){$g.Clear([Drawing.Color]::White)}else{
  # Remove an actual dark glyph fragment in the main body ROI, not just metadata.
  $found=$false;for($x=850;$x -ge 210 -and !$found;$x--){for($y=220;$y -lt 300;$y++){$c=$b.GetPixel($x,$y);if($c.R -lt 80 -and $c.G -lt 80 -and $c.B -lt 80){$g.FillRectangle([Drawing.Brushes]::White,$x-2,$y-2,5,5);$found=$true;break}}};if(!$found){throw 'No body glyph found for mutation'}
 }
 $b.Save([IO.Path]::GetFullPath($Output),[Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$b.Dispose()
}
