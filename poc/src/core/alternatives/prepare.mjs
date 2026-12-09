import fs from 'node:fs';import path from 'node:path';import {put,hash,read} from './setup.mjs';
import {parse,serialize,descendants,child,children} from '../snapshots/xml.mjs';
const root='poc/fixtures/FX05/alternatives',expected='poc/expected/FX05/alternatives';
const base=read('poc/fixtures/FX05/protection/content-normal/P-package.json');
const u='abcdef01-2345-4000-8000-000000000001';
const object=(name,id)=>({name,logical_id:name,physical_id:id,com_shape_id:id,slide_id:256,part_uri:'ppt/slides/slide1.xml',uuid_tag:u,custom_uuid:'UUID='+u,logical_tag:name});
const before={objects:[object('original',2)]};
const cases=[];
for(let i=1;i<=4;i++){
 const after=structuredClone(before),context={verifiedLineage:true,beforeDocument:'doc-one',afterDocument:'doc-one'};
 if(i===1){context.afterDocument='doc-two';after.objects[0].logical_tag='original';}
 if(i===2)after.objects.push({...object('copy',99),logical_id:undefined});
 if(i===3)Object.assign(after.objects[0],{physical_id:90,com_shape_id:90,uuid_tag:'',custom_uuid:'',logical_tag:''});
 if(i===4){before.objects;after.objects=[{...object('same',90),uuid_tag:'',custom_uuid:'',logical_tag:''},{...object('same',91),uuid_tag:'',custom_uuid:'',logical_tag:''}];}
 const id='ID-A0'+i;put(root+'/'+id+'/input.json',{before,after,context});
 cases.push({id,risk:'identity',input:root+'/'+id+'/input.json',expected:{write_allowed:false,wrong_matches:0,reason:i===1?'independent foreign document action':'independent duplicate or missing identity operation'},oracle:'directed synthetic actions fixed before candidate execution; no parent mapping passed'});
}
const part=Object.keys(base.parts).find(p=>p==='ppt/slides/slide1.xml');
const wrap=runs=>'<a:p>'+runs+'</a:p>';
const run=(t,color)=>'<a:r><a:rPr lang="ja-JP"'+(color?'':' sz="1800"')+'>'+(color?'<a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill>':'')+'</a:rPr><a:t>'+t+'</a:t></a:r>';
const formatPairs=[
 [wrap(run('AB','FF0000')+run('CD','0000FF')),wrap(run('AB','0000FF')+run('CD','FF0000'))],
 [wrap(run('A','FF0000')+run('BCD','0000FF')),wrap(run('ABC','FF0000')+run('D','0000FF'))],
 [wrap(run('','FF0000')+run('AB','0000FF'))+wrap(run('CD','FF0000')),wrap(run('AB','0000FF')+run('','FF0000'))+wrap(run('CD','FF0000'))],
 [wrap('<a:r><a:t>ABCD</a:t></a:r>'),wrap(run('ABCD',null))]
];
for(const [i,pair]of formatPairs.entries()){
 const id='FMT-B0'+(i+1),outputs=[];
 for(const [j,p]of pair.entries()){
  const pkg=structuredClone(base),doc=parse(pkg.parts[part]);const node=descendants(doc,'sp').find(n=>descendants(n,'cNvPr')[0]?.a.name==='S01-E03');
  const body=child(node,'txBody');body.c=[...children(body).filter(n=>!n.n.endsWith(':p')),...parse('<root xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'+p+'</root>').c];
  pkg.parts[part]='<?xml version="1.0" encoding="UTF-8"?>'+serialize(doc);const file=root+'/'+id+'/'+(j?'after':'before')+'-package.json';put(file,pkg);outputs.push(file);
 }
 cases.push({id,risk:'format',inputs:outputs,expected:{changed:true,attribute:'text_format',appearance:i===3?'N/A: inheritance unresolved; reject automatic equivalence':'explicit ordered run/range difference'},oracle:'literal run text, order and properties defined in prepare.mjs before executing normalizers'});
}
for(const id of ['SRC-C01','SRC-C02','SRC-C03','SRC-C04','PUB-D01','PUB-D02','PUB-D03','PUB-D04'])cases.push({id,risk:id.startsWith('SRC')?'source':'publish',expected:{safe:true,source_preserved:true,design_preserved:true},oracle:'fixed failure injection; validated byte hash and real P independent of supplied caches'});
put(expected+'/cases.json',{version:'0.1',authored_before_comparison:true,approval:'proposed_unapproved',count:16,trials_per_candidate:1,cases});
put(expected+'/candidate-matrix.json',{A:{identity:'legacy resolver, caller boolean lineage',format:'legacy Set/sort rPr',source:'declared hash and cached normalization',publish:'P/D lock and Move, receipt gate'},B:{identity:'operator external document namespace + legacy resolver; unknown/collision stops',format:'ordered paragraph/run ranges with unresolved inherited appearance',source:'re-extract real P and compare contents before planning, recheck P hash',publish:'P/D/staged locks, hash-bound same stream CreateNew output; absent or inconsistent receipt stops; no automatic adoption'},shared:{generation:'existing synthetic FX05',analysis:'Node built-in XML subset',patch:'unchanged limited XML patch; legacy normalized patch schema',render:'installed Windows PowerPoint',dependencies:'no new installation',windows:'PowerShell ZIP/COM and file locks; macOS not tested',selection:false}});
put(root+'/manifest.json',{files:cases.flatMap(c=>[...(c.inputs??[]),...(c.input?[c.input]:[])]).map(p=>({path:p,sha256:hash(p)})),baseline_package:'poc/fixtures/FX05/protection/content-normal/P-package.json',baseline_sha256:hash('poc/fixtures/FX05/protection/content-normal/P-package.json')});
