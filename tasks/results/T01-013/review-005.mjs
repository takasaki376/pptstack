import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=process.cwd(),run='poc/runs/RUN-PoC08-20261213/PoC08',review='poc/work/PoC08/RUN-PoC08-20261213/review';
const out='poc/runs/RUN-PoC08-review-005/PoC08';
fs.mkdirSync(out,{recursive:true});
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const audit={date:'2026-12-14',office_operations:false,hashes:{}};
if(!fs.existsSync(`${out}/ledger-before.json`))fs.copyFileSync('tasks/task-index.yaml',`${out}/ledger-before.json`,fs.constants.COPYFILE_EXCL);
for(const name of ['evidence-index-001.json','code-manifest-001.json']){
 const data=rd(`${run}/${name}`),entries=Array.isArray(data)?data:data.entries;
 audit.hashes[name]={total:entries.length,bad:entries.filter(e=>!fs.existsSync(e.path)||sha(e.path)!==e.sha256).map(e=>e.path)};
}
audit.exports=[];
for(const batch of ['rep1','rep2','rep3','extra960','extra2560'])for(const f of rd(`${run}/exports/${batch}/manifest.json`).files){
 const b=fs.readFileSync(f.path);audit.exports.push({batch,id:f.id,pass:sha(f.path)===f.sha256&&b.readUInt32BE(16)===f.width&&b.readUInt32BE(20)===f.height_expected});
}
const before=rd(`${review}/transfer-snapshot.json`),after=rd(`${review}/transfer-verify-snapshot.json`);
const index=new Map(before.flatMap(g=>g.slides.map(s=>[`${g.file}#${s.index}`,s.objects[0]])));
audit.geometry=after.flatMap(g=>g.slides.map(s=>{
 const b=index.get(`${g.file}#${s.index}`),a=s.objects[0];
 return {file:g.file,page:s.index,dy:b?a.y-b.y:null,pass:s.objects.length===1&&!!b&&Math.abs(a.w-b.w)<0.001&&Math.abs(a.h-b.h)<0.001&&a.x>b.x&&a.name===b.name};
}));
execFileSync(process.execPath,['poc/src/adapters/slide-images/verify-transfer.mjs',review,'poc/work/PoC08/transfer-spec-RUN-PoC08-20261213.json',`${review}/transfer-snapshot.json`,`${review}/transfer-verify-snapshot.json`,`${out}/transfer-verification.json`],{stdio:'pipe'});
audit.transfer=rd(`${out}/transfer-verification.json`);
audit.pdf={};
for(const n of ['compare-results.json','compare-results2.json']){
 const entries=rd(`${run}/pdf-alternative/${n}`);audit.pdf[n]={total:entries.length,pass:entries.filter(e=>e.pass).length};
}
audit.references=rd('poc/expected/PoC08/reference-manifest.json').cases.map(c=>({id:c.id,normal_present:fs.existsSync(c.normal_reference.path),show_present:fs.existsSync(c.show_reference.path)}));
// Exercise the finalizer on a disposable pending state, without changing original evidence.
const sand=`${out}/gate-test-${Date.now()}`;
fs.mkdirSync(`${sand}/image-results`,{recursive:true});
const coverage=rd(`${run}/coverage-results.json`);
const reset=()=>{
 const c=structuredClone(coverage);for(const r of c.rows){
  if(['PoC08-performance','PoC08-dynamic','R08-transfer'].includes(r.criterion_id))r.status='pending_run';
  if(r.criterion_id==='PoC08-missing')r.status='pending_human';
 }fs.writeFileSync(`${sand}/coverage-results.json`,JSON.stringify(c));
};
for(const file of ['image-results/image-results.json','image-results/compare-results.json','audit-result.json'])fs.copyFileSync(`${run}/${file}`,`${sand}/${file}`);
fs.mkdirSync(`${sand}/perf-exports`,{recursive:true});
fs.copyFileSync(`${run}/perf-exports/index.json`,`${sand}/perf-exports/index.json`);
reset();execFileSync(process.execPath,['poc/src/core/slide-images/finalize-coverage.mjs',sand,'poc/expected/PoC08']);
const targets=c=>c.rows.filter(r=>['PoC08-performance','PoC08-dynamic','R08-transfer','PoC08-missing'].includes(r.criterion_id));
audit.gate_missing=targets(rd(`${sand}/coverage-results.json`)).filter(r=>r.criterion_id!=='PoC08-performance').every(r=>r.status!=='pass');
fs.copyFileSync(`${run}/manual-confirmation.json`,`${sand}/manual-confirmation.json`);
const failed=structuredClone(audit.transfer);failed.bad=1;failed.pass=false;
fs.writeFileSync(`${sand}/transfer-verify-result.json`,JSON.stringify(failed));
reset();execFileSync(process.execPath,['poc/src/core/slide-images/finalize-coverage.mjs',sand,'poc/expected/PoC08']);
audit.gate_transfer_failed=rd(`${sand}/coverage-results.json`).rows.filter(r=>r.criterion_id==='R08-transfer').every(r=>r.status!=='pass');
audit.negatives=rd('poc/tests/slide-images/_work/negatives-results.json');
fs.writeFileSync(`${out}/audit.json`,JSON.stringify(audit,null,2));
console.log(JSON.stringify({hashes:audit.hashes,exports:audit.exports.length,exports_pass:audit.exports.filter(e=>e.pass).length,geometry_pass:audit.geometry.filter(e=>e.pass).length,transfer:audit.transfer.pass,pdf:audit.pdf,normal_references:audit.references.filter(e=>e.normal_present).length,gate_missing:audit.gate_missing,gate_transfer_failed:audit.gate_transfer_failed,negative_cases:audit.negatives.results.length},null,2));
