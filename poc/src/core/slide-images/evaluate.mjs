import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
// PoC08 evaluator: manifest completeness, PNG dims, image diff vs independent show reference,
// rep stability, extra-size checks. Writes image-results.json + coverage-results.json.
const root=process.cwd();
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const runId=process.argv[2];
if(!runId)throw new Error('usage: node evaluate.mjs <run-id> [expectedDir] [runDirAbs]');
const expDir=process.argv[3]?path.resolve(process.argv[3]):path.join(root,'poc/expected/PoC08');
const runDir=process.argv[4]?path.resolve(process.argv[4]):path.join(root,'poc/runs',runId,'PoC08');
const sel=rd(path.join(expDir,'selection.json'));
const cov=rd(path.join(expDir,'coverage.json'));
const refman=rd(path.join(expDir,'reference-manifest.json'));
const refById=Object.fromEntries(refman.cases.map(c=>[c.id,c]));
// ---- collect manifests ----
const batches=['rep1','rep2','rep3','extra960','extra2560'];
const files=[];const errors=[];
for(const b of batches){
 const mp=path.join(runDir,'exports',b,'manifest.json');
 if(!fs.existsSync(mp)){errors.push({batch:b,error:'manifest missing'});continue}
 const m=rd(mp);
 for(const f of m.files||[])files.push({...f,batch:b,abs:path.join(root,f.path)});
 for(const e of m.errors||[])errors.push({batch:b,...e});
}
// ---- expected set ----
const expFiles=[];
for(const c of sel.cases){
 for(const [b,tag,w] of [['rep1','main1920',1920],['rep2','main1920',1920],['rep3','main1920',1920],['extra960','w960',960],['extra2560','w2560',2560]]){
  const h=Math.round(w*c.slide_size_pt[1]/c.slide_size_pt[0]);
  expFiles.push({id:c.id,batch:b,tag,width:w,height:h,name:`${c.id}__${tag}__r1.png`});
 }
}
const keyCount=new Map();
for(const f of files){const k=`${f.batch}|${f.id}|${f.tag}|r${f.rep}`;keyCount.set(k,(keyCount.get(k)||0)+1)}
const byKey=new Map(files.map(f=>[`${f.batch}|${f.id}|${f.tag}|r${f.rep}`,f]));
const missing=[],mismatch=[],dupIds=[];
const seen=new Set();
for(const e of expFiles){
 const k=`${e.batch}|${e.id}|${e.tag}|r1`;
 const f=byKey.get(k);
 if(!f){missing.push(e);continue}
 if(f.width!==e.width||f.height_expected!==e.height)mismatch.push({exp:e,act:{w:f.width,h:f.height_expected}});
 const idHash=f.id+'|'+f.batch+'|'+f.tag+'|'+f.rep;
 if(seen.has(idHash))dupIds.push(idHash);seen.add(idHash);
}
for(const [k,c] of keyCount)if(c>1)dupIds.push(k+' x'+c);
const extraFiles=files.filter(f=>!expFiles.some(e=>`${e.batch}|${e.id}|${e.tag}|r1`===`${f.batch}|${f.id}|${f.tag}|r${f.rep}`));
// path sanity: manifest path must live under this run's exports/<batch>/ with the canonical filename
const badPaths=files.filter(f=>{
 const rel=(f.path||'').replace(/\\/g,'/');
 const base=rel.split('/').pop();
 const dir=rel.split('/').slice(-2,-1)[0];
 return base!==`${f.id}__${f.tag}__r${f.rep}.png`||dir!==f.batch||!rel.includes('/exports/');
}).map(f=>({batch:f.batch,id:f.id,tag:f.tag,path:f.path}));
// ---- PNG decode dims ----
function pngDims(p){
 const fd=fs.openSync(p,'r');const b=Buffer.alloc(24);fs.readSync(fd,b,0,24,0);fs.closeSync(fd);
 if(b.readUInt32BE(0)!==0x89504e47)return null;
 return {w:b.readUInt32BE(16),h:b.readUInt32BE(20)};
}
const dimResults=[];
for(const f of files){
 const e=expFiles.find(x=>x.batch===f.batch&&x.id===f.id&&x.tag===f.tag);
 if(!e)continue;
 if(!fs.existsSync(f.abs)){dimResults.push({id:f.id,batch:f.batch,tag:f.tag,pass:false,reason:'file missing on disk'});continue}
 const d=pngDims(f.abs);
 const actualHash=hash(f.abs);
 const dimOk=d&&d.w===e.width&&d.h===e.height;
 const hashOk=actualHash===f.sha256;
 dimResults.push({id:f.id,batch:f.batch,tag:f.tag,rep:f.rep,width_expected:e.width,height_expected:e.height,width_actual:d?d.w:null,height_actual:d?d.h:null,bytes:f.bytes,sha256:f.sha256,sha256_actual:actualHash,dim_pass:!!dimOk,hash_pass:hashOk,pass:!!(dimOk&&hashOk)});
}
// ---- image diff plan ----
const outDir=path.join(runDir,'image-results');fs.mkdirSync(outDir,{recursive:true});
const overlays=path.join(outDir,'overlays');fs.mkdirSync(overlays,{recursive:true});
const plan=[];const planMeta=[];
const canvasFor=(id,w,h)=>{
 const rc=refById[id].show_reference.detect.rect; // [x,y,w,h] native capture px
 return {w:rc[2],h:rc[3],note:`reference native ${rc[2]}x${rc[3]}`};
};
for(const c of sel.cases){
 const id=c.id;const [W,H]=c.slide_size_pt;
 const refP=path.join(expDir,path.relative('poc/expected/PoC08',refById[id].show_reference.path));
 // main reps vs show reference at reference native dims
 const cv=canvasFor(id,W,H);
 for(const b of ['rep1','rep2','rep3']){
  const f=files.find(x=>x.batch===b&&x.id===id&&x.tag==='main1920'&&x.rep===1);
  if(f&&fs.existsSync(f.abs)){
   const name=`${id}__rep${b.slice(3)}__vs_show`;
   plan.push({id:name,baseline:refP,candidate:f.abs,overlay:path.join(overlays,name+'.png'),width:cv.w,height:cv.h});
   planMeta.push({kind:'main_vs_show',id,batch:b,canvas:[cv.w,cv.h],ref_native:cv.note});
  }
 }
 // pairwise stability at export native dims
 const dims1920={w:1920,h:Math.round(1920*H/W)};
 for(const [a,b2] of [['rep1','rep2'],['rep1','rep3'],['rep2','rep3']]){
  const fa=files.find(x=>x.batch===a&&x.id===id&&x.tag==='main1920');
  const fb=files.find(x=>x.batch===b2&&x.id===id&&x.tag==='main1920');
  if(fa&&fb&&fs.existsSync(fa.abs)&&fs.existsSync(fb.abs)){
   const name=`${id}__${a}_vs_${b2}`;
   plan.push({id:name,baseline:fa.abs,candidate:fb.abs,overlay:path.join(overlays,name+'.png'),width:dims1920.w,height:dims1920.h});
   planMeta.push({kind:'stability',id,a,b:b2,canvas:[dims1920.w,dims1920.h]});
  }
 }
 // extra sizes vs show reference normalized to output dims
 for(const [b,tag,w] of [['extra960','w960',960],['extra2560','w2560',2560]]){
  const f=files.find(x=>x.batch===b&&x.id===id&&x.tag===tag);
  const h=Math.round(w*H/W);
  if(f&&fs.existsSync(f.abs)){
   const name=`${id}__${b}__vs_show`;
   plan.push({id:name,baseline:refP,candidate:f.abs,overlay:path.join(overlays,name+'.png'),width:w,height:h});
   planMeta.push({kind:'extra_vs_show',id,batch:b,canvas:[w,h],aux_upscale:w>cv.w});
  }
 }
}
fs.writeFileSync(path.join(outDir,'compare-plan.json'),JSON.stringify(planMeta,null,2));
fs.writeFileSync(path.join(outDir,'compare-plan-input.json'),JSON.stringify(plan,null,2));
console.log(JSON.stringify({files:files.length,expected:expFiles.length,missing:missing.length,mismatch:mismatch.length,dup:dupIds.length,plan:plan.length,errors:errors.length}));
fs.writeFileSync(path.join(outDir,'pre-checks.json'),JSON.stringify({missing,mismatch,dupIds,badPaths,extraFiles:extraFiles.map(f=>({batch:f.batch,id:f.id,tag:f.tag})),errors},null,2));
// stash dimResults for later merge
fs.writeFileSync(path.join(outDir,'dim-results.json'),JSON.stringify(dimResults,null,2));
