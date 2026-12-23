import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {assertLabelFree,buildDetectorInput,FORBIDDEN_KEYS} from '../../src/core/text-overflow/detector-input.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const repoRoot=path.resolve(here,'../../..');
const specPath=path.join(repoRoot,'poc/expected/FX08/smoke-expected.json');

test('smoke-expected.json has fixed S001/S002 specs',()=>{
 const spec=JSON.parse(fs.readFileSync(specPath,'utf8'));
 assert.equal(spec.cases.length,2);
 const ids=spec.cases.map(c=>c.case_id).sort();
 assert.deepEqual(ids,['S001','S002']);
 for(const c of spec.cases){
  assert.equal(c.regions.length,1);
  assert.ok(c.regions[0].creation.text.length>0);
  assert.ok(c.regions[0].expect.bound_rule);
 }
});

test('detector input contains no label keys and rejects injection',()=>{
 const spec=JSON.parse(fs.readFileSync(specPath,'utf8'));
 const regions=spec.cases.map(c=>({region:c.regions[0],slide_index:1}));
 const input=buildDetectorInput({runId:'RUN-TEST',specFileHash:'abc',slideSizePt:{width:960,height:540},regions});
 assertLabelFree(input); // must not throw
 const json=JSON.stringify(input);
 for(const k of FORBIDDEN_KEYS){assert.ok(!json.includes('"'+k+'"'),`forbidden key leaked: ${k}`)}
 assert.throws(()=>assertLabelFree({region_id:'R1',case_id:'D001'}),/label_key_forbidden/);
 assert.throws(()=>assertLabelFree({nested:{verdict:'defect'}}),/label_key_forbidden/);
});
