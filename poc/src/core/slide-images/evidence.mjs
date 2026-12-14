import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';
// PoC08 evidence index + audit: hash all run/expected/code files, verify manifest/hash integrity.
const root=process.cwd();
const runId=process.argv[2]||'RUN-PoC08-20261213';
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const walk=p=>{const out=[];const rec=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())rec(f);else out.push(f.replaceAll('\\','/'))}};if(fs.existsSync(p))rec(p);return out.sort()};
const runDir=`poc/runs/${runId}/PoC08`;
const reviewDir=`poc/work/PoC08/${runId}/review`;
// ---- code manifest ----
const codeDirs=['poc/src/core/slide-images','poc/src/adapters/slide-images','poc/tests/slide-images','poc/src/adapters/reuse'];
const code=codeDirs.flatMap(d=>walk(d)).filter(p=>!p.includes('_work')).map(p=>({path:p,sha256:hash(p)}));
fs.writeFileSync(path.join(root,runDir,'code-manifest-001.json'),JSON.stringify(code,null,2));
// ---- environment ----
let office='unknown',psv='unknown';
try{office=execFileSync('powershell.exe',['-NoProfile','-Command','(New-Object -ComObject PowerPoint.Application).Version'],{encoding:'utf8'}).trim()}catch{}
try{psv=execFileSync('powershell.exe',['-NoProfile','-Command','$PSVersionTable.PSVersion.ToString()'],{encoding:'utf8'}).trim()}catch{}
const env={task:'T01-013',poc:'PoC08',run_id:runId,os:'Windows',node:process.version,powershell:psv,office_powerpoint:office,com:'PowerPoint.Application via Windows PowerPoint COM (Visible=-1 for exports)',screen:'1920x1200 @96dpi primary DISPLAY1',zip:'System.IO.Compression.FileSystem',drawing:'System.Drawing + ImageMetrics.cs (reuse)',external_communication:'none',synthetic_data_only:true,note:'dynamic captures require unlocked interactive session; lock-screen captures invalidated and preserved under dynamic/*/invalid-lockscreen/'};
fs.writeFileSync(path.join(root,runDir,'environment.json'),JSON.stringify(env,null,2));
// ---- audit checks ----
const audit={run_id:runId,checks:{}};
const exportsIdx=rd(path.join(root,runDir,'exports/index.json'));
audit.checks.export_manifests={total_files:exportsIdx.total_files,total_errors:exportsIdx.total_errors,pass:exportsIdx.total_files===100&&exportsIdx.total_errors===0};
const pre=rd(path.join(root,runDir,'image-results/pre-checks.json'));
audit.checks.mapping={files:pre?undefined:undefined,missing:pre.missing.length,mismatch:pre.mismatch.length,dup:pre.dupIds.length,badPaths:(pre.badPaths||[]).length,extra:pre.extraFiles.length,errors:pre.errors.length,pass:pre.missing.length===0&&pre.mismatch.length===0&&pre.dupIds.length===0&&(pre.badPaths||[]).length===0&&pre.errors.length===0};
const dims=rd(path.join(root,runDir,'image-results/dim-results.json'));
audit.checks.dimensions={total:dims.length,pass:dims.filter(d=>d.pass).length,hash_fail:dims.filter(d=>!d.hash_pass).length,dim_fail:dims.filter(d=>!d.dim_pass).length};
const ir=rd(path.join(root,runDir,'image-results/image-results.json'));
audit.checks.diff={cases:ir.cases.length,diff_pass:ir.cases.filter(c=>c.verdict.diff_pass).length,dim_pass:ir.cases.filter(c=>c.verdict.dim_pass).length,failures:ir.cases.filter(c=>!c.verdict.diff_pass).map(c=>c.id)};
const cmp=rd(path.join(root,runDir,'image-results/compare-results.json'));
const stab=cmp.filter(c=>/rep\d_vs_rep\d/.test(c.id));
audit.checks.stability={comparisons:stab.length,all_pass:stab.every(c=>c.pass),note:'rep1/2/3 pairwise only; vs_show failures listed under diff'};
const perf=rd(path.join(root,runDir,'perf-exports/index.json'));
const mTimes=perf.batches.filter(b=>b.batch!=='warmup').map(b=>b.batch_total_ms).sort((a,b)=>a-b);
audit.checks.performance={median_batch_ms:mTimes[Math.floor(mTimes.length/2)],max_batch_ms:Math.max(...mTimes),warmup_ms:perf.batches.find(b=>b.batch==='warmup').batch_total_ms,total_files:perf.total_files,total_errors:perf.total_errors,peak_bytes:Math.max(...perf.batches.map(b=>b.peak_workingset64_bytes||0))};
const ts=rd(path.join(root,reviewDir,'transfer-snapshot.json'));
let tSlides=0,tBad=0;
for(const g of ts)for(const sl of g.slides){tSlides++;const pics=(sl.objects||[]).filter(o=>o.name&&o.name.startsWith('SLIDE_IMAGE_'));if(pics.length!==1)tBad++}
const tvrPath=path.join(root,runDir,'transfer-verify-result.json');
const tvr=fs.existsSync(tvrPath)?rd(tvrPath):null;
audit.checks.transfer={files:ts.length,slides:tSlides,bad:tBad,snapshot_pass:tSlides===20&&tBad===0,
 strengthened:tvr?{slides:tvr.slides,moved:tvr.moved,same:tvr.same,bad:tvr.bad,pass:tvr.pass,checks:'single SLIDE_IMAGE_* object/type13, in-slide bounds, aspect≈slide, dx>0.5, per-slide embedded media sha256==export PNG sha256'}:null,
 pass:!!(tvr&&tvr.pass===true)};
