param([string]$InputFile,[string]$OutputFile)
$ErrorActionPreference='Stop';Add-Type -AssemblyName System.IO.Compression.FileSystem;Add-Type -AssemblyName System.IO.Compression
if(Test-Path -LiteralPath $OutputFile){throw 'Preserve workbook extraction'}
$zip=[IO.Compression.ZipFile]::OpenRead([IO.Path]::GetFullPath($InputFile));$books=@()
try{foreach($e in $zip.Entries|Where-Object {$_.FullName -match '^ppt/embeddings/.*\.xlsx$'}){
 $memory=New-Object IO.MemoryStream;$stream=$e.Open();try{$stream.CopyTo($memory)}finally{$stream.Dispose()};$memory.Position=0;$book=New-Object IO.Compression.ZipArchive($memory,[IO.Compression.ZipArchiveMode]::Read,$false)
 try{$parts=[ordered]@{};foreach($p in $book.Entries|Where-Object {$_.FullName -match '\.xml$'}){$reader=New-Object IO.StreamReader($p.Open());try{$parts[$p.FullName]=$reader.ReadToEnd()}finally{$reader.Dispose()}};$books+=,[ordered]@{embedded_part=$e.FullName;parts=$parts}}finally{$book.Dispose();$memory.Dispose()}
}}finally{$zip.Dispose()}
[IO.File]::WriteAllText([IO.Path]::GetFullPath($OutputFile),(@{source=[IO.Path]::GetFullPath($InputFile);books=$books}|ConvertTo-Json -Depth 12),(New-Object Text.UTF8Encoding($false)))
