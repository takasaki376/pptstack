import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {ROOT,json,sha,readJson,inside} from '../../core/model.mjs';
// usage: node make-export-spec.mjs <run-id> [png|pdf|both] [out-subdir]
// out-subdir defaults to 'png'/'pdf'; use a new name (e.g. png-002) on re-run to preserve prior outputs.
// Builds PoC13 export/pdf specs from case-manifest + review dir of the given run.
const runId=process.argv[2];
const mode=process.argv[3]||'both';
const outSub=process.argv[4]||null;
if(!runId)throw new Error('usage: node make-export-spec.mjs <run-id> [png|pdf|both]');
const manifest=readJson(path.join(ROOT,'poc/expected/PoC13/case-manifest.json'));
const reviewDir=path.join(ROOT,'poc/work/PoC13',runId,'review');
if(!fs.existsSync(reviewDir))throw new Error('review dir missing: '+reviewDir);
const decks=[];
for(const s of ['A','B','C']){
 const [W,H]=manifest.sizes[s].slide_pt;
 for(const kind of ['editable','nobadge']){
  const file=`review-${s}-${kind}.pptx`;
  const pptx=path.join(reviewDir,file);
  if(!fs.existsSync(pptx))throw new Error('missing '+pptx);
  // unique slide id per deck kind: export-images.ps1 names files by slide id
  const suffix=kind==='nobadge'?'-NB':'';
  const slides=[1,2].map(i=>({id:`BD-${s}-${i}${suffix}`,index:i,W,H}));
  decks.push({name:file.replace(/\.pptx$/,''),pptx,sha256:sha(pptx),slides});
 }
}
const workDir=path.join(ROOT,'poc/work/PoC13',runId);
const runDir=path.join(ROOT,'poc/runs',runId,'PoC13');
const out={};
if(mode==='png'||mode==='both'){
 const outDir=path.join(runDir,outSub||'png');
 fs.mkdirSync(outDir,{recursive:true});
 const spec={runId,poc:'PoC13',outDir,decks,batches:[{label:'main1920',outputs:[{tag:'w1920',width:1920,reps:1}]}]};
 const p=path.join(workDir,`export-spec${outSub?'-'+outSub:''}.json`);
 fs.writeFileSync(p,JSON.stringify(spec,null,2));
 out.pngSpec=p;
}
if(mode==='pdf'||mode==='both'){
 const outDir=path.join(runDir,outSub||'pdf');
 fs.mkdirSync(outDir,{recursive:true});
 const spec={runId,poc:'PoC13',outDir,decks:decks.map(d=>({name:d.name,pptx:d.pptx,sha256:d.sha256}))};
 const p=path.join(workDir,`pdf-spec${outSub?'-'+outSub:''}.json`);
 fs.writeFileSync(p,JSON.stringify(spec,null,2));
 out.pdfSpec=p;
}
console.log(JSON.stringify(out));
