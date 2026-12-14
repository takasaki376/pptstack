import fs from 'node:fs';import path from 'node:path';
// Finalize coverage-results.json statuses — AND-gated: a row may become 'pass' only when
// its required evidence exists AND reports pass. Missing evidence leaves the row pending
// (never auto-passes). usage: node finalize-coverage.mjs <runDirAbs> <expDirAbs>
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const [runDir,expDir]=process.argv.slice(2).map(p=>path.resolve(p));
if(!runDir||!expDir)throw new Error('usage: finalize-coverage.mjs <runDirAbs> <expDirAbs>');
const cov=rd(path.join(runDir,'coverage-results.json'));
const ir=rd(path.join(runDir,'image-results','image-results.json'));
const cr=rd(path.join(runDir,'image-results','compare-results.json'));
const crArr=Array.isArray(cr)?cr:Object.values(cr);
const diffFail=new Set(ir.cases.filter(c=>!c.verdict.diff_pass).map(c=>c.id));
const stabFail=new Set(crArr.filter(r=>/rep\d_vs_rep\d/.test(r.id)&&r.pass===false).map(r=>r.id.split('__')[0]));
// ---- evidence loading (all optional; absence => dependent rows stay pending) ----
const ev={};
for(const [k,f] of Object.entries({
 audit:path.join(runDir,'audit-result.json'),
 manual:path.join(runDir,'manual-confirmation.json'),
 transfer:path.join(runDir,'transfer-verify-result.json'),
 perfIndex:path.join(runDir,'perf-exports','index.json'),
}))if(fs.existsSync(f))ev[k]=rd(f);
const res=(r,note)=>{r.result={...(r.result||{}),note};return r.status};
const gate=(cond,note)=>cond?'pass':'pending';
for(const r of cov.rows){
 const id=r.case_id;
 if(r.status==='pending_run'){
  if(r.criterion_id==='PoC08-performance'){
   const p=ev.perfIndex?.batches?.filter(b=>b.batch!=='warmup').map(b=>b.batch_total_ms).sort((a,b)=>a-b);
   const med=p?p[Math.floor(p.length/2)]:null;
   r.status=ev.audit?.checks?.performance&&med!=null?gate(med<=60000,'median_batch_ms='+med+' threshold=60000'):'pending';
   if(r.status==='pending')res(r,'evidence_missing_or_not_pass: perf-exports/index.json median<=60000 + audit.checks.performance');
  }
  else if(r.criterion_id==='PoC08-dynamic'){
   const m=ev.manual;
   r.status=m&&(m.dynamic_IMG07_animation?.result==='pass')&&(m.dynamic_IMG08_audio?.result==='pass')?'pass':'pending';
   if(r.status==='pending')res(r,'evidence_missing_or_not_pass: manual-confirmation dynamic_IMG07/IMG08');
  }
  else if(r.criterion_id==='R08-transfer'){
   const t=ev.transfer,m=ev.manual;
   r.status=t&&t.bad===0&&t.moved===t.slides&&m?.image_move_save_reopen?.result==='pass'?'pass':'pending';
   if(r.status==='pending')res(r,'evidence_missing_or_not_pass: transfer-verify-result.json (bad=0,moved=slides) + manual image_move_save_reopen');
  }
  else if(r.criterion_id==='PoC08-success'&&r.element.id==='rep_stability'){
   if(!ev.audit?.checks?.stability){r.status='pending';res(r,'evidence_missing: audit.checks.stability');}
   else{
    const ok=!stabFail.has(id)&&ev.audit.checks.stability.all_pass===true;
    r.status=ok?'pass':'fail';
    r.result={note:'rep1-3 pairwise compare + audit.checks.stability.all_pass; fails:'+JSON.stringify([...stabFail])};
   }
  }
 }
 else if(r.status==='pending_human'){
  if(r.criterion_id==='PoC08-missing'){
   r.status=ev.manual?.visual_comparison_20?.result==='pass'?'pass':'pending';
   if(r.status==='pending')res(r,'evidence_missing_or_not_pass: manual-confirmation visual_comparison_20');
  }
  else if(r.criterion_id==='PoC08-success'&&r.element.id==='slide_export'){
   const ok=ev.audit?.checks?.export_manifests?.pass===true;
   r.status=ok?(diffFail.has(id)?'fail':'pass'):'pending';
   if(r.status==='pending')res(r,'evidence_missing: audit.checks.export_manifests.pass');
   else r.result={note:'export outputs exist for all reps; see COMMON-* rows for pixel criterion'};
  }
 }
}
fs.writeFileSync(path.join(runDir,'coverage-results.json'),JSON.stringify(cov,null,2));
const st={};for(const r of cov.rows)st[r.status]=(st[r.status]||0)+1;
console.log(JSON.stringify(st));
