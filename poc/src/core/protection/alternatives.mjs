import fs from 'node:fs';import path from 'node:path';import {executeTransaction,hash} from '../patch/transaction.mjs';
const inv=JSON.parse(fs.readFileSync('poc/expected/FX05/protection/cases.json'));
for(const c of inv.main.filter(c=>c.kind!=='normal')){
 const n=inv.main.find(n=>n.scope===c.scope&&n.kind==='normal');const D=JSON.parse(fs.readFileSync(n.request.Dfile));
 const Dfile=path.join(path.dirname(c.request.Dfile),'D-alternative-001.json');if(fs.existsSync(Dfile))throw Error('Preserve alternative');D.source=Dfile;D.approval_state={stage:'completed_synthetic_alternative',user_acceptance:'not_requested_or_assumed',decision:'Keep protected manual P; original request remains rejected; apply only independent safe update in a separate file'};
 for(const e of Object.values(D.entities))e.origin.source=Dfile;fs.writeFileSync(Dfile,JSON.stringify(D,null,2));
 const req={...c.request,dir:c.request.dir.replace('attempt-001','alternative-001'),Dfile,expectedDHash:hash(Dfile),output:c.request.output.replace('published.pptx','alternative.pptx'),receipt:c.request.receipt.replace('receipt.json','alternative-receipt.json')};
 const result=executeTransaction(req);fs.writeFileSync(path.join(req.dir,'alternative-expectation.json'),JSON.stringify({original_request_stays_rejected:true,original_protection_map:c.request.protection,expected_allowed:n.expected.allowed,Dfile,D_sha256:hash(Dfile),proposal_only:true},null,2));console.log(JSON.stringify({case_id:c.case_id,status:result.status,exit_code:result.exit_code}));
}
