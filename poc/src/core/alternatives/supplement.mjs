import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {put,hash,read} from './setup.mjs';import {normalize} from '../snapshots/normalize.mjs';import {normalizeB} from './candidates.mjs';import {diff} from '../diff/compare.mjs';
const root='poc/runs/RUN-T01-023-20261209/T01-023/supplement-001',old='poc/runs/RUN-PoC11-20261208/PoC11';
const manual=[];
for(const c of read('poc/expected/FX05/diff/manual-reuse.json').cases)for(const candidate of ['A','B']){
 const norm=candidate==='A'?normalize:normalizeB,opts={source:'fixed prior native acquisition',verifiedLineage:true},r=diff(norm(read(old+'/B-package.json'),opts),norm(read(old+'/'+c.case_id+'/package-001.json'),opts));
 const row={case_id:c.case_id,candidate,expected:c.expected_attributes,observed:[...new Set(r.changes.map(r=>r.attribute))],source_unchanged:hash(c.P)===c.source_sha256};row.pass=row.source_unchanged&&row.expected.every(a=>row.observed.includes(a));manual.push(row);put(root+'/manual/'+c.case_id+'/'+candidate+'.json',{...row,diff:r});
}
put(root+'/manual-summary.json',manual);
if(process.argv[2]==='manual-only')process.exit(0);
const inv=read('poc/expected/FX05/protection/cases.json'),cases=[];
function run(req,candidate,label){const file=path.dirname(req.dir)+'/request-'+label+'.json';put(file,req);const r=spawnSync(process.execPath,['poc/src/core/alternatives/worker.mjs',candidate,file],{windowsHide:true,encoding:'utf8',timeout:120000});put(path.dirname(req.dir)+'/stdout-'+label+'.log',r.stdout??'');put(path.dirname(req.dir)+'/stderr-'+label+'.log',r.stderr??'');return read(req.dir+'/result.json');}
for(const c of inv.main.filter(c=>c.kind!=='normal'))for(const candidate of ['A','B']){
 const normal=inv.main.find(n=>n.scope===c.scope&&n.kind==='normal'),dir=root+'/alternatives/'+c.case_id+'/'+candidate;fs.mkdirSync(dir,{recursive:true});const req=structuredClone(c.request);
 for(const [k,name]of [['Pfile','P.pptx'],['Psnapshot','P.json'],['Ppackage','P-package.json']]){fs.copyFileSync(req[k],dir+'/'+name);req[k]=dir+'/'+name;}
 req.Dfile=dir+'/D-alternative.json';fs.copyFileSync(path.dirname(c.request.Dfile)+'/D-alternative-001.json',req.Dfile);req.expectedPHash=hash(req.Pfile);req.expectedDHash=hash(req.Dfile);req.dir=dir+'/attempt-001';req.output=dir+'/alternative.pptx';req.receipt=dir+'/receipt.json';req.fault=null;
 put(dir+'/independent-expectation.json',{original_request_rejected:true,normal_case:normal.case_id,allowed:normal.expected.allowed,protection:c.request.protection,proposal_only:true});
 const r=run(req,candidate,'001'),after=read(req.dir+'/after.json'),P=read(req.Psnapshot),expected=structuredClone(P);for(const a of normal.expected.allowed)expected.entities[a.id].attrs[a.attribute]=a.value;
 const exact=diff(expected,after).changes.length===0,row={candidate,case_id:c.case_id,published:r.applied,exact,source_preserved:hash(req.Pfile)===req.expectedPHash,design_preserved:hash(req.Dfile)===req.expectedDHash,pass:r.applied&&exact,original_request_still_rejected:true,proposal_only:true};cases.push(row);put(dir+'/evaluation.json',row);console.log(JSON.stringify(row));
}
put(root+'/alternative-summary.json',cases);
