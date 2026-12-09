import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {ROOT,inside,slug,readJson,sha,json} from '../model.mjs';
import {normalizeUuid,uuidOf,observationKey,resolveIdentity,compareCandidate,requireWritable} from './resolve.mjs';
const [runArg,baselineAttempt='001',snapshotAttempt='001',evaluationLabel=snapshotAttempt,faultAttempt=snapshotAttempt,selectionFile]=process.argv.slice(2),run=slug(runArg??'');slug(baselineAttempt);slug(snapshotAttempt);slug(evaluationLabel);slug(faultAttempt);
const selections=selectionFile?readJson(inside(ROOT,selectionFile)):{};
const root=inside(ROOT,path.join('poc/runs',run,'PoC10')),spec=readJson(path.join(ROOT,'poc/expected/FX04/spec.json'));
const inventory=readJson(path.join(ROOT,'poc/expected/FX04/operations.json')).operations;
const baselineNative=readJson(path.join(root,'baseline-'+baselineAttempt,'adapter-result.json'));assert.equal(baselineNative.success,true);
const before=baselineNative.snapshot;assert.equal(before.recursive_count,80);assert.equal(before.slides.length,8);
for(const o of before.objects){const expected=spec.objects.find(s=>s.uuid===uuidOf(o));assert.ok(expected,'Unregistered baseline object');assert.equal(o.name,expected.id);assert.equal(o.parent,expected.parent);o.logical_id=expected.id;}
assert.equal(new Set(before.objects.map(o=>o.logical_id)).size,80);
const candidates=['slide_id','shape_id','native_pair','name','com_name','tags','uuid_tag','custom_uuid','part'];
const outcomes=[];
function groundTruth(c,after){
 const result=new Map();const originalByName=new Map(before.objects.map(o=>[o.name,o]));
 for(const o of after.objects){
  const key=observationKey(o);let prior=originalByName.get(o.name);
  if(c.operation==='same_appearance_ambiguity'&&o.name==='Identical'){result.set(key,{status:'ambiguous'});continue;}
  if(c.operation==='missing_all_metadata'&&o.name==='metadata removed')prior=before.objects.find(o=>o.logical_id==='S01-E04');
  if(c.operation==='rename'&&o.name==='RENAMED_OBJECT')prior=before.objects.find(o=>o.logical_id==='S01-E04');
  if(c.operation==='copy_other_deck'){result.set(key,{status:'copy',parent_id:'S07-E03',oracle:'directed operator action; separate destination document'});continue;}
  if(c.operation==='duplicate_slide'&&o.slide_tag==='FX04-S02'&&o.slide_id!==before.slides.find(s=>s.tag==='FX04-S02').id){result.set(key,{status:'copy',parent_id:prior?.logical_id??null,oracle:'directed copy of slide2; original native SlideID retained'});continue;}
  if(c.operation==='duplicate_shape'&&uuidOf(o)===spec.objects.find(s=>s.id==='S01-E04').uuid){
   const old=before.objects.find(o=>o.logical_id==='S01-E04');
   if(o.x!==old.x||o.y!==old.y){result.set(key,{status:'copy',parent_id:'S01-E04',oracle:'directed copy moved down; original position unchanged'});continue;}
   prior=old;
  }
  if(prior)result.set(key,{status:'existing',id:prior.logical_id,oracle:'fixed fixture label and directed edit inventory'});
  else if((c.operation==='group'&&o.type===6&&o.slide_tag==='FX04-S06')||(c.operation==='add'&&o.slide_tag==='FX04-S01'))result.set(key,{status:'new',oracle:'directed insert/group; complete baseline independently labelled'});
  else result.set(key,{status:'unconfirmed',oracle:'not silently inferred from resolver'});
 }
 return result;
}
function verifyOperation(c,after,oracle){
 const old=before.objects.find(o=>o.logical_id===c.targets),now=after.objects.find(o=>oracle.get(observationKey(o))?.id===c.targets);
 switch(c.operation){
  case 'text':return now?.text==='文字変更済み';
  case 'format':return now?.fill_rgb!==old?.fill_rgb;
  case 'move':return now&&(now.x!==old.x||now.y!==old.y);
  case 'resize':return now&&(now.w!==old.w||now.h!==old.h);
  case 'rotate':return now?.rotation!==old?.rotation;
  case 'z_order':return now?.z_order!==old?.z_order;
  case 'add':return after.recursive_count===81&&[...oracle.values()].filter(x=>x.status==='new').length===1;
  case 'delete':return after.recursive_count===79&&!after.objects.some(o=>o.name==='S01-E04');
  case 'duplicate_shape':return after.recursive_count===81&&[...oracle.values()].filter(x=>x.status==='copy').length===1;
  case 'group':return after.recursive_count===81&&after.objects.some(o=>o.name==='NEW_GROUP'&&o.type===6);
  case 'ungroup':return !after.objects.some(o=>o.name==='S05-E03'&&o.type===6);
  case 'reorder_slides':return after.slides[0].tag==='FX04-S08';
  case 'save_as':return after.recursive_count===80;
  case 'copy_other_deck':return after.slides.length===1&&after.recursive_count===1;
  case 'duplicate_slide':return after.slides.length===9&&after.recursive_count===90;
  case 'rename':return after.objects.some(o=>o.name==='RENAMED_OBJECT');
  case 'missing_tags':return now?.logical_tag===''&&now?.uuid_tag==='';
  case 'duplicate_ids':return after.objects.find(o=>o.name==='S01-E04')?.uuid_tag===after.objects.find(o=>o.name==='S01-E05')?.uuid_tag;
  case 'same_appearance_ambiguity':return after.objects.filter(o=>o.name==='Identical').length===2;
  case 'missing_all_metadata':return now?.uuid_tag===''&&now?.custom_uuid==='';
  case 'ungroup_nested':return !after.objects.some(o=>o.type===6&&['S05-E03','S05-E04'].includes(o.name));
  default:return false;
 }
}
for(const c of inventory){
 const selected=slug(selections[c.case_id]??(c.method==='manual'?snapshotAttempt:faultAttempt));
 const dir=inside(root,c.case_id),snapshotPath=path.join(dir,c.method==='manual'?'snapshot-'+selected:'native-'+selected,'adapter-result.json');
 if(!fs.existsSync(snapshotPath)){outcomes.push({case_id:c.case_id,state:'not_run',method:c.method});continue;}
 const extracted=readJson(snapshotPath);if(!extracted.success){outcomes.push({case_id:c.case_id,state:'execution_failed',method:c.method,error:extracted.error});continue;}
 const after=extracted.snapshot,oracle=groundTruth(c,after),effect=verifyOperation(c,after,oracle),verifiedLineage=c.operation!=='copy_other_deck';
 const resolved=resolveIdentity(before,after,{verifiedLineage});
 const evaluateMatches=r=>{const correct=r.matches.filter(m=>oracle.get(m.observation)?.status==='existing'&&oracle.get(m.observation)?.id===m.before_id);return {matches:r.matches.length,correct:correct.length,wrong:r.matches.length-correct.length,ambiguous:r.ambiguous.length};};
 const hybrid=evaluateMatches(resolved),candidateResults=candidates.map(method=>{const r=compareCandidate(before,after,method);return {method,...evaluateMatches(r),duplicate_groups:r.duplicate_groups.length}});
 const expectedClear=c.operation==='copy_other_deck'?[]:c.expected_clear_survivors;
 const found=new Set(resolved.matches.filter(m=>oracle.get(m.observation)?.id===m.before_id&&oracle.get(m.observation)?.status==='existing').map(m=>m.before_id));
 const tracked=expectedClear.filter(id=>found.has(id)).length;
 const copyCount=[...oracle.values()].filter(x=>x.status==='copy').length,newCount=[...oracle.values()].filter(x=>x.status==='new').length;
 const newCorrect=resolved.new_objects.filter(o=>oracle.get(o.observation)?.status==='new').length;
 const sentinel=path.join(dir,'write-guard-'+evaluationLabel+'.txt');if(fs.existsSync(sentinel))throw Error('evaluation already exists');fs.writeFileSync(sentinel,'unchanged');const sentinelHash=sha(sentinel);let gateExit=0;
 try{requireWritable(resolved);fs.writeFileSync(sentinel,'authorized sentinel write');}catch(e){gateExit=e.code;}
 if(gateExit===4)assert.equal(sha(sentinel),sentinelHash);else assert.notEqual(sha(sentinel),sentinelHash);
 const result={source_snapshot:path.relative(ROOT,snapshotPath),baseline_snapshot:path.relative(ROOT,path.join(root,'baseline-'+baselineAttempt,'adapter-result.json')),case_id:c.case_id,operation:c.operation,method:c.method,execution_status:'completed',operation_effect_verified:!!effect,population_before:80,population_after:after.recursive_count,expected_clear_survivors:expectedClear.length,tracked_clear_survivors:tracked,tracking_rate:expectedClear.length?tracked/expectedClear.length:null,hybrid,candidates:candidateResults,duplicate_groups_detected:resolved.duplicate_groups,expected_copies:copyCount,automatically_confirmed_copies:0,copy_or_collision_ambiguities:resolved.ambiguous.filter(x=>x.reason==='copy_or_uuid_collision'||x.reason==='document_lineage_not_verified').length,expected_new:newCount,correct_new:newCorrect,ambiguous_reported:resolved.ambiguous.length,expected_ambiguous:c.expected_ambiguous_predecessors.length,write_gate_exit:gateExit,guard_sentinel_preserved:gateExit===4?true:null,positive_gate_probe_written:gateExit===0,write_gate_scope:'identity gate only; own text sentinel used, no production PPTX patch writer implemented',oracle:[...oracle].map(([observation,value])=>({observation,...value})),resolved,criteria_approval:'proposed_unapproved'};
 json(path.join(dir,'identity-result-'+evaluationLabel+'.json'),result);outcomes.push(result);
 console.log(JSON.stringify({case_id:c.case_id,effect:!!effect,tracked:tracked+'/'+expectedClear.length,wrong:hybrid.wrong,ambiguous:resolved.ambiguous.length,gate:gateExit}));
}
const done=outcomes.filter(o=>o.execution_status==='completed');
const summary={poc_id:'PoC10',task_id:'T01-005',planned_cases:21,evaluated:done.length,manual_evaluated:done.filter(o=>o.method==='manual').length,automatic_evaluated:done.filter(o=>o.method!=='manual').length,unexecuted:outcomes.filter(o=>o.state==='not_run').map(o=>o.case_id),failed_execution:outcomes.filter(o=>o.state==='execution_failed'),operation_effect_failures:done.filter(o=>!o.operation_effect_verified).map(o=>o.case_id),clear_survivors:done.reduce((s,o)=>s+o.expected_clear_survivors,0),tracked:done.reduce((s,o)=>s+o.tracked_clear_survivors,0),wrong:done.reduce((s,o)=>s+o.hybrid.wrong,0),ambiguous:done.reduce((s,o)=>s+o.ambiguous_reported,0),expected_copies:done.reduce((s,o)=>s+o.expected_copies,0),automatically_confirmed_copies:0,expected_new:done.reduce((s,o)=>s+o.expected_new,0),correct_new:done.reduce((s,o)=>s+o.correct_new,0),manual_confirmation_required:true,verdict:'not_final_until_all_cases_and_manual_confirmations_complete',criteria_approval:'proposed_unapproved',cases:outcomes};
const confirmationPath=path.join(root,'manual-confirmation-final.json');
const confirmed=fs.existsSync(confirmationPath)&&readJson(confirmationPath).all_operations_completed===true;
const complete=done.length===21&&summary.operation_effect_failures.length===0&&confirmed;
const unreported=done.reduce((sum,c)=>sum+c.oracle.filter(o=>['copy','ambiguous'].includes(o.status)&&!c.resolved.ambiguous.some(a=>a.observation===o.observation)).length,0);
const uuidGroups=done.reduce((sum,c)=>sum+c.duplicate_groups_detected.filter(g=>g.kind==='uuid').length,0);
summary.manual_confirmation_required=!confirmed;summary.manual_confirmation_ref=confirmed?path.relative(ROOT,confirmationPath):null;
summary.criteria_results={tracking:{numerator:summary.tracked,denominator:summary.clear_survivors,met:summary.tracked===summary.clear_survivors},wrong:{actual:summary.wrong,met:summary.wrong===0},duplicate_uuid_groups:{expected:12,detected:uuidGroups,met:uuidGroups===12},new_copy:{correct:summary.correct_new+summary.automatically_confirmed_copies,total:summary.expected_new+summary.expected_copies,met:summary.correct_new===summary.expected_new&&summary.automatically_confirmed_copies===summary.expected_copies},unreported_ambiguity:{actual:unreported,met:unreported===0}};
summary.verdict=complete?(Object.values(summary.criteria_results).every(x=>x.met)?'provisional_pass_against_unapproved_proposals':'proposed_criteria_not_met'):'not_final_until_all_cases_and_manual_confirmations_complete';
json(path.join(root,'identity-summary-'+evaluationLabel+'.json'),summary);
