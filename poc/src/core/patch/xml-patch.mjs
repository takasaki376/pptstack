import {parse,serialize,descendants,child,canonical,text} from '../snapshots/xml.mjs';
export function patchParts(pkg,patch){
 const docs=new Map();
 for(const row of patch){
  if(!pkg.parts[row.origin.part])throw Error('Missing patch part');
  if(!docs.has(row.origin.part))docs.set(row.origin.part,parse(pkg.parts[row.origin.part]));
  const doc=docs.get(row.origin.part);
  const nodes=['sp','grpSp','graphicFrame','pic','cxnSp'].flatMap(type=>descendants(doc,type));
  const candidates=nodes.filter(n=>descendants(n,'cNvPr')[0]?.a.descr?.toLowerCase()==='uuid='+row.id.slice(5));
  if(!row.id.startsWith('uuid:')||candidates.length!==1)throw Error('Patch requires one verified UUID');
  const node=candidates[0],nv=descendants(node,'cNvPr')[0];
  if(nv.a.id!==row.origin.physical_id)throw Error('Physical identity changed');
  if(row.attribute==='name')nv.a.name=row.after;
  else if(row.attribute==='text'){
   const body=child(node,'txBody'),ts=descendants(body,'t'),runs=descendants(body,'r');
   const styles=new Set(runs.map(r=>JSON.stringify(canonical(child(r,'rPr')))));
   if(descendants(body,'p').length!==1||descendants(body,'br').length||descendants(body,'fld').length||!ts.length||styles.size!==1||runs.length!==ts.length)throw Error('Non-uniform or multi-paragraph text patch unsupported');
   // Keep every run and its formatting. Only uniform visible styles can be resegmented.
   let offset=0;for(const [i,t]of ts.entries()){const length=i===ts.length-1?row.after.length-offset:text(t).length;t.c=[row.after.slice(offset,offset+length)];offset+=length;}
  }else{
   const xf=child(child(node,'spPr')??child(node,'grpSpPr'),'xfrm')??child(node,'xfrm');if(!xf)throw Error('Transform unavailable');
   if(row.attribute==='rotation')xf.a.rot=String(row.after);
   else{const axis={x:['off','x'],y:['off','y'],w:['ext','cx'],h:['ext','cy']}[row.attribute];if(!axis)throw Error('Unsupported XML attribute');const a=child(xf,axis[0]);if(!a)throw Error('Missing transform axis');a.a[axis[1]]=String(row.after);}
  }
 }
 return Object.fromEntries([...docs].map(([part,node])=>[part,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+serialize(node)]));
}
