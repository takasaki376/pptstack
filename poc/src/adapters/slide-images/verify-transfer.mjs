import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import zlib from 'node:zlib';
// PoC08 R08 transfer verification (strengthened):
//  - exactly one object per slide, named SLIDE_IMAGE_*, type=13 (picture)
//  - picture bounds inside slide, aspect ~= slide aspect
//  - moved right by user (dx > 0.5pt)
//  - embedded media bytes sha256 == source export PNG sha256 (per-slide binding via slide rels)
// usage: node verify-transfer.mjs <reviewDir> <specJson> <beforeSnap.json> <afterSnap.json> <outJson>
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const hashBuf=b=>crypto.createHash('sha256').update(b).digest('hex');
const hashFile=p=>hashBuf(fs.readFileSync(p));
const [reviewDir,specPath,beforePath,afterPath,outPath]=process.argv.slice(2);
if(!reviewDir)throw new Error('usage: verify-transfer.mjs <reviewDir> <specJson> <before> <after> <out>');
const spec=rd(specPath);
const before=rd(beforePath),after=rd(afterPath);
// ---- minimal zip reader (stored + deflate) ----
function zipEntries(pptx){
 const buf=fs.readFileSync(pptx);let eocd=-1;
 for(let i=buf.length-22;i>=Math.max(0,buf.length-22-65536);i--){if(buf.readUInt32LE(i)===0x06054b50){eocd=i;break}}
 if(eocd<0)throw new Error('zip EOCD not found: '+pptx);
 const count=buf.readUInt16LE(eocd+10);let off=buf.readUInt32LE(eocd+16);const meta={};
 for(let i=0;i<count;i++){
  if(buf.readUInt32LE(off)!==0x02014b50)throw new Error('bad central header');
  const method=buf.readUInt16LE(off+10),csize=buf.readUInt32LE(off+20),lho=buf.readUInt32LE(off+42);
  const nlen=buf.readUInt16LE(off+28),elen=buf.readUInt16LE(off+30),clen=buf.readUInt16LE(off+32);
  const name=buf.toString('utf8',off+46,off+46+nlen);
  meta[name]={method,csize,lho};off+=46+nlen+elen+clen;
 }
 const get=name=>{
  const e=meta[name];if(!e)return null;
  const lnlen=buf.readUInt16LE(e.lho+26),lelen=buf.readUInt16LE(e.lho+28);
  const start=e.lho+30+lnlen+lelen;const raw=buf.slice(start,start+e.csize);
  return e.method===8?zlib.inflateRawSync(raw):e.method===0?raw:null;
 };
 return {names:Object.keys(meta),get};
}
// slide index -> {mediaPath, sha256} of the embedded picture, bound via r:embed
function slideImageHash(zip,slideIdx){
 const sx=zip.get(`ppt/slides/slide${slideIdx}.xml`);if(!sx)return {error:'slide xml missing'};
 const xml=sx.toString('utf8');
 const emb=[...xml.matchAll(/<p:pic[\s\S]*?r:embed="(rId\d+)"/g)].map(m=>m[1]);
 if(emb.length!==1)return {error:`pic embeds=${emb.length}`};
 const rx=zip.get(`ppt/slides/_rels/slide${slideIdx}.xml.rels`);if(!rx)return {error:'rels missing'};
 const rels=rx.toString('utf8');
 const rel=[...rels.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]+)"/g)].find(m=>m[1]===emb[0]);
 if(!rel)return {error:'rel target missing'};
 let target=rel[2].replace(/\\/g,'/');
 if(target.startsWith('../'))target='ppt/'+target.slice(3);
 else if(!target.startsWith('ppt/'))target='ppt/slides/'+target;
 const data=zip.get(target);if(!data)return {error:'media missing '+target};
 return {media:target,sha256:hashBuf(data)};
}
// ---- before map ----
const bMap={};
for(const g of before)for(const sl of g.slides){
 const pics=(sl.objects||[]).filter(o=>o.name&&o.name.startsWith('SLIDE_IMAGE_'));
 if(pics.length===1)bMap[g.file+'#'+sl.index]={x:pics[0].x,y:pics[0].y,w:pics[0].w,h:pics[0].h,name:pics[0].name};
}
// spec: file -> items by page
const specByFile={};
for(const g of spec.groups){specByFile[g.file]=g;}
const eps=1e-6;
const rows=[];let moved=0,same=0,bad=0,total=0;
for(const g of after){
 const sg=specByFile[g.file];
 const zip=zipEntries(path.join(reviewDir,g.file));
 for(const sl of g.slides){
  total++;
  const key=g.file+'#'+sl.index;const checks={};let ok=true;
  const objs=sl.objects||[];
  checks.single_object=objs.length===1;if(!checks.single_object)ok=false;
  const pics=objs.filter(o=>o.name&&o.name.startsWith('SLIDE_IMAGE_'));
  checks.single_picture=objs.length===1&&pics.length===1&&pics[0].type===13;
  if(!checks.single_picture)ok=false;
  const b=bMap[key];
  if(!b){checks.before='missing';ok=false}
  let p=null;
  if(pics.length===1){
   p=pics[0];const W=+g.width,H=+g.height;
   checks.bounds=p.x>=-0.01&&p.y>=-0.01&&p.x+p.w<=W+0.01&&p.y+p.h<=H+0.01;
   if(!checks.bounds)ok=false;
   const picAspect=p.w/p.h,slideAspect=W/H;
   checks.aspect=Math.abs(picAspect/slideAspect-1)<=0.02;
   if(!checks.aspect)ok=false;
   const dx=p.x-b.x;
   checks.moved=dx>0.5;if(checks.moved)moved++;else same++;
   if(!checks.moved)ok=false;
   // per-slide image bytes binding
   const item=(sg?.items||[]).find(it=>it.page===sl.index);
   const expectedName=item?.picture_name;
   checks.name_match=p.name===expectedName;
   if(!checks.name_match)ok=false;
   const ih=slideImageHash(zip,sl.index);
   if(ih.error){checks.image_hash='error:'+ih.error;ok=false}
   else{
    checks.media=ih.media;
    const exp=item?hashFile(item.png):null;
    checks.image_hash=ih.sha256===exp;
    if(!checks.image_hash)ok=false;
   }
  }else{checks.moved='no-picture';ok=false}
  if(!ok)bad++;
  rows.push({key,slide_index:sl.index,ok,checks,x_after:p?+p.x.toFixed(2):null,dx:p&&b?+(p.x-b.x).toFixed(2):null,objects:objs.length});
 }
}
const result={generated_at:new Date().toISOString(),files:after.length,slides:total,moved,same,bad,rows,pass:bad===0};
fs.writeFileSync(outPath,JSON.stringify(result,null,2));
console.log(JSON.stringify({files:after.length,slides:total,moved,same,bad,pass:result.pass}));
process.exit(result.pass?0:1);
