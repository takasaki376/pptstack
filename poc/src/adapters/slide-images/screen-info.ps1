Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.Screen]::AllScreens | ForEach-Object { Write-Output ($_.DeviceName+' '+$_.Bounds.Width+'x'+$_.Bounds.Height+' primary='+$_.Primary) }
Add-Type -AssemblyName System.Drawing
$b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds
Write-Output ("bounds="+$b.Width+"x"+$b.Height+" @"+$b.X+","+$b.Y)
