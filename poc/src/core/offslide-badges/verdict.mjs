// Final AND aggregation. Missing/unverified/failed inputs never become pass.
// Stale pass reuse is prevented by requiring per-run recomputation upstream;
// this module only combines explicitly supplied fresh results.
export function aggregateAC(results){
 // results: {AC01:{pass:bool,evidence:[...]}, ...}
 const acs=['AC01','AC02','AC03','AC04'];
 const out={};let all=true;
 for(const ac of acs){
  const r=results[ac];
  const pass=!!(r&&r.pass===true&&Array.isArray(r.evidence)&&r.evidence.length>0);
  out[ac]={pass,evidence:r&&r.evidence||[],detail:r&&r.detail||null,reason:pass?null:(r?'criteria not met or evidence missing':'missing result')};
  if(!pass)all=false;
 }
 return {pass:all,acs:out,verdict:all?'PASS':'FAIL'};
}
// Composite pass for one deletion trial: every part must be explicitly true.
// Missing/undefined parts are failures (fail closed).
export function trialCompositePass(parts){
 const keys=['verify_deletion','sync_design_report','reopen_ok','preservation'];
 for(const k of keys){const p=parts&&parts[k];if(!p||p.pass!==true)return {pass:false,failed:k}}
 return {pass:true};
}
// Aggregate preservation checks. notes.identical may be true or 'no_notes_parts';
// any error field or unexpected value fails closed.
export function preservationAggregate(p){
 if(!p)return {pass:false,reason:'missing'};
 if(p.theme&&p.theme.error)return {pass:false,reason:'theme_error'};
 if(!p.theme||p.theme.identical!==true)return {pass:false,reason:'theme'};
 if(p.notes&&p.notes.error)return {pass:false,reason:'notes_error'};
 if(!p.notes||(p.notes.identical!==true&&p.notes.identical!=='no_notes_parts'))return {pass:false,reason:'notes'};
 if(p.slide_content&&p.slide_content.error)return {pass:false,reason:'slide_content_error'};
 if(!p.slide_content||p.slide_content.pass!==true)return {pass:false,reason:'slide_content'};
 return {pass:true};
}
// Audit observed case evidence entries against expected case IDs.
// entries: [{case_id, run_id, sha256, path}]. expectedSha: {case_id: sha256} optional.
// Detects missing/duplicate/wrong-run/hash/path defects. Fail closed.
export function auditCaseSet(expectedIds,entries,{expectedRunId,expectedSha}={}){
 const problems=[];const seen={};
 for(const e of entries||[]){
  if(!e||typeof e.case_id!=='string'){problems.push({code:'BAD_ENTRY'});continue}
  seen[e.case_id]=(seen[e.case_id]||0)+1;
  if(expectedRunId&&e.run_id!==expectedRunId)problems.push({code:'WRONG_RUN',case_id:e.case_id,run_id:e.run_id});
  if(expectedSha&&expectedSha[e.case_id]&&e.sha256!==expectedSha[e.case_id])problems.push({code:'HASH_MISMATCH',case_id:e.case_id});
  if(!e.path||typeof e.path!=='string')problems.push({code:'PATH_MISSING',case_id:e.case_id});
 }
 for(const id of expectedIds||[])if(!seen[id])problems.push({code:'MISSING_CASE',case_id:id});
 for(const [id,c] of Object.entries(seen))if(c>1)problems.push({code:'DUPLICATE_CASE',case_id:id,count:c});
 for(const id of Object.keys(seen))if(!(expectedIds||[]).includes(id))problems.push({code:'UNKNOWN_CASE',case_id:id});
 return {pass:problems.length===0,problems,observed:Object.keys(seen).length,expected:(expectedIds||[]).length};
}
// Final run verdict. Human/screen evidence and preflight are hard gates:
// claimed AC pass without them cannot become PASS.
export function finalRunVerdict({acs,human,preflight}={}){
 const problems=[];
 const pfOk=!!(preflight&&preflight.pass===true);
 if(!pfOk)problems.push({code:'PREFLIGHT_NOT_PASSED'});
 const h=human||{};
 const need={edit_screen:6,show_screen:6,print_preview:6,png_visual:6,manual_delete:3};
 const humanMissing=Object.entries(need).filter(([k,n])=>(h[k]??0)<n).map(([k])=>k);
 if(h.screens_valid!==true)humanMissing.push('screens_valid');
 const ac01=!!(acs&&acs.AC01&&acs.AC01.pass===true&&pfOk);
 const ac02=!!(acs&&acs.AC02&&acs.AC02.pass===true&&humanMissing.length===0);
 const ac03=!!(acs&&acs.AC03&&acs.AC03.pass===true&&(h.manual_delete??0)>=3);
 const ac04=!!(acs&&acs.AC04&&acs.AC04.pass===true);
 const out={AC01:{pass:ac01},AC02:{pass:ac02},AC03:{pass:ac03},AC04:{pass:ac04}};
 const all=ac01&&ac02&&ac03&&ac04;
 const verdict=all?'PASS':(humanMissing.length||!pfOk?'INCOMPLETE':'FAIL');
 return {pass:all,verdict,acs:out,problems,missing_human:humanMissing,
  preflight_late:!!(preflight&&preflight.late===true)};
}
// Judge one exclusion control file result against its expected condition.
export function judgeExclusionCondition(condId,result){
 // result: evaluateDeck() output for the control file
 if(result.status==='STOP'){
  return condId==='wrong-slide-group-id'?{pass:true,reason:'fail-closed stop as expected'}:{pass:false,reason:'unexpected STOP'};
 }
 const v=result.totals.violations,e=result.totals.excluded;
 switch(condId){
  case 'ok-excluded':return (e===1&&v===0)?{pass:true}:{pass:false,reason:`excluded=${e} violations=${v}`};
  case 'unregistered-overflow':return (v>=1&&e===0)?{pass:true}:{pass:false,reason:`excluded=${e} violations=${v}`};
  case 'badge-intrude-1pt':return (v>=1&&e===0)?{pass:true}:{pass:false,reason:`excluded=${e} violations=${v}`};
  case 'same-name-diff-id':return (v>=1&&e===0)?{pass:true}:{pass:false,reason:`excluded=${e} violations=${v}`};
  case 'child-intrude-1pt':return (v>=1&&e===0)?{pass:true}:{pass:false,reason:`excluded=${e} violations=${v}`};
  case 'wrong-slide-group-id':return {pass:false,reason:'expected STOP but evaluated OK'};
  default:return {pass:false,reason:'unknown condition'};
 }
}
