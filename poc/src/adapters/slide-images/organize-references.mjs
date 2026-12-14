import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=process.cwd();
const raw='poc/work/PoC08/reference-capture';
const dst='poc/expected/PoC08/reference';
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const log=rd(path.join(root,raw,'capture-log.json'));
const env=rd(path.join(root,raw,'capture-env.json'));
const manPath=path.join(root,'poc/expected/PoC08/reference-manifest.json');
const man=JSON.parse(fs.readFileSync(manPath,'utf8'));
const byId={};for(const e of log)byId[e.id+'|'+e.phase]=e;
for(const c of man.cases){
 const id=c.id;const dir=path.join(root,dst,id);fs.mkdirSync(dir,{recursive:true});
 for(const [phase,prefix] of [['show','show'],['normal','normal']]){
  const e=byId[id+'|'+phase];if(!e)throw new Error('missing '+id+' '+phase);
  const files=phase==='show'
   ?[['show-full.png',e.id+'-show-full.png'],['show.png',e.id+'-show.png']]
   :[['normal-full.png',e.id+'-normal-full.png'],['normal-slide.png',e.id+'-normal-slide.png']];
  for(const [out,src] of files){
   const sp=path.join(root,raw,src),dp=path.join(dir,out);
   if(fs.existsSync(dp))throw new Error('Preserve '+dp);
   fs.copyFileSync(sp,dp);
  }
  if(phase==='show'){
   c.show_reference.sha256=hash(path.join(dir,'show.png'));
   c.show_reference.full_sha256=hash(path.join(dir,'show-full.png'));
   c.show_reference.status='captured';
   c.show_reference.detect=e.detect;
  }else{
   c.normal_reference.sha256=hash(path.join(dir,'normal-slide.png'));
   c.normal_reference.full_sha256=hash(path.join(dir,'normal-full.png'));
   c.normal_reference.crop_rect=e.detect.rect;
   c.normal_reference.detect=e.detect;
   c.normal_reference.status='captured';
  }
 }
}
man.environment.office_version=env.office_version;
man.environment.captured_at=env.captured_at;
man.environment.selection_sha256=hash(path.join(root,'poc/expected/PoC08/selection.json'));
fs.writeFileSync(manPath,JSON.stringify(man,null,2)+'\n');
console.log(JSON.stringify({organized:man.cases.length,office:env.office_version,captured_at:env.captured_at}));
