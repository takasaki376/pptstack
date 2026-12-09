// Run from the target Work conversation. It does not authenticate its own origin.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {exchange} from './pipe-client.mjs';
import {ROOT,inside,slug,sha,json,readJson,sourceIdentity} from '../../core/model.mjs';
const args=process.argv.slice(2);let run=null;
if(args.length===2&&args[0]==='--run-id')run=slug(args[1]);
if(!run)throw Error('usage: remaining-cases.mjs --run-id <run containing completed normal-1>');
const base=inside(ROOT,path.join('poc/runs',run,'PoC02'));
const driver=inside(base,'remaining-suite');
if(fs.existsSync(driver))throw Error('既存suiteを上書きしない。別runで再試験する');
const first=readJson(path.join(base,'normal-1/result.json'));
assert.equal(first.exit_code,0);assert.equal(first.semantic_comparison?.pass,true);assert.equal(sha(inside(ROOT,first.output_path)),first.output_hash);
fs.mkdirSync(driver,{recursive:true});
const input='poc/fixtures/FX01/design.json',inputHash=sha(inside(ROOT,input));
const firstResultHash=sha(path.join(base,'normal-1/result.json'));
const firstEngineHash=sha(inside(ROOT,first.engine_result));
const engineDir=path.dirname(inside(ROOT,first.engine_result));
const cases=[];
const request=id=>({input,permission:'synthetic-FX01-only',connected:true,caller:'desktop-work',run_id:run,case_id:id,request_id:id});
json(path.join(driver,'request.json'),{run_id:run,caller_claim:'desktop-work',target_origin_requires_user_confirmation:true,protocol:'local stdio pipe; two phase accept/commit',engine_files:sourceIdentity(),input_hash:inputHash,started_at:new Date().toISOString()});
async function trial(id,req,expected,options={}){
  const dir=inside(driver,id);fs.mkdirSync(dir);
  json(path.join(dir,'request.json'),{request:req,expected_exit:expected,disconnect_after_accept:options.disconnect??false});
  const before=sha(inside(ROOT,input));
  const response=await exchange(req,options);
  fs.writeFileSync(path.join(dir,'stdout.log'),response.stdout);fs.writeFileSync(path.join(dir,'stderr.log'),response.stderr);
  json(path.join(dir,'transport.json'),{...response,stdout:undefined,stderr:undefined});
  const result={case_id:id,execution_exit:response.exit_code,expected_exit:expected,expectation_met:response.exit_code===expected,
    input_preserved:before===sha(inside(ROOT,input)),result:response.result,desktop_origin:'caller_claim_pending_manual_confirmation'};
  if(expected===0)result.expectation_met&&=response.result?.replay===true||response.result?.semantic_comparison?.pass===true;
  if(options.disconnect)result.expectation_met&&=response.messages.some(m=>m.event==='accepted')&&response.result?.engine_started===false;
  json(path.join(dir,'result.json'),result);cases.push(result);
  json(path.join(dir,'evidence-manifest.json'),{files:fs.readdirSync(dir).map(p=>({path:p,sha256:sha(path.join(dir,p))})),na:{output_pptx:response.result?.output_path??'生成前拒否/切断で未生成、または既存出力の再送',screenshots:'Work会話での依頼と返却を利用者確認する。自動UI操作なし',metrics:'正常生成の内側engine resultを参照'}});
  console.log(JSON.stringify({case_id:id,exit:response.exit_code,expectation_met:result.expectation_met}));
  assert.equal(result.expectation_met,true,id);assert.equal(result.input_preserved,true,id);
  return result;
}
try{
  await trial('normal-2',request('normal-2'),0);
  await trial('normal-3',request('normal-3'),0);
  await trial('outside-folder',{...request('outside-folder'),input:'../outside/design.json'},2);
  await trial('unauthorized-input',{...request('unauthorized-input'),permission:'none'},4);
  const cut=await trial('disconnected-pipe',request('disconnected-pipe'),5,{disconnect:true});
  assert.equal(fs.existsSync(path.join(base,'disconnected-pipe')),false);
  const duplicate=await trial('duplicate-request',request('normal-1'),0);
  assert.equal(duplicate.result.replay,true);
  assert.equal(sha(path.join(base,'normal-1/result.json')),firstResultHash);
  assert.equal(sha(inside(ROOT,first.output_path)),first.output_hash);
  assert.equal(sha(path.join(engineDir,'result.json')),firstEngineHash);
  const summary={poc_id:'PoC02',phase:'initial',run_id:run,execution_status:'completed',normal_success:3,normal_planned:3,
    abnormal_expected_results:4,abnormal_planned:4,abnormal_exit_codes:[2,4,5,0],original_input_preserved:sha(inside(ROOT,input))===inputHash,
    disconnected_engine_started:cut.result.engine_started,duplicate_replay:true,duplicate_output_preserved:true,duplicate_engine_result_preserved:true,
    input_hash:inputHash,engine_files:sourceIdentity(),cases:cases.map(c=>({id:c.case_id,exit:c.execution_exit,expectation_met:c.expectation_met})),
    desktop_origin:'must_match_user_confirmed_Work_request_and_return',mandatory_UI_confirmation:'pending',
    disconnect_scope:'Actual local stdio pipe EOF after valid request accepted, before generation commit; not whole Work application/network loss',
    criteria_status:'proposed_unapproved',finished_at:new Date().toISOString()};
  json(path.join(driver,'suite.json'),summary);console.log(JSON.stringify(summary));
}catch(e){json(path.join(driver,'suite-failure.json'),{error:e.message,cases,finished_at:new Date().toISOString()});throw e;}
