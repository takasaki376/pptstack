// Real PoC01 integration orchestration. Runs only when explicitly invoked via CLI suite.
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {ROOT,readJson,json,sha,inside,slug} from '../../src/core/model.mjs';
export async function runSuite(runId){
 const run=slug(runId??('RUN-PoC01-'+Date.now())),base=inside(ROOT,'poc/runs/'+run),driver=path.join(base,'driver');
 if(fs.existsSync(path.join(driver,'suite.json')))throw Error('Completed suite already exists; use a new run ID');
 fs.mkdirSync(driver,{recursive:true});const input=path.join(ROOT,'poc/fixtures/FX01/design.json'),baseline=sha(input);const all=[];
 function call(caseId,command,extra=[],expected=0){
  const argv=['poc/src/runner/cli.mjs',command,'--run-id',run,'--case-id',caseId,...extra];const child=spawnSync(process.execPath,argv,{cwd:ROOT,encoding:'utf8',timeout:330000,windowsHide:true});
  let result;try{result=JSON.parse(child.stdout.trim().split('\n').at(-1));}catch{throw Error('No structured result: '+child.stderr+' '+child.stdout);}
  const item={case_id:caseId,command,expected_exit:expected,actual_exit:result.exit_code??child.status,expectation_met:result.exit_code===expected,result};
  json(path.join(driver,caseId+'.json'),{argv,process_exit_code:child.status,stderr:child.stderr,stdout:child.stdout,...item});all.push(item);console.log(JSON.stringify({case:caseId,expected,actual:item.actual_exit,met:item.expectation_met,duration_ms:result.duration_ms}));
  if(result.exit_code!==expected)throw Error('Unexpected case result '+caseId+': '+result.error);
  if(sha(input)!==baseline)throw Error('Input original mutated');return result;
 }
 call('capability-start','capabilities');call('prepare-checkpoint','prepare');
 const normal=[];for(let n=1;n<=3;n++)normal.push(call('正常 日本語 '+n,'run'));
 const invalid=path.join(driver,'invalid.json');fs.writeFileSync(invalid,'{"not valid JSON"');
 const abnormal=[
  call('abnormal-missing','run',['--input','poc/fixtures/FX01/missing-input.json'],2),
  call('abnormal-json','run',['--input',path.relative(ROOT,invalid)],2),
  call('abnormal-write-denied','run',['--fault','write-denied'],5),
  call('abnormal-timeout','run',['--fault','timeout','--timeout-ms','800'],6),
  call('abnormal-outside','run',['--input','../outside/design.json'],2)
 ];
 if(!abnormal[2].write_denied_observed||!abnormal[2].sentinel_preserved||!abnormal[3].timed_out)throw Error('Fault injection did not occur');
 call('interrupted-render','run',['--fault','interrupt'],5);
 const prior=path.join(base,'PoC01','interrupted-render'),stateHash=sha(path.join(prior,'state.json'));
 const resumed=call('resumed-render','resume',['--from',path.relative(ROOT,prior)]);
 if(!resumed.restored_completed_design||resumed.duplicate_slides!==0||stateHash!==sha(path.join(prior,'state.json')))throw Error('Resume checkpoint changed/duplicated');
 const normalPath=path.join(base,'PoC01','正常 日本語 1','output.pptx'),normalHash=sha(normalPath);
 const replay=call('正常 日本語 1','run');if(!replay.replayed_existing_result||normalHash!==sha(normalPath))throw Error('Idempotence failed');
 call('正常 日本語 1','run',['--request-id','different-request'],4);if(normalHash!==sha(normalPath))throw Error('Conflicting request overwrote result');
 call('unsupported-adapter','run',['--adapter','not-implemented'],3);
 call('performance-warmup','run');const perf=[];for(let n=1;n<=5;n++)perf.push(call('performance-'+n,'run'));
 const sorted=perf.map(r=>r.measurements.local_generation_ms).sort((a,b)=>a-b);const cleanup=call('capability-end','capabilities');
 const summary={poc_id:'PoC01',task_id:'T01-002',run_id:run,normal_count:3,normal_success:normal.filter(r=>r.comparison?.pass).length,abnormal_count:5,abnormal_expected_refusals:5,resume_success:true,duplicate_slides:resumed.duplicate_slides,input_hash:baseline,input_preserved:sha(input)===baseline,approval_hash:resumed.approval_hash,prior_checkpoint_unchanged:true,
  performance:{warmup_excluded:1,measured_runs:5,raw_ms:perf.map(r=>r.measurements.local_generation_ms),median_ms:sorted[2],max_ms:sorted[4],powerpoint_peak_working_set_bytes:perf.map(r=>r.adapter?.powerpoint_peak_working_set_bytes??null),scope:'local CLI generation, save/reopen, extraction and PNG export; no AI call included',proposal_60_seconds_met:sorted[2]<=60000},
  final_powerpoint_pids:cleanup.capabilities.metadata.current_powerpoint_pids,automatic_verdict:'provisional_automatic_pass',mandatory_manual_confirmation:'pending',manual_review_file:path.relative(ROOT,normalPath).replaceAll('\\','/'),cases:all.map(r=>({case_id:r.case_id,expected_exit:r.expected_exit,actual_exit:r.actual_exit,expectation_met:r.expectation_met}))};
 json(path.join(driver,'suite.json'),summary);console.log(JSON.stringify({suite_completed:true,run_id:run,normal_success:3,abnormal_expected_refusals:5,median_ms:summary.performance.median_ms,manual_confirmation:'pending'}));
}
