Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
function PackageXml($zip,$name){$e=$zip.GetEntry($name);if($null -eq $e){throw ('Missing package part '+$name)};$r=[IO.StreamReader]::new($e.Open());try{$doc=New-Object Xml.XmlDocument;$doc.XmlResolver=$null;$doc.LoadXml($r.ReadToEnd());return $doc}finally{$r.Dispose()}}
function PackageWalk($node,$parent,$slide,$part,$objects){
 foreach($child in $node.ChildNodes){
  if($child.LocalName -notin @('sp','grpSp','graphicFrame','pic','cxnSp')){continue}
  $nv=$child.SelectSingleNode("./*[1]/*[local-name()='cNvPr']");if($null -eq $nv){continue};$id=[int]$nv.GetAttribute('id');$name=$nv.GetAttribute('name')
  $existing=@($objects|Where-Object {$_.slide_id -eq $slide.id -and $_.physical_id -eq $id})
  if($existing.Count -eq 1){$rec=$existing[0];$rec.parent=$parent;$rec.com_name=$rec.name;$rec.name=$name;$rec.part_uri=$part;$rec.physical_source='COM+OOXML';$rec.com_shape_id=$rec.physical_id}
  elseif($existing.Count -eq 0){
   $x=$child.SelectSingleNode("./*[local-name()='grpSpPr']/*[local-name()='xfrm']");$off=$null;$ext=$null;if($null -ne $x){$off=$x.SelectSingleNode("*[local-name()='off']");$ext=$x.SelectSingleNode("*[local-name()='ext']")}
   $rec=[ordered]@{slide_index=$slide.index;slide_id=$slide.id;slide_tag=$slide.tag;parent=$parent;physical_id=$id;com_shape_id=$null;physical_source='OOXML supplemental';part_uri=$part;name=$name;type=6;logical_tag='';uuid_tag='';custom_uuid=$nv.GetAttribute('descr');x=if($off){[double]$off.GetAttribute('x')/12700}else{$null};y=if($off){[double]$off.GetAttribute('y')/12700}else{$null};w=if($ext){[double]$ext.GetAttribute('cx')/12700}else{$null};h=if($ext){[double]$ext.GetAttribute('cy')/12700}else{$null};rotation=0;z_order=$null;text='';table=$null;chart=$null;coordinate_source='OOXML parent-space, not used for identity'}
   if($child.LocalName -ne 'grpSp'){throw ('Unexpected COM coverage gap: '+$name)};[void]$objects.Add($rec)
  }else{throw 'Duplicate physical IDs in snapshot'}
  if($child.LocalName -eq 'grpSp'){PackageWalk $child $name $slide $part $objects}
 }
}
function AugmentPackage($snapshot,$file){
 $zip=[IO.Compression.ZipFile]::OpenRead($file)
 try{
  $pres=PackageXml $zip 'ppt/presentation.xml';$rels=PackageXml $zip 'ppt/_rels/presentation.xml.rels';$map=@{}
  foreach($r in $rels.SelectNodes("/*[local-name()='Relationships']/*[local-name()='Relationship']")){if($r.GetAttribute('TargetMode') -ne 'External'){$uri=[Uri]::new([Uri]'file:///ppt/presentation.xml',$r.GetAttribute('Target'));$map[$r.GetAttribute('Id')]=$uri.AbsolutePath.TrimStart('/')}}
  $rows=New-Object Collections.ArrayList;foreach($r in $snapshot.objects){[void]$rows.Add($r)};$snapshot.com_recursive_count=$rows.Count
  foreach($sl in $pres.SelectNodes("//*[local-name()='sldIdLst']/*[local-name()='sldId']")){
   $sid=[int]$sl.GetAttribute('id');$rid=$sl.GetAttribute('id','http://schemas.openxmlformats.org/officeDocument/2006/relationships');$part=$map[$rid];$slide=@($snapshot.slides|Where-Object {$_.id -eq $sid})[0]
   $doc=PackageXml $zip $part;$tree=$doc.SelectSingleNode("//*[local-name()='cSld']/*[local-name()='spTree']");PackageWalk $tree $null $slide $part $rows
  }
  $snapshot.objects=@($rows.ToArray());$snapshot.recursive_count=$rows.Count;$snapshot.supplemented_group_count=$rows.Count-$snapshot.com_recursive_count;return $snapshot
 }finally{$zip.Dispose()}
}
