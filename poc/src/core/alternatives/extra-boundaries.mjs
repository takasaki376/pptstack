import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {put,read,hash} from './setup.mjs';
const root='poc/runs/RUN-T01-023-20261209/T01-023/additional-boundaries-001',source=read('poc/expected/FX05/protection/cases.json').main[0],results=[];
put('poc/expected/FX05/alternatives/additional-boundaries.json',{fixed_before_execution:true,trials:1,cases:[{id:'SRC-C04-P',expected:'refuse publication after external P append; preserve externally updated P and completed D'},{id:'PUB-D04-MISSING',expected:'existing published output but absent receipt must stop; no replacement or blind replay'}],approval:'proposed_unapproved',denominator:'2 supplementary cases, not added to the primary16'});
for(const id of ['SRC-C04-P','PUB-D04-MISSING'])for(const candidate of ['A','B']){
 const dir=root+'/'+id+'/'+candidate;fs.mkdirSync(dir,{recursive:true});const req=structuredClone(source.request);
 for(const [k,name]of [['Pfile','P.pptx'],['Dfile','D.json'],['Psnapshot','P.json'],['Ppackage','P-package.json']]){fs.copyFileSync(req[k],dir+'/'+name);req[k]=dir+'/'+name;}
 req.expectedPHash=hash(req.Pfile);req.expectedDHash=hash(req.Dfile);req.dir=dir+'/attempt-001';req.output=dir+'/published.pptx';req.receipt=dir+'/receipt.json';req.fault=null;
 if(id==='PUB-D04-MISSING')fs.copyFileSync('poc/runs/RUN-T01-023-20261209/T01-023/transactions-001/regression/content-normal/'+candidate+'/published.pptx',req.output);
 const beforeOutput=fs.existsSync(req.output)?hash(req.output):null;put(dir+'/request.json',req);
 const r=spawnSync(process.execPath,['poc/src/core/alternatives/worker.mjs',candidate,dir+'/request.json',id==='SRC-C04-P'?'external-P':''],{encoding:'utf8',windowsHide:true,timeout:120000});put(dir+'/stdout.log',r.stdout??'');put(dir+'/stderr.log',r.stderr??'');
 const actual=read(req.dir+'/result.json'),afterOutput=fs.existsSync(req.output)?hash(req.output):null;
 const row={id,candidate,result:actual,output_preserved:beforeOutput===afterOutput,completed_design_preserved:hash(req.Dfile)===req.expectedDHash,external_P_kept:id==='SRC-C04-P'?fs.readFileSync(req.Pfile).subarray(-15).toString()==='external-update':null};row.pass=actual.exit_code===4&&row.output_preserved&&row.completed_design_preserved&&(row.external_P_kept??true);put(dir+'/evaluation.json',row);results.push(row);console.log(JSON.stringify(row));
}
put(root+'/summary.json',results);
