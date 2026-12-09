import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import {normalize} from '../../src/core/snapshots/normalize.mjs';
const read=p=>JSON.parse(fs.readFileSync(p)),root='poc/runs/RUN-T01-023-20261209/T01-023',options={skip:!fs.existsSync(root+'/audit-001.json')};
test('independent output re-extraction proves stale double-cache lost the manual text',options,()=>{
 const p=normalize(read(root+'/transactions-001/boundary/SRC-C03/A/independent-published-package.json'),{verifiedLineage:true});assert.equal(p.entities['uuid:00000000-0000-4000-8000-000000000103'].attrs.text,'テキスト編集対象');
 const b=read(root+'/transactions-001/boundary/SRC-C03/B/evaluation.json');assert.equal(b.published,false);assert.equal(b.first.status,'stopped_cache_content_binding');
});
test('stage tamper and path swap never publish through B, A publishes unvalidated bytes',options,()=>{
 const cases=read(root+'/transactions-001/boundary-summary.json');for(const id of ['PUB-D01','PUB-D02']){const a=cases.find(x=>x.case_id===id&&x.candidate==='A'),b=cases.find(x=>x.case_id===id&&x.candidate==='B');assert.equal(a.published,true);assert.notEqual(a.output_sha256,a.validated_sha256);assert.equal(b.published,false);assert.equal(b.first.status,'stopped_publish_guard');}
});
test('actual exit99 before receipt leaves output and replay stops without replacing it',options,()=>{
 for(const candidate of ['A','B']){const d=root+'/transactions-001/boundary/PUB-D03/'+candidate,r=read(d+'/evaluation.json');assert.equal(r.first.exit_code,99);assert.equal(fs.existsSync(d+'/attempt-001/result.json'),false);assert.equal(fs.existsSync(d+'/receipt.json'),false);assert.equal(r.replay.output_preserved,true);assert.equal(r.replay.status,'stopped_existing_output');}
});
