import fs from 'node:fs';import path from 'node:path';
// Merge compare results + pre-checks into image-results.json, coverage-results.json, fonts-record.json
const root=process.cwd();
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const runId=process.argv[2];
if(!runId)throw new Error('usage: node finalize-evaluate.mjs <run-id> [expectedDir] [runDirAbs]');
const expDir=process.argv[3]?path.resolve(process.argv[3]):path.join(root,'poc/expected/PoC08');
const runDir=process.argv[4]?path.resolve(process.argv[4]):path.join(root,'poc/runs',runId,'PoC08');
const outDir=path.join(runDir,'image-results');
const sel=rd(path.join(expDir,'selection.json'));
const cov=rd(path.join(expDir,'coverage.json'));
const pre=rd(path.join(outDir,'pre-checks.json'));
const dims=rd(path.join(outDir,'dim-results.json'));
const cmpPath=path.join(outDir,'compare-results.json');
if(!fs.existsSync(cmpPath))throw new Error('run compare-images.ps1 first');
const cmp=rd(cmpPath);
const cmpById=Object.fromEntries(cmp.map(c=>[c.id,c]));
const meta=rd(path.join(outDir,'compare-plan.json'));
const metaById=Object.fromEntries(meta.map(m=>[m.id?undefined:m])); // meta entries have no id field; rebuild below
// rebuild meta lookup by constructing same names
const TH={changed:0.01,ssim:0.99};
const perCase={};
for(const c of sel.cases){
 const id=c.id;perCase[id]={id,dims:[],diffs:{},stability:{},extra:{}};
}
for(const d of dims){const pc=perCase[d.id];if(pc)(pc.dims=pc.dims||[]).push(d)}
// attach diff results
for(const m of meta){
 const key=m.id; // not present; use reconstructed name below
}
// meta entries: kind main_vs_show have batch; stability have a,b; extra have batch
for(const m of meta){
 let key;
 if(m.kind==='main_vs_show')key=`${m.id}__rep${m.batch.slice(3)}__vs_show`;
 else if(m.kind==='stability')key=`${m.id}__${m.a}_vs_${m.b}`;
 else if(m.kind==='extra_vs_show')key=`${m.id}__${m.batch}__vs_show`;
 const r=cmpById[key];
 if(!r){console.error('missing compare result',key);continue}
 const entry={changed_rate:r.metric.ChangedRate,ssim:r.metric.SSIM,pass:r.pass,canvas:[r.width,r.height],compared_pixels:r.metric.ComparedPixels,changed_pixels:r.metric.ChangedPixels};
 if(m.kind==='main_vs_show')perCase[m.id].diffs[m.batch]=entry;
 else if(m.kind==='stability')perCase[m.id].stability[`${m.a}_vs_${m.b}`]=entry;
 else if(m.kind==='extra_vs_show')perCase[m.id].extra[m.batch]={...entry,aux_upscale:m.aux_upscale};
}
// verdicts
for(const c of sel.cases){
 const id=c.id;const pc=perCase[id];
 const dimPass=pc.dims.length===5&&pc.dims.every(d=>d.pass);
 const diffPass=['rep1','rep2','rep3'].every(b=>pc.diffs[b]?.pass);
 const stabRecorded=Object.keys(pc.stability).length===3;
 const extraDim=pc.dims.filter(d=>d.batch.startsWith('extra')).every(d=>d.dim_pass);
 pc.verdict={dim_pass:dimPass,diff_pass:diffPass,stability_recorded:stabRecorded,extra_dim_pass:extraDim,overall:dimPass&&diffPass&&extraDim?'auto_pass_pending_human':'auto_fail'};
}
fs.writeFileSync(path.join(outDir,'image-results.json'),JSON.stringify({run_id:runId,thresholds:TH,cases:Object.values(perCase),pre_checks:pre},null,2));
// ---- coverage-results ----
const covResults=cov.rows.map(row=>{
 const r={...row,status:'pending_run',result:null};
 const id=row.case_id;
 const pc=perCase[id];
 if(row.criterion_id==='PoC08-dimensions')r.status=pc.verdict.dim_pass?'pass':'fail';
 else if(row.criterion_id==='COMMON-changed'||row.criterion_id==='COMMON-ssim'||row.criterion_id==='COMMON-pixel'||row.criterion_id==='COMMON-resolution'){
  const d=pc?.diffs?.rep1;const e=pc?.extra?.extra960;const e2=pc?.extra?.extra2560;
  const all=[d,e,e2].filter(Boolean);
  r.status=all.length&&all.every(x=>x.pass)?'pass':'fail';
  r.result={rep1:pc?.diffs?.rep1??null,extra960:pc?.extra?.extra960??null,extra2560:pc?.extra?.extra2560??null};
 }
 else if(row.criterion_id==='PoC08-success'&&row.element.id==='slide_export')r.status=pc.verdict.overall==='auto_pass_pending_human'?'pending_human':'fail';
 else if(row.criterion_id==='PoC08-mapping')r.status=pre.missing.length===0&&pre.dupIds.length===0&&pre.extraFiles.length===0&&(pre.badPaths||[]).length===0?'pass':'fail';
 else if(row.criterion_id==='PoC08-missing')r.status='pending_human'; // element-level needs human visual + diff proxy
 else if(row.criterion_id==='PoC08-performance')r.status='pending_run';
 else if(row.criterion_id==='PoC08-dynamic')r.status='pending_run';
 else if(row.criterion_id==='R08-transfer')r.status='pending_run';
 return r;
});
fs.writeFileSync(path.join(runDir,'coverage-results.json'),JSON.stringify({run_id:runId,oracle:'poc/expected/PoC08/coverage.json',rows:covResults},null,2));
// ---- fonts record ----
const fonts={note:'PNGにはフォント名が埋め込まれない。書体情報/環境と表示の観察を併記する(proposed)。期待フォントはselection由来、実環境フォントはOffice側レンダリングに依存',cases:sel.cases.map(c=>({id:c.id,expected_fonts:c.fonts,environment:'same Office/fonts/resolution as reference capture (see reference-manifest environment)'}))};
fs.writeFileSync(path.join(runDir,'fonts-record.json'),JSON.stringify(fonts,null,2));
const summary={cases:Object.keys(perCase).length,diff_pass:Object.values(perCase).filter(p=>p.verdict.diff_pass).length,dim_pass:Object.values(perCase).filter(p=>p.verdict.dim_pass).length,overall_auto_pass:Object.values(perCase).filter(p=>p.verdict.overall==='auto_pass_pending_human').length,failures:Object.values(perCase).filter(p=>p.verdict.overall!=='auto_pass_pending_human').map(p=>p.id)};
console.log(JSON.stringify(summary));
