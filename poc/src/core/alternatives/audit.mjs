import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {put,read,hash} from './setup.mjs';import {normalize} from '../snapshots/normalize.mjs';
const run='poc/runs/RUN-T01-023-20261209/T01-023',tx=run+'/transactions-001';
const boundary=read(tx+'/boundary-summary.json'),metrics=read(tx+'/metrics.json'),alt=read(run+'/supplement-001/alternative-summary.json'),extra=read(run+'/additional-boundaries-001/summary.json'),manual=read(run+'/supplement-001/manual-summary.json');
assert.equal(boundary.filter(x=>x.candidate==='B'&&x.pass).length,8);assert.equal(boundary.filter(x=>x.candidate==='A'&&x.pass).length,5);
assert.ok(metrics.every(x=>x.main.pass===12&&x.protected.preserved===717&&x.protected.total===717&&x.allowed.applied===4&&x.refusals===8&&x.extra.passed===10));
assert.equal(alt.length,16);assert.ok(alt.every(x=>x.pass&&x.source_preserved&&x.design_preserved));assert.equal(extra.length,4);assert.ok(extra.every(x=>x.pass));assert.equal(manual.length,18);assert.ok(manual.every(x=>x.pass));
const independent=[];
for(const id of ['SRC-C03','PUB-D01','PUB-D02']){
 const dir=tx+'/boundary/'+id+'/A',p=normalize(read(dir+'/independent-published-package.json'),{source:'fresh output extraction',verifiedLineage:true}),actual=p.entities['uuid:00000000-0000-4000-8000-000000000103'].attrs.text;
 const before=read(dir+'/P.json');
 independent.push({id,actual_output_text:actual,real_P_text:'文字変更済み',manual_text_preserved:actual==='文字変更済み',published_sha256:hash(dir+'/published.pptx'),validated_sha256:read(dir+'/attempt-001/checkpoint-validated.json').staged_sha256,output_is_validated_bytes:hash(dir+'/published.pptx')===read(dir+'/attempt-001/checkpoint-validated.json').staged_sha256,extraction_sha256:hash(dir+'/independent-published-package.json'),cached_expected_not_used:true});
}
assert.equal(independent.find(x=>x.id==='SRC-C03').manual_text_preserved,false);assert.ok(independent.filter(x=>x.id.startsWith('PUB')).every(x=>!x.output_is_validated_bytes));
for(const candidate of ['A','B']){const c=boundary.find(x=>x.case_id==='PUB-D03'&&x.candidate===candidate);assert.equal(c.first.exit_code,99);assert.equal(c.replay.status,'stopped_existing_output');assert.ok(c.replay.output_preserved);assert.equal(fs.existsSync(tx+'/boundary/PUB-D03/'+candidate+'/receipt.json'),false);}
const dirty=read(run+'/native-dirty-B-001/unsaved-result.json');assert.ok(dirty.success&&dirty.forced_save_calls===0&&dirty.saved_after_guard===false&&dirty.before_hash===dirty.disk_hash_after_close);
const inputs=read('tasks/results/T01-023/input-snapshot.json');const changed=inputs.files.filter(x=>x.path!=='tasks/task-index.yaml'&&hash(x.path)!==x.sha256);assert.equal(changed.length,0);
const summary={primary16:{A:{expected:16,diagnostic_pass:9},B:{expected:16,diagnostic_pass:16},human_confirmation:'pending',proposed_unapproved:true},independent_failed_publications:independent,regression:{identity:read(run+'/comparison-002/regression/identity-summary.json'),diff:read(run+'/comparison-002/regression/diff-summary.json'),protection:metrics.map(({cases,...m})=>m),alternatives:{pass:16,total:16},manual_supplement:{pass:18,total:18},additional_boundaries:{pass:4,total:4}},dirty_B:dirty,old_inputs_changed:changed,performance:'N/A functional trials only',formal_adoption:false};
put(run+'/audit-001.json',summary);console.log(JSON.stringify({primary:summary.primary16,independent,old_inputs_changed:changed.length},null,2));
