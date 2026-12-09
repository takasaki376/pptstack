import fs from 'node:fs';import path from 'node:path';import {put,read,hash} from './setup.mjs';
let helper=fs.readFileSync('poc/src/core/protection/unsaved-probe.ps1','utf8');
helper=helper.replace("& node (Join-Path $PSScriptRoot '../patch/execute-request.mjs') $runtime","& node (Join-Path $PSScriptRoot '../../core/alternatives/worker.mjs') 'B' $runtime");
put('poc/src/adapters/alternatives/unsaved-probe.ps1',helper);
const dir='poc/runs/RUN-T01-023-20261209/T01-023/native-dirty-B-001';fs.mkdirSync(dir,{recursive:true});
const c=read('poc/expected/FX05/protection/cases.json').extra.find(c=>c.case_id==='unsaved-edit'),req=structuredClone(c.request);
fs.copyFileSync(req.Pfile,dir+'/P.pptx');fs.copyFileSync(req.Dfile,dir+'/D.json');req.Pfile=path.resolve(dir+'/P.pptx');req.Dfile=path.resolve(dir+'/D.json');req.expectedPHash=hash(req.Pfile);req.expectedDHash=hash(req.Dfile);req.dir=path.resolve(dir+'/guard-attempt-001');req.output=path.resolve(dir+'/published.pptx');req.receipt=path.resolve(dir+'/receipt.json');
put(dir+'/request.json',req);
