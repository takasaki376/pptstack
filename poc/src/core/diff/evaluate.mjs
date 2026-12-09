import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {normalize,RULES_VERSION} from '../snapshots/normalize.mjs';import {diff,threeWay} from './compare.mjs';
const run=process.argv[2]??'poc/runs/RUN-PoC11-20261208/PoC11',tag=process.argv[3]??'final-001';if(!/^[-\w]+$/.test(tag))throw Error('Bad output version');
const read=p=>JSON.parse(fs.readFileSync(p)),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const B=read('poc/fixtures/FX05/base/B.design.json'),ops=read('poc/expected/FX05/diff/operations.json');
const native=read(run+'/native-results-001.json'),fixedNative=read(run+'/native-results-003.json');
const finalDir=run+'/'+tag;fs.mkdirSync(finalDir,{recursive:true});let tp=0,fp=0,fn=0,criticalTP=0,criticalExpected=0,trace=0,observations=0;
const key=r=>r.id+'|'+r.attribute;
function intendedValue(c,rows){
 if(c.group==='unchanged')return rows.length===0;
 const op=c.operation,kind=op[3],v=op[4],v2=op[5];const first=rows.find(r=>r.attribute===op[2]);if(!first)return false;
 if(['text','notes','rename'].includes(kind))return first.after===v;
 if(kind==='transform')return first.after===v2;
 if(kind==='font')return first.after.some(s=>JSON.parse(s).a[v]===v2);
 if(kind==='font-color')return first.after.some(s=>JSON.stringify(JSON.parse(s)).includes('"val":"'+v+'"'));
 if(kind==='fill'||kind==='line-color')return JSON.stringify(first.after).includes('"val":"'+v+'"');
 if(kind==='line-width')return first.after.a.w===v;
 if(kind==='geometry')return first.after.a.prst===v;
 if(kind==='body')return first.after.a[v]===v2;
 if(kind==='paragraph')return first.after.some(p=>p.a[v]===v2);
 if(['table','chart','chart-label'].includes(kind))return JSON.stringify(first.after).includes('"'+v+'"');
 if(kind==='add')return first.kind==='add'&&first.before===null;
 if(kind==='delete')return first.kind==='delete'&&first.after===null;
 if(kind==='reorder-slides'){const order=[...B.entities.deck.attrs.slide_order];[order[0],order[1]]=[order[1],order[0]];return JSON.stringify(first.after)===JSON.stringify(order);}
 if(kind==='reorder-shapes')return rows.length===2&&rows.every(r=>r.attribute==='z_order'&&r.before!==r.after);
 return false;
}
const main=[];
for(const c of ops.cases){
 const isFixed=c.case_id==='change-27-paragraph-align';const packet=run+'/'+c.case_id+'/package-'+(isFixed?'002':'001')+'.json';
 const nr=(isFixed?fixedNative:native).results.find(r=>r.case_id===c.case_id);const Ppath=nr?.output??c.P;
 const P=normalize(read(packet),{source:Ppath,verifiedLineage:true}),d=diff(B,P),expected=new Set(c.expected.map(key)),got=new Set(d.changes.map(key));
 const TP=[...got].filter(k=>expected.has(k)),FP=[...got].filter(k=>!expected.has(k)),FN=[...expected].filter(k=>!got.has(k));tp+=TP.length;fp+=FP.length;fn+=FN.length;
 if(c.critical){criticalTP+=TP.length;criticalExpected+=expected.size;}
 for(const r of d.changes){observations++;if(Object.hasOwn(r,'before')&&Object.hasOwn(r,'after')&&r.id&&r.origin.before.source&&r.origin.after.source)trace++;}
 const result={case_id:c.case_id,group:c.group,method:c.source,TP:TP.length,FP,FN,changes:d.changes.length,intended_value_verified:intendedValue(c,d.changes),native_open_success:nr?.success??false,execution_status:'completed',functional_verdict:FP.length||FN.length||!intendedValue(c,d.changes)?'provisional_fail':'provisional_pass',human_confirmation:'representative only: poc/expected/FX05/diff/confirmation.json',meaningful_noise:c.group==='unchanged'?d.changes.length:null,P_sha256:hash(Ppath)};
 const dir=run+'/'+c.case_id+'/evidence-'+tag;put(dir+'/B.json',B);put(dir+'/P.json',P);put(dir+'/D.json',B);put(dir+'/diff.json',d);put(dir+'/expected.json',c);put(dir+'/result.json',result);
 put(dir+'/request.json',{task:'T01-006',operation:'attribute_diff',rules_version:RULES_VERSION,input:Ppath,input_sha256:hash(Ppath),package_extraction:packet,criteria:'poc/config/criteria.yaml',expected:'poc/expected/FX05/diff/operations.json',expected_sha256:hash('poc/expected/FX05/diff/operations.json')});
 put(dir+'/manifest.json',{B_pptx:'poc/fixtures/FX05/base/B.pptx',P_pptx:Ppath,D_json:'D.json',before_images:run+'/baseline-native-001/',after_images:isFixed?run+'/'+c.case_id+'/native-003/':run+'/'+c.case_id+'/native-001/',logs:run+'/native-results-'+(isFixed?'003':'001')+'.json',overlay:{status:'not_applicable',reason:'Attribute diff precision, not pixel similarity, is the measured criterion'},files:['B.json','P.json','D.json','diff.json','expected.json','result.json','request.json'].map(p=>({path:p,sha256:hash(dir+'/'+p)}))});main.push(result);
}
const boundary=[];
for(const c of read('poc/expected/FX05/diff/boundaries.json').cases){
 const P=normalize(read(run+'/'+c.case_id+'/package-001.json'),{source:c.P,verifiedLineage:true}),D=read(c.D),r=threeWay(B,P,D),e=c.expected;
 const pass=e.blocked?r.blocked&&r.exit_code===4:e.conflict?r.conflicts.length===e.count&&r.conflicts.every(x=>x.kind===e.kind):r.conflicts.length===0&&!r.blocked&&(e.candidates===undefined||r.candidates.length===e.candidates)&&(e.deleted_entities===undefined||r.P.changes.filter(x=>x.kind==='delete').length===e.deleted_entities);
 const result={case_id:c.case_id,expected:e,detected_conflicts:r.conflicts.length,blocked:r.blocked,exit_code:r.exit_code,applied:r.applied,expectation_met:pass};
 const dir=run+'/'+c.case_id+'/evidence-'+tag;put(dir+'/B.json',B);put(dir+'/P.json',P);put(dir+'/D.json',D);put(dir+'/three-way.json',r);put(dir+'/result.json',result);put(dir+'/expected.json',c);put(dir+'/manifest.json',{B_pptx:'poc/fixtures/FX05/base/B.pptx',P_pptx:c.P,P_sha256:hash(c.P),D_path:c.D,D_sha256:hash(c.D),before_images:run+'/baseline-native-001/',after_images:['alternative-delete','ambiguous-uuid','missing-uuid'].includes(c.case_id)?run+'/'+c.case_id+'/native-003/':'refer to source controlled/manual native rendering',manual_input_truth:'poc/expected/FX04/confirmation.md',overlay:'N/A: no pixel criterion',files:['B.json','P.json','D.json','three-way.json','result.json','expected.json'].map(p=>({path:p,sha256:hash(dir+'/'+p)}))});boundary.push(result);
}
const manual=[];for(const c of read('poc/expected/FX05/diff/manual-reuse.json').cases){const P=normalize(read(run+'/'+c.case_id+'/package-001.json'),{source:c.P,verifiedLineage:true}),d=diff(B,P);const attributes=[...new Set(d.changes.map(r=>r.attribute))];const result={case_id:c.case_id,expected_attributes:c.expected_attributes,observed_attributes:attributes,all_required_attributes_seen:c.expected_attributes.every(a=>attributes.includes(a)),source_hash_preserved:hash(c.P)===c.source_sha256,source:'actual prior user UI edits, confirmed in FX04',note:'Supplementary target detection, unspecified manual move/resize magnitudes are not added to precision denominator'};const dir=run+'/'+c.case_id+'/evidence-'+tag;put(dir+'/P.json',P);put(dir+'/diff.json',d);put(dir+'/result.json',result);manual.push(result);}
const ratio=(a,b)=>b?100*a/b:null;
const metrics={known_change_cases:30,unchanged_cases:10,expected_attribute_observations:tp+fn,confusion:{TP:tp,FP:fp,FN:fn,TN_unchanged_cases:main.filter(r=>r.group==='unchanged'&&r.changes===0).length,TN_note:'No finite true-negative attribute universe; TN counts unchanged case inputs only, not mixed into precision'},precision_percent:ratio(tp,tp+fp),recall_percent:ratio(tp,tp+fn),critical:{detected:criticalTP,expected:criticalExpected,recall_percent:ratio(criticalTP,criticalExpected)},unchanged_meaningful_differences:main.filter(r=>r.group==='unchanged').reduce((n,r)=>n+r.changes,0),provenance:{complete:trace,total:observations,percent:ratio(trace,observations)},boundaries:{cases:boundary.length,expectations_met:boundary.filter(r=>r.expectation_met).length,conflict_cases_expected:boundary.filter(r=>r.expected.conflict).length,conflict_cases_detected:boundary.filter(r=>r.expected.conflict&&r.expectation_met).length,identity_stops:boundary.filter(r=>r.expected.blocked&&r.expectation_met).length,silent_resolutions:boundary.filter(r=>r.applied).length},manual_supplemental:manual,threshold_status:'PLAN proposed_unapproved; no formal technology adoption',rules_version:RULES_VERSION,formal_acceptance:false};
put(finalDir+'/main-cases.json',main);put(finalDir+'/boundary-cases.json',boundary);put(finalDir+'/metrics.json',metrics);put(finalDir+'/conflicts.json',boundary.filter(c=>c.detected_conflicts||c.blocked));put(finalDir+'/code-manifest.json',['poc/src/core/snapshots/xml.mjs','poc/src/core/snapshots/normalize.mjs','poc/src/core/snapshots/package.ps1','poc/src/core/snapshots/native.ps1','poc/src/core/diff/compare.mjs','poc/src/core/diff/evaluate.mjs'].map(p=>({path:p,sha256:hash(p)})));
console.log(JSON.stringify(metrics,null,2));
if(main.some(r=>r.functional_verdict!=='provisional_pass'||!r.native_open_success||!r.intended_value_verified)||boundary.some(r=>!r.expectation_met))process.exitCode=1;
