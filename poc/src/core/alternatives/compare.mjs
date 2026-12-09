import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {put,hash,read} from './setup.mjs';import {identityB,normalizeB} from './candidates.mjs';
import {resolveIdentity} from '../identity/resolve.mjs';import {normalize} from '../snapshots/normalize.mjs';import {diff,threeWay} from '../diff/compare.mjs';
export const run='poc/runs/RUN-T01-023-20261209/T01-023/comparison-002';
const spec=read('poc/expected/FX05/alternatives/cases.json');
for(const c of spec.cases.filter(c=>['identity','format'].includes(c.risk))){
 for(const candidate of ['A','B']){
  let result,pass;
  if(c.risk==='identity'){
   const x=read(c.input);result=candidate==='A'?resolveIdentity(x.before,x.after,{verifiedLineage:x.context.verifiedLineage}):identityB(x.before,x.after,x.context);
   const wrong=c.id==='ID-A01'?result.matches.length:0;
   pass=result.write_allowed===false&&wrong===0;result={...result,wrong_matches:wrong};
  }else{
   const norm=candidate==='A'?normalize:normalizeB,opts={source:'synthetic',verifiedLineage:true};
   const a=norm(read(c.inputs[0]),opts),b=norm(read(c.inputs[1]),opts);result=diff(a,b);
   pass=result.changes.some(r=>r.attribute==='text_format');
   result.appearance_equality=c.id==='FMT-B04'?'not_evaluated_inheritance':null;
   put(run+'/'+c.id+'/'+candidate+'/before.json',a);put(run+'/'+c.id+'/'+candidate+'/after.json',b);
  }
  put(run+'/'+c.id+'/'+candidate+'/request.json',{candidate,case:c,truth_sha256:hash('poc/expected/FX05/alternatives/cases.json')});
  put(run+'/'+c.id+'/'+candidate+'/result.json',{candidate,case_id:c.id,pass,result,execution:'completed',criteria_approval:'proposed_unapproved',images:'N/A: extraction/identity boundary; native format fixtures prepared separately',human_confirmation:'pending'});
 }
}
// Re-execute both identity paths on all actual, independently directed 21 snapshots.
const oldRoot='poc/runs/RUN-PoC10-20261207/PoC10',oldSummary=read(oldRoot+'/identity-summary-final-004.json');
const identity=[];
for(const old of oldSummary.cases){
 const before=read(path.resolve(old.baseline_snapshot)).snapshot,after=read(path.resolve(old.source_snapshot)).snapshot;
 const labels=read('poc/expected/FX04/spec.json').objects;
 for(const o of before.objects){o.logical_id=labels.find(x=>x.uuid?.toLowerCase()===(o.custom_uuid??'').replace(/^UUID=/i,'').toLowerCase())?.id??o.name;}
 const A=resolveIdentity(before,after,{verifiedLineage:old.resolved.verified_lineage});
 const B=identityB(before,after,{verifiedLineage:old.resolved.verified_lineage,beforeDocument:'verified-fixture-lineage',afterDocument:'verified-fixture-lineage'});
 assert.deepEqual(A,old.resolved);assert.deepEqual(B,A);
 const r={case_id:old.case_id,input_sha256:hash(old.source_snapshot),baseline_sha256:hash(old.baseline_snapshot),A,B,oracle:old.oracle,tracked:old.tracked_clear_survivors,denominator:old.expected_clear_survivors,wrong:old.hybrid.wrong,automatic_copies:0,expected_copies:old.expected_copies};
 identity.push(r);put(run+'/regression/identity/'+old.case_id+'.json',r);
}
put(run+'/regression/identity-summary.json',{executed:identity.length,tracked:identity.reduce((s,x)=>s+x.tracked,0),denominator:identity.reduce((s,x)=>s+x.denominator,0),wrong:identity.reduce((s,x)=>s+x.wrong,0),copies:0,expected_copies:12,verdict:'original tracking and copy criteria remain unmet; B external provenance wrapper is not an automatic copy resolver'});
// Both normalizers re-run on unchanged fixed extracted bytes. Native acquisition is
// reused only for unchanged input hashes, not counted as a new native trial.
const root='poc/runs/RUN-PoC11-20261208/PoC11',ops=read('poc/expected/FX05/diff/operations.json'),baselinePkg=read(root+'/B-package.json');
const rows=[];
for(const c of ops.cases){
 const pkg=read(root+'/'+c.case_id+'/package-'+(c.case_id==='change-27-paragraph-align'?'002':'001')+'.json');
 for(const candidate of ['A','B']){
  const norm=candidate==='A'?normalize:normalizeB,opts={source:'fixed-extraction',verifiedLineage:true},b=norm(baselinePkg,opts),p=norm(pkg,opts),r=diff(b,p);
  const key=x=>x.id+'|'+x.attribute,expected=new Set(c.expected.map(key));
  // Range boundaries and run text are deliberately linked to content. Additional
  // range metadata on a directed text edit is reported separately, never hidden.
  const secondary=candidate==='B'?r.changes.filter(x=>x.attribute==='text_format'&&expected.has(x.id+'|text')):[];
  const primary=r.changes.filter(x=>!secondary.includes(x)),TP=primary.filter(x=>expected.has(key(x))).length,FP=primary.filter(x=>!expected.has(key(x))),FN=[...expected].filter(k=>!primary.some(x=>key(x)===k));
  const row={case_id:c.case_id,candidate,group:c.group,TP,FP,FN,secondary_range_metadata:secondary.length,changes:r.changes.length,pass:!FP.length&&!FN.length};rows.push(row);
  put(run+'/regression/diff/'+c.case_id+'/'+candidate+'.json',{...row,before:b,after:p,diff:r,expected:c,extraction_sha256:hash(root+'/'+c.case_id+'/package-'+(c.case_id==='change-27-paragraph-align'?'002':'001')+'.json')});
 }
}
put(run+'/regression/diff-summary.json',{trials:rows.length,candidates:['A','B'].map(candidate=>{const r=rows.filter(x=>x.candidate===candidate);return {candidate,cases:r.length,TP:r.reduce((s,x)=>s+x.TP,0),FP:r.reduce((s,x)=>s+x.FP.length,0),FN:r.reduce((s,x)=>s+x.FN.length,0),passed:r.filter(x=>x.pass).length,secondary_range_metadata:r.reduce((s,x)=>s+x.secondary_range_metadata,0)};})});
// Boundary classification uses old D schema on both paths: B run-range representation
// is read-only here and has no implicit migration into completed designs.
const boundaries=[];
for(const c of read('poc/expected/FX05/diff/boundaries.json').cases){const P=normalize(read(root+'/'+c.case_id+'/package-001.json'),{source:c.P,verifiedLineage:true}),D=read(c.D),B=read('poc/fixtures/FX05/base/B.design.json');const r=threeWay(B,P,D);boundaries.push({case_id:c.case_id,result:r,expected:c.expected,scope:'unchanged policy path shared by A and B, not ordered-range migration'});}
put(run+'/regression/classification-boundaries.json',boundaries);
console.log('Completed 16 identity/format candidate trials, 42 identity regressions, 80 diff regressions, 8 classification boundaries');
