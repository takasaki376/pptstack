import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const repo=process.cwd();
const args=process.argv.slice(2);
const trialId=args.includes('--trial')?args[args.indexOf('--trial')+1]:'001';
if(!/^\d{3}$/.test(trialId))throw Error('trial must be three digits');
const base='poc/runs/RUN-PoC15-20261220-001/PoC15';
const run=`${base}/trials/${trialId}`;
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(`${p}/${e.name}`):[`${p}/${e.name}`]);
const sources=[...walk('poc/src/adapters/text-overflow'),...walk('poc/src/core/text-overflow'),...walk('poc/tests/text-overflow')];
const write=(p,o)=>fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n',{flag:'wx'});
const logs=[];
function step(id,exe,argv){
 const r=spawnSync(exe,argv,{cwd:repo,encoding:'utf8',windowsHide:true,maxBuffer:12*1024*1024,timeout:240000});
 fs.writeFileSync(`${run}/logs/${id}.stdout.log`,r.stdout||'',{flag:'wx'});
 fs.writeFileSync(`${run}/logs/${id}.stderr.log`,r.stderr||'',{flag:'wx'});
 const row={step:id,executable:exe,args:argv,exitCode:r.status,error:r.error?.message??null};logs.push(row);
 console.log(`${id}: exit ${r.status}`);
 if(r.status!==0)throw Error(`${id} failed: ${r.stderr||r.error||r.stdout}`);
 return r.stdout;
}
const ps='powershell.exe';
const psFile=(id,file,params)=>step(id,ps,['-NoLogo','-NoProfile','-File',path.resolve(file),...params]);
const envFile='poc/src/adapters/text-overflow/check-environment.ps1';
function finalProcesses(){
 const end=Date.now()+30000;let ids=[];
 do{
  const r=spawnSync(ps,['-NoLogo','-NoProfile','-File',path.resolve(envFile),'-ProcessesOnly'],{encoding:'utf8',windowsHide:true});
  if(r.status!==0)throw Error('process observation failed');
  ids=JSON.parse(r.stdout.replace(/^\uFEFF/,''));
  if(!Array.isArray(ids))throw Error('invalid PID collection');
  if(ids.length===0)return ids;
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,200);
 }while(Date.now()<end);
 throw Error('PowerPoint remains alive after owning worker exit: '+ids.join(','));
}
try{
 if(args.includes('--preflight-only')){
  if(fs.existsSync(run))throw Error('trial exists; choose a new --trial number');
  fs.mkdirSync(`${run}/logs`,{recursive:true});fs.mkdirSync(`${run}/input/code`,{recursive:true});
  const manifest=sources.map(p=>{const to=`${run}/input/code/${p}`;fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(p,to,fs.constants.COPYFILE_EXCL);return {path:p,sha256:sha(p)};});
  for(const name of ['smoke-expected.json','image-smoke-policy.json'])fs.copyFileSync(`${base}/input/${name}`,`${run}/input/${name}`,fs.constants.COPYFILE_EXCL);
  const env=JSON.parse(psFile('01-environment',envFile,['-ParseDirectory',path.resolve('poc/src/adapters/text-overflow')]).replace(/^\uFEFF/,''));
  for(const p of sources.filter(p=>p.endsWith('.ps1'))){const b=fs.readFileSync(p);if(b[0]!==239||b[1]!==187||b[2]!==191)throw Error('PS5 UTF8 BOM required: '+p);}
  for(const p of sources.filter(p=>p.endsWith('.mjs')))step('syntax-'+path.basename(p),process.execPath,['--check',p]);
  step('02-tests',process.execPath,['--test',...sources.filter(p=>p.endsWith('.test.mjs'))]);
  write(`${run}/preflight.json`,{at:new Date().toISOString(),environment:env,manifest,logs,success:true});
  console.log(`Preflight ready: ${run}`);
 }else{
  const pf=JSON.parse(fs.readFileSync(`${run}/preflight.json`,'utf8'));
  if(!pf.success||pf.manifest.some(f=>sha(f.path)!==f.sha256))throw Error('source changed after preflight; new trial required');
  if(fs.existsSync(`${run}/execution.json`)||fs.existsSync(`${run}/S001`))throw Error('execution output collision');
  const specFile=`${run}/input/smoke-expected.json`;
  const spec=JSON.parse(fs.readFileSync(specFile,'utf8'));
  const reuseId=args.includes('--reuse-trial')?args[args.indexOf('--reuse-trial')+1]:null;
  if(reuseId&&!/^\d{3}$/.test(reuseId))throw Error('invalid reuse trial');
  for(const c of spec.cases){
   const id=c.case_id;const dir=`${run}/${id}`;fs.mkdirSync(dir);fs.mkdirSync(`${dir}/work`);
   if(reuseId){
    const old=`${base}/trials/${reuseId}`;
    const oldPf=JSON.parse(fs.readFileSync(`${old}/preflight.json`,'utf8'));
    for(const p of ['poc/src/adapters/text-overflow/generate-case.ps1','poc/src/adapters/text-overflow/inspect.ps1']){
     if(oldPf.manifest.find(f=>f.path===p)?.sha256!==sha(p))throw Error('cannot reuse after generator/COM inspector change');
    }
    if(sha(`${old}/input/smoke-expected.json`)!==sha(specFile))throw Error('reuse expected input mismatch');
    const records=[];
    for(const n of [c.pptx_file,c.png_file,'generate-result.json','process-lease.json','cleanup-result.json','reopen-snapshot.json','png-info.json','com-observations.json','inspect-process-lease.json','process-final.json']){
     const src=`${old}/${id}/${n}`;fs.copyFileSync(src,`${dir}/${n}`,fs.constants.COPYFILE_EXCL);records.push({source:src,sha256:sha(src),destination:`${dir}/${n}`});
    }
    write(`${dir}/reuse.json`,{at:new Date().toISOString(),note:'Office generation and COM observation reused unchanged with their original timestamps; XML/image validation is rerun.',records});
    step(`${id}-xml`,process.execPath,['poc/src/core/text-overflow/inspect-pptx.mjs',`${dir}/${c.pptx_file}`,'--out',`${dir}/xml-observations.json`]);
    continue;
   }
   finalProcesses();
   const pptx=`${dir}/${c.pptx_file}`;
   psFile(`${id}-generate`,'poc/src/adapters/text-overflow/generate-case.ps1',['-CaseId',id,'-SpecFile',path.resolve(specFile),'-Baseline',path.resolve(spec.baseline.path),'-WorkFile',path.resolve(`${dir}/work/working.pptx`),'-OutputFile',path.resolve(pptx),'-EvidenceDirectory',path.resolve(dir),'-ResponseFile',path.resolve(`${dir}/generate-result.json`)]);
   const afterGenerate=finalProcesses();
   psFile(`${id}-inspect`,'poc/src/adapters/text-overflow/inspect.ps1',['-InputFile',path.resolve(pptx),'-ResponseFile',path.resolve(`${dir}/com-observations.json`)]);
   const afterInspect=finalProcesses();
   write(`${dir}/process-final.json`,{observedBy:'Node parent after PowerShell worker exit',after_generate:afterGenerate,after_inspect:afterInspect});
   step(`${id}-xml`,process.execPath,['poc/src/core/text-overflow/inspect-pptx.mjs',pptx,'--out',`${dir}/xml-observations.json`]);
  }
  psFile('03-image-capability','poc/src/adapters/text-overflow/image-capability.ps1',['-PolicyFile',path.resolve(`${run}/input/image-smoke-policy.json`),'-SpecFile',path.resolve(specFile),'-CaseId','S001','-PngPath',path.resolve(`${run}/S001/slide-1.png`),'-OutputDirectory',path.resolve(`${run}/S001/image-capability`),'-ResponseFile',path.resolve(`${run}/S001/image-capability.json`)]);
  step('04-verify',process.execPath,['poc/src/core/text-overflow/verify-smoke.mjs','--expected',specFile,'--run',run,'--out',`${run}/smoke-result.json`]);
  write(`${run}/execution.json`,{success:true,at:new Date().toISOString(),logs});
  console.log(`Smoke complete: ${run}`);
 }
}catch(e){
 if(fs.existsSync(`${run}/logs`))write(`${run}/failure-${args.includes('--preflight-only')?'preflight':'execution'}.json`,{at:new Date().toISOString(),error:e.stack,logs});
 console.error(e.stack);process.exitCode=5;
}
