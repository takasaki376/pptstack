import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {ROOT,inside,slug,sha,readJson,json} from '../model.mjs';
const [command,runArg,attemptArg,sourceAttemptArg]=process.argv.slice(2),run=slug(runArg??''),attempt=slug(attemptArg??'001'),sourceAttempt=slug(sourceAttemptArg??attempt);
const base=inside(ROOT,path.join('poc/runs',run,'PoC10'));fs.mkdirSync(base,{recursive:true});
const fixture=inside(ROOT,'poc/fixtures/FX04/base.pptx'),inventory=readJson(path.join(ROOT,'poc/fixtures/FX04/edits.yaml'));
for(const c of inventory.cases)slug(c.case_id);
const worker=path.join(ROOT,'poc/src/core/identity/native.ps1');
function native(action,input,dir,operation=null){
 input=inside(ROOT,input);dir=inside(ROOT,dir);
 if(fs.existsSync(dir))throw Error('Preserve existing attempt: '+dir);fs.mkdirSync(dir,{recursive:true});const inputHash=sha(input);
 const argv=['-NoLogo','-NoProfile','-NonInteractive','-File',worker,'-Action',action,'-InputFile',input,'-OutputDirectory',dir];if(operation)argv.push('-Operation',operation);
 json(path.join(dir,'request.json'),{task_id:'T01-005',action,operation,executable:'Windows PowerShell 5.1',args:argv,origin:'Codex authorized execution',input_hash:inputHash,worker_hash:sha(worker),package_reader_hash:sha(path.join(ROOT,'poc/src/core/identity/package.ps1')),started_at:new Date().toISOString()});
 const started=performance.now();const child=spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',argv,{cwd:ROOT,encoding:'utf8',windowsHide:true,timeout:300000});
 fs.writeFileSync(path.join(dir,'stdout.log'),child.stdout??'');fs.writeFileSync(path.join(dir,'stderr.log'),child.stderr??'');
 const result=fs.existsSync(path.join(dir,'adapter-result.json'))?readJson(path.join(dir,'adapter-result.json')):null;
 let remaining=[];
 if(result?.success&&result.owned_pids?.length){
  const pids=result.owned_pids.filter(n=>Number.isInteger(n)&&n>0);if(pids.length!==result.owned_pids.length)throw Error('invalid process lease');
  const checkScript='$identityRemaining=@();foreach($ownedProcessId in @('+pids.join(',')+')){Wait-Process -Id $ownedProcessId -Timeout 3 -ErrorAction SilentlyContinue;$identityProcess=Get-Process -Id $ownedProcessId -ErrorAction SilentlyContinue;if($identityProcess){$identityRemaining+=$ownedProcessId}};ConvertTo-Json -InputObject @($identityRemaining) -Compress';
  const check=spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-Command',checkScript],{cwd:ROOT,encoding:'utf8',windowsHide:true,timeout:7000});
  remaining=JSON.parse((check.stdout??'').trim()||'[]');
 }
 json(path.join(dir,'execution.json'),{exit_code:child.status,input_preserved:sha(input)===inputHash,duration_ms:performance.now()-started,success:result?.success??false,error:result?.error??child.error?.message??null,owned_processes_remaining:remaining});
 if(sha(input)!==inputHash)throw Error('Input modified');
 console.log(JSON.stringify({case:path.basename(path.dirname(dir))+'/'+path.basename(dir),exit:child.status,count:result?.snapshot?.recursive_count,error:result?.error}));
 if(remaining.length)throw Error('Owned process still running; preserve user documents and stop further COM cases');
 return result;
}
if(command==='prepare'){
 const baselineHash=sha(fixture);const setup=path.join(base,'prepared.json');if(fs.existsSync(setup))throw Error('already prepared');
 for(const c of inventory.cases){const dir=inside(base,c.case_id);if(fs.existsSync(dir))throw Error('case exists '+c.case_id);fs.mkdirSync(dir);fs.copyFileSync(fixture,path.join(dir,'input.pptx'),fs.constants.COPYFILE_EXCL);if(c.method==='manual')fs.copyFileSync(fixture,path.join(dir,c.case_id+'.pptx'),fs.constants.COPYFILE_EXCL);json(path.join(dir,'input-manifest.json'),{source:'poc/fixtures/FX04/base.pptx',source_sha256:baselineHash,initial_copy_sha256:sha(path.join(dir,'input.pptx')),manual_output:c.method==='manual'?c.case_id+'.pptx':null,operation:c.operation,method:c.method,targets:c.targets,independent_case_copy:true});}
 json(setup,{baseline_hash:baselineHash,manual_cases:16,automated_cases:5,case_ids:inventory.cases.map(c=>c.case_id)});
 console.log('Prepared 16 unedited manual copies + 5 automated inputs');
}else if(command==='import-manual'){
 for(const c of inventory.cases.filter(c=>c.method==='manual')){
  const name=c.operation==='save_as'?'saved-as.pptx':c.operation==='copy_other_deck'?'destination.pptx':c.case_id+'.pptx';
  const source=inside(ROOT,path.join('poc/fixtures/FX04',name)),dir=path.join(base,c.case_id,'imported-'+attempt);
  if(fs.existsSync(dir))throw Error('import exists');fs.mkdirSync(dir);fs.copyFileSync(source,path.join(dir,name),fs.constants.COPYFILE_EXCL);
  json(path.join(dir,'provenance.json'),{source:path.relative(ROOT,source),source_sha256:sha(source),copied_sha256:sha(path.join(dir,name)),user_confirmed_source:'2026-12-07: all edited files saved to poc/fixtures/FX04',source_unchanged:true});
 }
 console.log('Imported 16 user-edited files without replacing earlier copies');
}else if(command==='baseline'){
 const result=native('inspect',fixture,path.join(base,'baseline-'+attempt));if(!result?.success)process.exitCode=5;else if(result.snapshot.recursive_count!==80||result.snapshot.slides.length!==8)throw Error('FX04 must contain 8 slides / 80 recursive objects');
}else if(command==='faults'){
 for(const c of inventory.cases.filter(c=>c.method!=='manual')){const r=native('fault',path.join(base,c.case_id,'input.pptx'),path.join(base,c.case_id,'native-'+attempt),c.operation);if(!r?.success)process.exitCode=5;}
}else if(command==='inspect-manual'){
 for(const c of inventory.cases.filter(c=>c.method==='manual')){
  const name=c.operation==='save_as'?'saved-as.pptx':c.operation==='copy_other_deck'?'destination.pptx':c.case_id+'.pptx';const imported=path.join(base,c.case_id,'imported-'+attempt,name),input=fs.existsSync(imported)?imported:path.join(base,c.case_id,name);
  if(!fs.existsSync(input)){console.log(JSON.stringify({case:c.case_id,status:'missing_manual_output',path:input}));continue;}
  const r=native('inspect',input,path.join(base,c.case_id,'snapshot-'+attempt));if(!r?.success){process.exitCode=5;break;}
 }
}else if(command==='inspect-one'){
 const c=inventory.cases.find(c=>c.case_id===sourceAttempt&&c.method==='manual');if(!c)throw Error('manual case required');
 const source=inside(ROOT,process.argv[6]??''),dir=path.join(base,c.case_id,'imported-'+attempt);if(!source.endsWith('.pptx')||fs.existsSync(dir))throw Error('invalid source or attempt exists');
 fs.mkdirSync(dir);const input=path.join(dir,path.basename(source));fs.copyFileSync(source,input,fs.constants.COPYFILE_EXCL);json(path.join(dir,'provenance.json'),{source:path.relative(ROOT,source),source_sha256:sha(source),copied_sha256:sha(input),user_selected_local_source:true});
 const r=native('inspect',input,path.join(base,c.case_id,'snapshot-'+attempt));if(!r?.success)process.exitCode=5;
}else if(command==='render-faults'){
 for(const c of inventory.cases.filter(c=>c.method!=='manual')){const r=native('inspect',path.join(base,c.case_id,'native-'+sourceAttempt,'output.pptx'),path.join(base,c.case_id,'render-'+attempt));if(!r?.success){process.exitCode=5;break;}}
}else if(command==='initialize'){
 for(const [id,op]of [['07-add','add'],['10-group','group']]){const imported=path.join(base,id,'imported-'+attempt,id+'.pptx');native('initialize',fs.existsSync(imported)?imported:path.join(base,id,id+'.pptx'),path.join(base,id,'initialized-'+attempt),op);}
}else throw Error('prepare|baseline|faults|inspect-manual|initialize RUN-id [attempt]');
