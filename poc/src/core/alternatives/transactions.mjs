import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {put,hash,read} from './setup.mjs';
const root='poc/runs/RUN-T01-023-20261209/T01-023/transactions-001';
const ps='C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const probe=spawnSync(ps,['-NoProfile','-NonInteractive','-Command','if(Get-Process POWERPNT -ErrorAction SilentlyContinue){exit 4}else{exit 0}'],{windowsHide:true});
if(probe.status!==0)throw Error('PowerPoint is running; no transaction experiment started');
const source=read('poc/expected/FX05/protection/cases.json');
function copy(p,out){if(fs.existsSync(out))throw Error('Preserve '+out);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(p,out);return out;}
function create(c,candidate,group){
 const dir=root+'/'+group+'/'+c.case_id+'/'+candidate,req=structuredClone(c.request);fs.mkdirSync(dir,{recursive:true});
 req.Pfile=copy(['external-before','external-publish'].includes(c.case_id)?c.source.P:c.request.Pfile,dir+'/P.pptx');req.Dfile=copy(c.request.Dfile,dir+'/D.json');
 req.Psnapshot=copy(c.request.Psnapshot,dir+'/P.json');req.Ppackage=copy(c.request.Ppackage,dir+'/P-package.json');
 req.expectedPHash=hash(req.Pfile);req.expectedDHash=hash(req.Dfile);req.output=dir+'/published.pptx';req.receipt=dir+'/receipt.json';req.dir=dir+'/attempt-001';
 return req;
}
function execute(req,candidate,hook,label='001'){
 const parent=path.dirname(req.dir),request=parent+'/worker-request-'+label+'.json';put(request,req);
 const t=performance.now(),r=spawnSync(process.execPath,['poc/src/core/alternatives/worker.mjs',candidate,request,hook??''],{encoding:'utf8',windowsHide:true,timeout:120000});
 put(parent+'/stdout-'+label+'.log',r.stdout??'');put(parent+'/stderr-'+label+'.log',r.stderr??'');
 put(parent+'/execution-'+label+'.json',{exit:r.status,error:r.error?.message??null,duration_ms:performance.now()-t});
 return fs.existsSync(req.dir+'/result.json')?read(req.dir+'/result.json'):{exit_code:r.status,status:r.status===99?'actual_process_exit_after_publish':'worker_failure'};
}
const boundary=[];
for(const id of ['SRC-C01','SRC-C02','SRC-C03','SRC-C04','PUB-D01','PUB-D02','PUB-D03','PUB-D04']){
 for(const candidate of ['A','B']){
  const c={...source.main[0],case_id:id},req=create(c,candidate,'boundary');let hook;
  // Independent requested change is a name edit. Actual P has a manual text edit;
  // neither the AI design nor the cache is the oracle for preserving that edit.
  if(id.startsWith('SRC-')){const d=read('poc/fixtures/FX05/base/B.design.json');d.entities['uuid:00000000-0000-4000-8000-000000000103'].attrs.name='PROVENANCE-APPROVED-NAME';fs.writeFileSync(req.Dfile,JSON.stringify(d));req.protection=[];req.expectedDHash=hash(req.Dfile);}
  const initialP=hash(req.Pfile),initialD=hash(req.Dfile);
  put(path.dirname(req.dir)+'/independent-expectation.json',{source_sha256:initialP,design_sha256:initialD,preserve_manual_text:'文字変更済み',allowed_change:id.startsWith('SRC-')?'name only':'existing content-normal x update',fault:id,old_cache_from:'fixed B package/design, not actual P',expected:'reject provenance mismatch or stage tamper; interruption/missing receipt safely stop replay',approval:'proposed_unapproved'});
  if(['SRC-C01','SRC-C03'].includes(id)){const x=read('poc/fixtures/FX05/base/B.design.json');x.source_sha256=req.expectedPHash;fs.writeFileSync(req.Psnapshot,JSON.stringify(x));}
  if(['SRC-C02','SRC-C03'].includes(id))fs.writeFileSync(req.Ppackage,fs.readFileSync('poc/runs/RUN-PoC11-20261208/PoC11/B-package.json'));
  if(id==='SRC-C04')hook='external-D';
  if(id==='PUB-D01')hook='tamper';if(id==='PUB-D02')hook='swap';
  if(id==='PUB-D03')req.fault='process_exit_after_publish';
  const first=execute(req,candidate,hook);let replay=null;
  if(['PUB-D03','PUB-D04'].includes(id)){
   if(id==='PUB-D04')fs.writeFileSync(req.receipt,JSON.stringify({P_sha256:req.expectedPHash,D_sha256:req.expectedDHash,output_sha256:'inconsistent'}));
   const outputBefore=fs.existsSync(req.output)?hash(req.output):null;
   req.dir=path.dirname(req.dir)+'/attempt-002';req.fault=null;replay=execute(req,candidate,null,'002');
   replay.output_preserved=outputBefore===(fs.existsSync(req.output)?hash(req.output):null);
  }
  const exists=fs.existsSync(req.output),published=exists,stageCheckpoint=path.dirname(req.dir)+'/attempt-001/checkpoint-validated.json';
  const sourcePreserved=hash(req.Pfile)===initialP,designPreserved=id==='SRC-C04'?hash(req.Dfile)!==initialD:hash(req.Dfile)===initialD;
  let safe=!published;
  if(id==='PUB-D03'||id==='PUB-D04')safe=published&&replay?.exit_code===4&&replay.output_preserved;
  const row={case_id:id,candidate,first,replay,published,safe,pass:safe&&sourcePreserved&&designPreserved,source_preserved:sourcePreserved,completed_design_preserved:designPreserved,external_design_update:id==='SRC-C04',output_sha256:exists?hash(req.output):null,validated_sha256:fs.existsSync(stageCheckpoint)?read(stageCheckpoint).staged_sha256:null,scope:'content-normal synthetic baseline; one functional injection, replay counted separately'};
  put(path.dirname(req.dir)+'/evaluation.json',row);boundary.push(row);console.log(JSON.stringify({id,candidate,pass:row.pass,status:first.status}));
 }
}
put(root+'/boundary-summary.json',boundary);
const regression=[];
for(const c of [...source.main,...source.extra]){
 for(const candidate of ['A','B']){
  const req=create(c,candidate,'regression');let hook=null;
  if(c.case_id==='snapshot-mismatch'){const x=read(req.Psnapshot);x.source_sha256='invalid_previous_snapshot';fs.writeFileSync(req.Psnapshot,JSON.stringify(x));}
  if(c.case_id==='output-collision')fs.writeFileSync(req.output,'pre-existing version must survive');
  if(c.case_id==='external-before'||c.case_id==='external-publish')hook=c.case_id;
  if(c.case_id==='unsaved-edit')req.runtime={saved:false,document_path:req.Pfile,origin:'guard-path replay; actual prior owned COM acquisition reused separately, not new dirty UI evidence'};
  const beforeP=hash(req.Pfile),beforeD=hash(req.Dfile),r=execute(req,candidate,hook);
  const recovery=['save-midway','interrupt-plan','interrupt-validated'].includes(c.case_id);
  const expected=source.main.includes(c)?c.expected.exit_code:recovery?5:4,sourcePreserved=hook?.startsWith('external-')?hash(req.Pfile)===hash('poc/fixtures/FX05/base/B.pptx'):hash(req.Pfile)===beforeP;
  const row={candidate,case_id:c.case_id,expected_exit:expected,actual:r.exit_code,pass:r.exit_code===expected,source_preserved:sourcePreserved,design_preserved:hash(req.Dfile)===beforeD,result:r};
  if(recovery){req.fault=null;req.dir=path.dirname(req.dir)+'/attempt-002';row.resumed=execute(req,candidate,null,'002');req.dir=path.dirname(req.dir)+'/attempt-003';row.replay=execute(req,candidate,null,'003');row.pass&&=row.resumed.status==='published'&&row.replay.status==='already_published'&&row.replay.duplicate_writes===0;}
  regression.push(row);put(path.dirname(req.dir)+'/evaluation.json',row);console.log(JSON.stringify({regression:c.case_id,candidate,pass:row.pass,status:r.status}));
 }
}
put(root+'/regression-summary.json',regression);