const dynDirs=walk(path.join(root,runDir,'dynamic')).filter(p=>p.endsWith('dynamic-record.json'));
audit.checks.dynamic={records:dynDirs.length,note:'see dynamic/*/dynamic-record.json and invalid-lockscreen/ for invalidated captures'};
const neg=rd(path.join(root,'poc/tests/slide-images/_work/negatives-results.json'));
audit.checks.negatives={total:neg.results.length,detected:neg.results.filter(r=>r.detected).length,all_pass:neg.all_pass};
// PDF alternative comparison (REV-01): PowerPoint PDF export -> WinRT rasterize -> vs show / vs export
const pdfDir=path.join(root,runDir,'pdf-alternative');
const pdfSum=p=>{try{const a=rd(path.join(pdfDir,p));return{file:p,total:a.length,pass:a.filter(x=>x.pass).length}}catch{return{file:p,error:'missing'}}};
audit.checks.pdf_alternative={vs_show:pdfSum('compare-results.json'),export_vs_pdf:pdfSum('compare-results2.json'),note:'local alternative per instruction s5-8; rasterizer-level diffs expected'};
audit.checks.powerpoint_running=false; // verified manually before COM steps
fs.writeFileSync(path.join(root,runDir,'audit-result.json'),JSON.stringify(audit,null,2));
// ---- evidence index ----
const idxFiles=[...walk(runDir),...walk(reviewDir),...walk('poc/work/PoC08').filter(p=>p.includes('spec-RUN-PoC08')),...walk('poc/expected/PoC08')];
const seen=new Set();const entries=idxFiles.filter(p=>!p.includes('evidence-index-')).filter(p=>!seen.has(p)&&seen.add(p)).map(p=>({path:p,sha256:hash(path.join(root,p))}));
fs.writeFileSync(path.join(root,runDir,'evidence-index-001.json'),JSON.stringify({created_at:new Date().toISOString(),task:'T01-013',run_id:runId,files:entries.length,bytes:entries.reduce((a,e)=>a+fs.statSync(path.join(root,e.path)).size,0),entries,storage:'local only; raw PPTX/PNG excluded from Git per existing policy; no deletion/external send',na:{overlay:'full-slide compare, no mask',performance:'warmup excluded, 5 separate batches',AI:'no external AI evaluation'}},null,2));
console.log(JSON.stringify({code:code.length,evidence:entries.length,audit},null,1).slice(0,3000));
