import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ROOT,inside,slug,sha,readJson,json,sourceIdentity,PocError} from '../../core/model.mjs';

export const INPUT='poc/fixtures/FX01/design.json';
const EXPECTED='poc/expected/FX01/expected.json';
const baseline=readJson(path.join(ROOT,'poc/src/integrations/file-handoff/baseline.json'));
export function validateRequest(request){
  if(!request||typeof request!=='object')throw new PocError(2,'request object required');
  const input=inside(ROOT,request.input??INPUT);
  if(input!==path.join(ROOT,INPUT))throw new PocError(4,'FX01以外は許可していない');
  if(request.permission!=='synthetic-FX01-only')throw new PocError(4,'入力利用許可なし');
  if(request.connected!==true)throw new PocError(5,'接続状態未確認/切断注入。生成しない');
  if(!['desktop-work','codex-fallback'].includes(request.caller))throw new PocError(2,'caller required');
  slug(request.run_id);slug(request.case_id);
  if(sha(input)!==baseline.input_hash||sha(path.join(ROOT,EXPECTED))!==baseline.expected_hash)throw new PocError(4,'固定した入力/期待値が変わっている');
  if(JSON.stringify(sourceIdentity())!==JSON.stringify(baseline.engine_files))throw new PocError(4,'PoC01とエンジン版が異なる');
  return input;
}

export function execute(request){
  const started=new Date().toISOString();
  // No desktop transport is installed by this wrapper; caller is a claim requiring UI evidence.
  const input=validateRequest(request);
  const run=slug(request.run_id),id=slug(request.case_id);
  const dir=inside(path.join(ROOT,'poc/runs'),path.join(run,'PoC02',id));
  const signature=JSON.stringify({input_hash:sha(input),caller:request.caller,request_id:request.request_id??id});
  const existing=path.join(dir,'result.json');
  if(fs.existsSync(existing)){
    const prior=readJson(existing);
    if(prior.request_signature!==signature)throw new PocError(4,'同じcaseの異なる要求は停止');
    if(prior.execution_status!=='completed')throw new PocError(4,'失敗caseは別IDで再試験する');
    if(sha(inside(ROOT,prior.output_path))!==prior.output_hash)throw new PocError(4,'既存成果物が変わっている');
    return {...prior,replay:true};
  }
  if(fs.existsSync(dir))throw new PocError(4,'既存ケースの上書き拒否');
  fs.mkdirSync(dir,{recursive:true});
  json(path.join(dir,'request.json'),{...request,request_signature:signature,started_at:started,origin_verification:'caller_claim_only_requires_user_UI_confirmation',baseline});
  // Keep PoC01 engine byte-identical; its own output namespace stays PoC01.
  const engineRun=slug(run+'-engine');
  const argv=['poc/src/runner/cli.mjs','run','--input',INPUT,'--expected',EXPECTED,'--run-id',engineRun,'--case-id',id,'--request-id',request.request_id??id];
  json(path.join(dir,'engine-command.json'),{executable:process.execPath,args:argv});
  const child=spawnSync(process.execPath,argv,{cwd:ROOT,encoding:'utf8',windowsHide:true,timeout:330000});
  fs.writeFileSync(path.join(dir,'stdout.log'),child.stdout??'');fs.writeFileSync(path.join(dir,'stderr.log'),child.stderr??'');
  const engineDir=inside(ROOT,path.join('poc/runs',engineRun,'PoC01',id));
  const engineResult=fs.existsSync(path.join(engineDir,'result.json'))?readJson(path.join(engineDir,'result.json')):null;
  let output=null;
  if(child.status===0&&engineResult?.comparison?.pass){
    const source=inside(ROOT,engineResult.output_path);output=path.join(dir,'output.pptx');fs.copyFileSync(source,output,fs.constants.COPYFILE_EXCL);
  }
  const result={poc_id:'PoC02',phase:'initial',case_id:id,caller:request.caller,origin_verification:'unverified_until_manual_UI_evidence',request_signature:signature,
    execution_status:output?'completed':'failed',exit_code:output?0:(child.status??5),engine_result:path.relative(ROOT,path.join(engineDir,'result.json')).replaceAll('\\','/'),
    input_hash:sha(input),engine_files:sourceIdentity(),semantic_comparison:engineResult?.comparison??null,output_path:output?path.relative(ROOT,output).replaceAll('\\','/'):null,output_hash:output?sha(output):null,
    desktop_case_verdict:'not_evaluated_requires_actual_desktop_request_and_result_confirmation',fallback_is_NF04_pass:false,finished_at:new Date().toISOString()};
  json(existing,result);
  json(path.join(dir,'evidence-manifest.json'),{files:fs.readdirSync(dir).map(name=>({path:name,sha256:sha(path.join(dir,name))})),external_storage:false,git_excluded:true,na:{screenshots:'画面自動操作は禁止。実機画面確認は利用者に依頼、未採取は合格にしない',images:'既存エンジン側のslide PNGを参照',metrics:'エンジンresultを参照、連携性能は未評価'}});
  return result;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const values={};const args=process.argv.slice(2);while(args.length){const k=args.shift();if(!['--run-id','--case-id','--caller','--input','--permission','--connected','--request-id'].includes(k)||!args.length)throw new PocError(2,'不正な引数');values[k.slice(2).replaceAll('-','_')]=args.shift();}
    const result=execute({...values,connected:values.connected==='true'});console.log(JSON.stringify(result));process.exitCode=result.exit_code;
  }catch(e){console.log(JSON.stringify({poc_id:'PoC02',execution_status:'rejected',exit_code:e instanceof PocError?e.code:5,error:e.message,desktop_case_verdict:'not_evaluated'}));process.exitCode=e instanceof PocError?e.code:5;}
}
