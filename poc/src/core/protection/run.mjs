import fs from 'node:fs';import path from 'node:path';import {executeTransaction,hash} from '../patch/transaction.mjs';
const inventory=JSON.parse(fs.readFileSync('poc/expected/FX05/protection/cases.json'));
const mode=process.argv[2]??'main';const selected=mode==='main'?inventory.main:mode==='extra'?inventory.extra.filter(c=>c.case_id!=='unsaved-edit'):[...inventory.main,...inventory.extra].filter(c=>c.case_id===mode);
if(!selected.length)throw Error('Unknown group');
for(const c of selected){
 const req=structuredClone(c.request);if(process.argv[3]){if(!/^[0-9]{3}$/.test(process.argv[3]))throw Error('bad attempt');req.dir=req.dir.replace('attempt-001','attempt-'+process.argv[3]);}let hooks={};
 if(c.case_id==='external-before')hooks.beforeStage=()=>fs.copyFileSync('poc/fixtures/FX05/base/B.pptx',req.Pfile);
 if(c.case_id==='external-publish')hooks.afterStage=()=>fs.copyFileSync('poc/fixtures/FX05/base/B.pptx',req.Pfile);
 if(c.case_id==='output-collision')fs.writeFileSync(req.output,'pre-existing version must survive');
 if(c.case_id==='snapshot-mismatch'){req.expectedPHash=hash(req.Pfile);const P=JSON.parse(fs.readFileSync(req.Psnapshot));P.source_sha256='invalid_previous_snapshot';req.Psnapshot=path.join(path.dirname(req.Psnapshot),'P-invalid.json');fs.writeFileSync(req.Psnapshot,JSON.stringify(P));}
 const r=executeTransaction(req,hooks);console.log(JSON.stringify({case_id:c.case_id,exit_code:r.exit_code,status:r.status,allowed_applied:r.allowed_applied??0}));
}
