import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {spawn} from 'node:child_process';
import {ROOT,PocError,readJson,sha,digest,inside,slug,json,validateDesign,compare,sourceIdentity} from '../core/model.mjs';
const powershell='C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const worker=path.join(ROOT,'poc/src/adapters/com-powershell/worker.ps1');
const commands=['capabilities','validate','prepare','run','resume','inspect','report','suite'];
const start=performance.now();const args=process.argv.slice(2),command=args.shift();const opt={};
let caseDir=null,state=null,sourceInput=null,adapterInput=null,sourceHash=null,expectedPath=null,expectedHash=null,request=null,timedOut=false;
function parse(){while(args.length){const key=args.shift();if(!key.startsWith('--'))throw new PocError(2,'引数は--key valueで指定');const name=key.slice(2);if(['dry-run','help'].includes(name)){opt[name]=true;continue;}if(!['input','expected','run-id','case-id','request-id','adapter','fault','from','timeout-ms'].includes(name)||args[0]===undefined||args[0].startsWith('--'))throw new PocError(2,'不正な引数 '+key);opt[name]=args.shift();}}
function evidenceFiles(dir){const files=[];function walk(p){for(const ent of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,ent.name);if(ent.isDirectory())walk(f);else if(!['evidence-manifest.json'].includes(ent.name))files.push({path:path.relative(dir,f).replaceAll('\\','/'),sha256:sha(f),size_bytes:fs.statSync(f).size});}}walk(dir);return files;}
function establishCase(){const run=slug(opt['run-id']??('RUN-'+new Date().toISOString().replace(/[:.]/g,'-'))),id=slug(opt['case-id']??command??'invalid');const base=inside(ROOT,'poc/runs');fs.mkdirSync(base,{recursive:true});const dir=inside(base,path.join(run,'PoC01',id));return {dir,run,id};}
async function bridge(action,extra=[]){
 const response=path.join(caseDir,'adapter-response.json');const params=['-NoLogo','-NoProfile','-NonInteractive','-File',worker,'-Action',action,'-InputFile',adapterInput??sourceInput??'','-OutputFile',path.join(caseDir,'.staging-output.pptx'),'-EvidenceDirectory',caseDir,'-ResponseFile',response,...extra];
 json(path.join(caseDir,'adapter-command.json'),{executable:powershell,args:params,execution_policy_override:false});
 const timeout=Number(opt['timeout-ms']??300000);if(!Number.isFinite(timeout)||timeout<50||timeout>900000)throw new PocError(2,'timeout-ms must be 50..900000');
 const before=performance.now();const outcome=await new Promise(resolve=>{const child=spawn(powershell,params,{cwd:ROOT,windowsHide:true,stdio:['ignore','pipe','pipe']});let out='',err='',finished=false;
  child.stdout.on('data',x=>{out+=x.toString('utf8')});child.stderr.on('data',x=>{err+=x.toString('utf8')});
  const timer=setTimeout(()=>{timedOut=true;child.kill();},timeout);
  child.on('error',e=>{if(finished)return;finished=true;clearTimeout(timer);resolve({code:5,error:e.message,out,err})});child.on('close',(code,signal)=>{if(finished)return;finished=true;clearTimeout(timer);resolve({code,signal,out,err,child_pid:child.pid})});
 });fs.writeFileSync(path.join(caseDir,'stdout.log'),outcome.out??'');fs.writeFileSync(path.join(caseDir,'stderr.log'),outcome.err??'');
 json(path.join(caseDir,'adapter-exit.json'),{...outcome,out:undefined,err:undefined,duration_ms:performance.now()-before,timed_out:timedOut});
 if(timedOut)throw new PocError(6,'監視時間超過。試験用ハングはCOM起動前に注入。PowerPointの一括終了はしない');
 if(outcome.error)throw new PocError(5,outcome.error);
 if(!fs.existsSync(response))throw new PocError(5,'COM adapter did not leave a structured response');
 const value=readJson(response);if(action!=='metadata'&&!value.success)throw new PocError(5,value.error??'COM adapter failed');return value;
}
function finish(code,extra={}){
 let preserved=null;if(sourceInput&&sourceHash&&fs.existsSync(sourceInput))preserved=sha(sourceInput)===sourceHash;
 if(preserved===false){code=4;extra.error='入力原本hashが変わったため完了扱いを拒否';}
 const result={poc_id:'PoC01',run_id:request?.run_id??opt['run-id']??null,case_id:request?.case_id??opt['case-id']??null,request_id:request?.request_id??opt['request-id']??null,
  adapter_id:'com-powershell',adapter_version:'0.1',input_hash:sourceHash,expected_hash:expectedHash,execution_status:code===0?'completed':code===6?'timed_out':code===3?'unsupported':code===4?'stopped':'failed',exit_code:code,
  measurements:extra.measurements??null,criteria_version:'0.1',criteria_approval:'proposed_unapproved',verdict:code===0&&extra.comparison?.pass?'provisional_automatic_pass_manual_pending':code===0?'not_evaluated':'not_evaluated_as_normal_case',
  input_preserved:preserved,approval_hash:state?.approval_hash??null,duration_ms:performance.now()-start,manual_confirmation:'pending',...extra};
 if(caseDir){json(path.join(caseDir,'result.json'),result);json(path.join(caseDir,'metrics.json'),{duration_ms:result.duration_ms,measurements:result.measurements,input_preserved:preserved,automatic_comparison:result.comparison??null});
  fs.writeFileSync(path.join(caseDir,'manual-check.md'),'# 通常操作確認\n\n未確認。自動COM編集・再開封・PNG取得は通常UIでの編集確認と区別する。PoC報告の利用者確認へ参照する。\n');
  fs.writeFileSync(path.join(caseDir,'result.md'),`# PoC01 ${result.case_id}\n\n- 実行状態：${result.execution_status}\n- 終了コード：${code}\n- 機能判定：${result.verdict}\n- 必須通常操作：未確認\n`);
  for(const f of ['stdout.log','stderr.log'])if(!fs.existsSync(path.join(caseDir,f)))fs.writeFileSync(path.join(caseDir,f),'');
  json(path.join(caseDir,'evidence-manifest.json'),{version:'0.1',task_id:'T01-002',poc_id:'PoC01',run_id:result.run_id,case_id:result.case_id,data_classification:'synthetic_local_only',git_tracking:'excluded_poc_runs',files:evidenceFiles(caseDir),na:{output_pptx:fs.existsSync(path.join(caseDir,'output.pptx'))?null:'失敗/準備/metadata/inspectでは生成済みPPTXを要求しない。部分出力は別保持',before_image:'入力FX01はJSON。入力PPTXのbefore画像は非該当',overlay:'PoC01の独立期待値は文字/数値/論理ID。画像差評価の正解画像は未定義。視覚的通常確認は未確認のまま残す'}});
 }console.log(JSON.stringify(result));process.exitCode=code;return result;
}
async function main(){
 parse();if(command==='--help'||opt.help){console.log('PoC01 CLI: capabilities|validate|prepare|run|resume|inspect|report --input <repo path> --run-id <id> --case-id <id> [--expected <path>] [--request-id <id>] [--fault write-denied|timeout|interrupt]');return;}
 if(!commands.includes(command))throw new PocError(2,'未定義コマンド');
 if(command==='suite'){const {runSuite}=await import('../../tests/runner/run-suite.mjs');await runSuite(opt['run-id']);return;}
 if(command==='report'){
  const base=inside(ROOT,opt.from??'poc/runs');const reports=[];function walk(p){for(const x of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,x.name);if(x.isDirectory())walk(f);else if(x.name==='result.json')reports.push(readJson(f));}}walk(base);console.log(JSON.stringify({poc_id:'PoC01',case_count:reports.length,cases:reports.map(r=>({run_id:r.run_id,case_id:r.case_id,exit_code:r.exit_code,verdict:r.verdict})),manual_verdict:'requires_report_review'}));return;
 }
 if(opt.adapter&&opt.adapter!=='com-powershell')throw new PocError(3,'未対応adapter。無言の代替はしない');
 if(opt.fault&&!['write-denied','timeout','interrupt'].includes(opt.fault))throw new PocError(2,'未定義fault');
 if(command==='resume'){
  const prior=inside(ROOT,opt.from??'');const checkpoint=readJson(path.join(prior,'state.json'));
  if(checkpoint.completed_design!==true||sha(inside(ROOT,checkpoint.original_input))!==checkpoint.design_hash||digest(readJson(inside(ROOT,checkpoint.original_input)).approval)!==checkpoint.approval_hash)throw new PocError(4,'再開元の完了設計/承認が変わっている');
  opt.input=checkpoint.original_input;opt.expected=checkpoint.expected_file;state={...checkpoint,resume_from:path.relative(ROOT,prior).replaceAll('\\','/')};
 }
 if(command!=='capabilities'){
  sourceInput=inside(ROOT,opt.input??'poc/fixtures/FX01/design.json');expectedPath=inside(ROOT,opt.expected??'poc/expected/FX01/expected.json');
  if(!fs.existsSync(sourceInput))throw new PocError(2,'入力ファイルがない');sourceHash=sha(sourceInput);
  if(command!=='inspect'){
   let design;try{design=readJson(sourceInput);}catch{throw new PocError(2,'入力JSONが不正');}validateDesign(design);
   if(!fs.existsSync(expectedPath))throw new PocError(2,'独立期待値がない');expectedHash=sha(expectedPath);
   state={...state,version:'0.1',completed_design:true,design_hash:sourceHash,approval_hash:digest(design.approval),original_input:path.relative(ROOT,sourceInput).replaceAll('\\','/'),expected_file:path.relative(ROOT,expectedPath).replaceAll('\\','/')};
   if(opt['dry-run']){console.log(JSON.stringify({poc_id:'PoC01',validated:true,design_hash:sourceHash,approval_hash:state.approval_hash,dry_run:true,side_effects:false}));return;}
  }
 }
 const chosen=establishCase();caseDir=chosen.dir;
 const signature=digest({command,input_hash:sourceHash,expected_hash:expectedHash,fault:opt.fault??null,adapter:'com-powershell',timeout:opt['timeout-ms']??300000,from:opt.from??null});
 const requestId=slug(opt['request-id']??chosen.id);
 if(fs.existsSync(caseDir)){
  const original=path.join(caseDir,'request.json'),result=path.join(caseDir,'result.json');if(fs.existsSync(original)&&fs.existsSync(result)){const old=readJson(original);if(old.request_id===requestId&&old.signature===signature){console.log(JSON.stringify({...readJson(result),replayed_existing_result:true}));process.exitCode=readJson(result).exit_code;return;}}
  caseDir=inside(path.join(ROOT,'poc/runs'),path.join(chosen.run,'PoC01',chosen.id+'-conflict-'+crypto.randomUUID()));throw new PocError(4,'既存case/requestの上書きはしない');
 }
 fs.mkdirSync(caseDir,{recursive:true});request={poc_id:'PoC01',run_id:chosen.run,case_id:chosen.id,request_id:requestId,signature,command,argv:process.argv.slice(2),cwd:process.cwd(),origin:'Codex agent exec_command from user T01-002 request',natural_language_request:'T01-002をお願いします。不明点があれば質問してください。',created_at:new Date().toISOString()};json(path.join(caseDir,'request.json'),request);
 json(path.join(caseDir,'environment.json'),{runtime:process.version,platform:process.platform,architecture:process.arch,cwd:ROOT,source_files:sourceIdentity(),recorded_at:new Date().toISOString()});
 json(path.join(caseDir,'input-manifest.json'),{original_input:sourceInput,input_hash:sourceHash,expected:expectedPath,expected_hash:expectedHash,data_classification:'synthetic'});
 if(command==='capabilities'){const metadata=await bridge('metadata');return finish(0,{capabilities:{implemented:['capabilities','validate','prepare','run','resume','inspect','report'],supported_design:'FX01 only',unsupported:['PoC02 connector','arbitrary presentations','production schema'],metadata,com_execution_verified:false}});}
 if(state){json(path.join(caseDir,'completed-design.json'),readJson(sourceInput));json(path.join(caseDir,'state.json'),state);const copyDir=path.join(caseDir,'日本語 入力');fs.mkdirSync(copyDir);adapterInput=path.join(copyDir,'design.json');fs.copyFileSync(sourceInput,adapterInput);fs.copyFileSync(expectedPath,path.join(copyDir,'expected.json'));if(sha(adapterInput)!==sourceHash)throw new PocError(4,'コピーhash不一致');}
 if(['validate','prepare'].includes(command))return finish(0,{validated:true,prepared:command==='prepare',state});
 const config=readJson(path.join(ROOT,'poc/config/execution.yaml'));
 if(config.allow_experiments!==true||config.authorized_targets?.includes('PoC01')!==true||config.storage.actual_location_confirmed!==true||config.poc01_authorization?.powerpoint_user_attested_licensed!==true)throw new PocError(4,'PoC01の許可・保存・PowerPoint通常利用の確認が必要');
 if(opt.fault==='write-denied'){
  const probe=path.join(caseDir,'write-probe.txt');fs.writeFileSync(probe,'preserve this sentinel');const before=sha(probe);fs.chmodSync(probe,0o444);let denied=false;try{fs.writeFileSync(probe,'must not replace')}catch(e){denied=['EACCES','EPERM','EROFS'].includes(e.code);}finally{fs.chmodSync(probe,0o666);}json(path.join(caseDir,'write-denied-probe.json'),{denied,before_hash:before,after_hash:sha(probe),permission_scope:'only this new sentinel; restored'});if(!denied)throw new PocError(5,'書込禁止注入が成立しない。ケース不成立');return finish(5,{expected_failure:'write_denied',sentinel_preserved:sha(probe)===before,write_denied_observed:true});
 }
 const automatic=await bridge(command==='inspect'?'inspect':'render',opt.fault==='timeout'?['-SimulateHang']:opt.fault==='interrupt'?['-InterruptAfterFirstSlide']:[]);
 if(command==='inspect'){json(path.join(caseDir,'after.json'),automatic.after);return finish(0,{inspection:automatic.after,reopen_succeeded:true,adapter:automatic});}
 const normalized=s=>JSON.stringify(s.slides.map(x=>({id:x.id,shapes:x.shapes.map(y=>({id:y.id,text:y.text,rows:y.rows}))})));
 if(normalized(automatic.before)!==normalized(automatic.after))throw new PocError(5,'保存再開封前後で内容/ID差分');
 const comparison=compare(automatic.after,readJson(expectedPath));json(path.join(caseDir,'before.json'),automatic.before);json(path.join(caseDir,'after.json'),automatic.after);json(path.join(caseDir,'diff.json'),comparison);
 if(!comparison.pass)throw new PocError(5,'独立期待値と不一致');if(sha(sourceInput)!==sourceHash)throw new PocError(4,'保存前原本再確認失敗');
 const staging=path.join(caseDir,'.staging-output.pptx'),output=path.join(caseDir,'output.pptx');fs.linkSync(staging,output);fs.unlinkSync(staging);
 json(path.join(caseDir,'state.json'),{...state,render_completed:true,output_hash:sha(output),request_signature:signature});
 return finish(0,{comparison,output_path:path.relative(ROOT,output).replaceAll('\\','/'),reopen_succeeded:true,restored_completed_design:command==='resume',duplicate_slides:automatic.after.slides.length-3,measurements:{local_generation_ms:performance.now()-start},adapter:automatic});
}
try{await main();}catch(e){
 const code=e instanceof PocError?e.code:5;
 if(!caseDir){try{const chosen=establishCase();caseDir=chosen.dir;if(fs.existsSync(caseDir))caseDir=inside(path.join(ROOT,'poc/runs'),path.join(chosen.run,'PoC01',chosen.id+'-rejected-'+crypto.randomUUID()));fs.mkdirSync(caseDir,{recursive:true});request={run_id:chosen.run,case_id:path.basename(caseDir),request_id:opt['request-id']??chosen.id};json(path.join(caseDir,'request.json'),{...request,command,argv:process.argv.slice(2),rejected_before_write_to_pptx:true});json(path.join(caseDir,'input-manifest.json'),{original_input:sourceInput,input_hash:sourceHash});}catch{caseDir=null;}}
 finish(code,{error:e.message,timed_out:timedOut});
}
