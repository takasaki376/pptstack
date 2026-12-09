import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {spawnSync} from 'node:child_process';
import {planPatch} from '../protection/policy.mjs';import {patchParts} from '../patch/xml-patch.mjs';import {normalize} from '../snapshots/normalize.mjs';import {diff} from '../diff/compare.mjs';
export const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p));
const root=process.cwd();
export function inside(p){const abs=path.resolve(p),rel=path.relative(root,abs);if(rel.startsWith('..')||path.isAbsolute(rel)||!['poc/runs/','poc/fixtures/FX05/protection/'].some(r=>rel.replaceAll('\\','/').startsWith(r)))throw Error('PoC12 write outside allowed area');return abs;}
function write(p,v){inside(p);if(fs.existsSync(p))throw Error('Preserve '+p);fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');}
export function packageJobs(jobs,dir,label){
 const req=path.join(dir,label+'-request.json');write(req,jobs);const worker=path.resolve('poc/src/core/snapshots/package.ps1');const t=performance.now();const r=spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-File',worker,'-RequestFile',path.resolve(req)],{encoding:'utf8',windowsHide:true,timeout:60000});
 fs.writeFileSync(path.join(dir,label+'-stdout.log'),r.stdout??'');fs.writeFileSync(path.join(dir,label+'-stderr.log'),r.stderr??'');write(path.join(dir,label+'-execution.json'),{exit_code:r.status,duration_ms:performance.now()-t,worker_hash:hash(worker),error:r.error?.message??null});if(r.status!==0)throw Error('Package worker failed: '+(r.stderr??r.error?.message));
}
// Hooks only inject failures on isolated copies. They are never used on user files.
export function executeTransaction(request,{afterStage,beforeStage}={}){
 const {dir,Pfile,Dfile,Bfile,expectedPHash,expectedDHash,output,receipt,runtime,fault}=request;
 inside(dir);inside(Pfile);inside(Dfile);inside(output);inside(receipt);fs.mkdirSync(dir,{recursive:true});
 const finish=(exit_code,status,extra={})=>{const r={exit_code,status,...extra,applied:status==='published',output:status==='published'?output:null};write(path.join(dir,'result.json'),r);return r;};
 write(path.join(dir,'request.json'),request);
 if(runtime?.document_path&&path.resolve(runtime.document_path)!==path.resolve(Pfile))return finish(4,'stopped_runtime_document_mismatch');
 if(runtime?.saved===false)return finish(4,'stopped_unsaved_edit',{runtime});
 if(runtime?.unknown_open_state)return finish(4,'stopped_unknown_open_state');
 const openProbe=()=>spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-Command',"if(Get-Process POWERPNT -ErrorAction SilentlyContinue){exit 4}else{exit 0}"],{encoding:'utf8',windowsHide:true,timeout:10000}).status===0;
 if(!openProbe())return finish(4,'stopped_unknown_open_state');
 if(hash(Pfile)!==expectedPHash||hash(Dfile)!==expectedDHash)return finish(4,'stopped_stale_input');
 if(fs.existsSync(output)){
  if(fs.existsSync(receipt)){const prev=read(receipt);if(prev.P_sha256===expectedPHash&&prev.D_sha256===expectedDHash&&prev.output_sha256===hash(output))return finish(0,'already_published',{previous_receipt:receipt,duplicate_writes:0});}
  return finish(4,'stopped_existing_output');
 }
 const B=read(Bfile),D=read(Dfile),P=read(request.Psnapshot),pkg=read(request.Ppackage);
 const freshPath=path.join(dir,'fresh-package.json');
 packageJobs([{action:'read',input:path.resolve(Pfile),output:path.resolve(freshPath)}],dir,'bind-source');
 const fresh=read(freshPath),actualP=normalize(fresh,{source:P.source,verifiedLineage:true});
 const order=v=>Array.isArray(v)?v.map(order):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,order(v[k])])):v;
 const same=(a,b)=>JSON.stringify(order(a))===JSON.stringify(order(b));
 if(!same(pkg,fresh)||!same(P.entities,actualP.entities)||!same(P.issues,actualP.issues))return finish(4,'stopped_cache_content_binding');
 if(hash(Pfile)!==expectedPHash)return finish(4,'stopped_source_changed_during_extract');
 if(P.source_sha256!==expectedPHash)return finish(4,'stopped_snapshot_hash_mismatch');
 const plan=planPatch(B,P,D,request.protection);write(path.join(dir,'plan.json'),plan);
 if(plan.exit_code)return finish(plan.exit_code,'stopped_policy',{reasons:plan.reasons,allowed_deferred:plan.allowed.length});
 write(path.join(dir,'checkpoint-planned.json'),{completed_design:Dfile,D_sha256:expectedDHash,P_sha256:expectedPHash,plan_hash:hash(path.join(dir,'plan.json')),completed_stage:'design',allowed:plan.allowed.length});
 if(fault==='interrupt_after_plan')return finish(5,'interrupted_after_plan',{completed_stage:'design'});
 beforeStage?.();
 if(hash(Pfile)!==expectedPHash)return finish(4,'stopped_external_before_stage');
 const staged=path.join(dir,'staged.pptx');
 try{
  if(fault==='save_midway'){fs.copyFileSync(Pfile,staged,fs.constants.COPYFILE_EXCL);fs.truncateSync(staged,200);throw Error('Injected failure after partial staging write');}
  packageJobs([{action:'write',input:path.resolve(Pfile),output:path.resolve(staged),parts:patchParts(pkg,plan.allowed)},{action:'read',input:path.resolve(staged),output:path.resolve(path.join(dir,'staged-package.json'))}],dir,'stage');
  const actual=normalize(read(path.join(dir,'staged-package.json')),{source:staged,verifiedLineage:true});const expected=structuredClone(P);for(const r of plan.allowed)expected.entities[r.id].attrs[r.attribute]=r.after;
  const mismatches=diff(expected,actual);write(path.join(dir,'validation.json'),mismatches);write(path.join(dir,'after.json'),actual);
  if(mismatches.changes.length||!mismatches.safe_to_classify)throw Error('Staged content differs from allowed patch');
  write(path.join(dir,'checkpoint-validated.json'),{stage:'validated',staged_sha256:hash(staged),completed_design_hash:hash(Dfile)});
  if(fault==='process_exit_after_validation')process.exit(99);
  if(fault==='interrupt_after_validation')return finish(5,'interrupted_after_validation',{completed_stage:'design',recoverable_stage:staged});
  write(path.join(dir,'publish-journal.json'),{stage:'validated',P_sha256:expectedPHash,D_sha256:expectedDHash,staged_sha256:hash(staged),output,policy:'existing output without matching receipt is stopped, no blind replay'});
  afterStage?.();
  const expectedStagedHash=read(path.join(dir,'checkpoint-validated.json')).staged_sha256;
  if(!openProbe())return finish(4,'stopped_open_application_before_publish',{staged_preserved:true});
  if(hash(Pfile)!==expectedPHash||hash(Dfile)!==expectedDHash)return finish(4,'stopped_external_before_publish',{staged_preserved:true});
  // Hold OS-level input writer locks while checking hashes and atomically publishing a new output.
  const publishRequest=path.join(dir,'publish-request.json'),publishResult=path.join(dir,'publish-result.json');
  write(publishRequest,{Pfile:path.resolve(Pfile),Dfile:path.resolve(Dfile),expectedPHash,expectedDHash,staged:path.resolve(staged),expectedStagedHash,output:path.resolve(output)});
  const published=spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-File',path.resolve('poc/src/adapters/alternatives/publish.ps1'),'-RequestFile',path.resolve(publishRequest),'-ResultFile',path.resolve(publishResult)],{encoding:'utf8',windowsHide:true,timeout:60000});
  fs.writeFileSync(path.join(dir,'publish-stdout.log'),published.stdout??'');fs.writeFileSync(path.join(dir,'publish-stderr.log'),published.stderr??'');
  if(published.status!==0||!fs.existsSync(publishResult)||!read(publishResult).published)return finish(4,'stopped_publish_guard',{detail:fs.existsSync(publishResult)?read(publishResult):published.stderr});
  if(fault==='process_exit_after_publish')process.exit(99);
  write(receipt,{P_sha256:expectedPHash,D_sha256:expectedDHash,output_sha256:hash(output),output,plan_sha256:hash(path.join(dir,'plan.json')),published_at:new Date().toISOString()});
  return finish(0,'published',{allowed_applied:plan.allowed.length,source_unchanged:hash(Pfile)===expectedPHash,completed_design_preserved:hash(Dfile)===expectedDHash});
 }catch(e){return finish(5,'failed_preserving_original',{error:e.message,original_preserved:hash(Pfile)===expectedPHash,completed_design_preserved:hash(Dfile)===expectedDHash,output_exists:fs.existsSync(output)});}
}
