import path from 'node:path';import fs from 'node:fs';import {put,read} from './setup.mjs';
const cases=read('poc/expected/FX05/alternatives/cases.json').cases.filter(c=>c.risk==='format'),jobs=[];
for(const c of cases)for(const [i,p]of c.inputs.entries()){
 const output=path.resolve('poc/fixtures/FX05/alternatives/'+c.id+'/'+(i?'after':'before')+'.pptx');
 jobs.push({action:'write',input:path.resolve('poc/fixtures/FX05/protection/content-normal/P.pptx'),output,parts:read(p).parts});
}
put('poc/runs/RUN-T01-023-20261209/T01-023/native-fixture-requests-001.json',jobs);
const criteria=read('poc/config/criteria.yaml');
put('poc/expected/FX05/alternatives/criteria-snapshot.json',{source:'poc/config/criteria.yaml',thresholds:criteria.criteria.filter(x=>/^PoC10-|^PoC11-|^PoC12-|^COMMON-/.test(x.id)),new16:{approval:'proposed_unapproved',functional_trials:1,safety_expected:100,performance_claim:false},images:{criterion:'native reopen and actual text formatting, not pixel similarity across deliberate visual edits',overlay:'N/A: deliberate formatting/content changes; no image equivalence score claimed',fixed_mask:null}});
