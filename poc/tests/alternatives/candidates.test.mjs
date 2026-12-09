import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {identityB,normalizeB} from '../../src/core/alternatives/candidates.mjs';import {diff} from '../../src/core/diff/compare.mjs';
const read=p=>JSON.parse(fs.readFileSync(p));
test('foreign document UUID is not a verified lineage even when caller bool is true',()=>{
 const x=read('poc/fixtures/FX05/alternatives/ID-A01/input.json');const r=identityB(x.before,x.after,x.context);assert.equal(r.write_allowed,false);assert.equal(r.matches.length,0);
});
test('unknown document namespace cannot authorize identity',()=>{
 const x=read('poc/fixtures/FX05/alternatives/ID-A01/input.json');assert.equal(identityB(x.before,x.after,{verifiedLineage:true}).write_allowed,false);
});
test('ordered ranges bind explicit red/blue to exact independent AB/CD offsets',()=>{
 const c=read('poc/expected/FX05/alternatives/cases.json').cases.find(c=>c.id==='FMT-B01'),o={source:'synthetic',verifiedLineage:true};
 const a=normalizeB(read(c.inputs[0]),o),b=normalizeB(read(c.inputs[1]),o),e=Object.values(a.entities).find(e=>e.attrs.text==='ABCD');
 const runs=e.attrs.text_format.paragraphs[0].runs;assert.deepEqual(runs.map(r=>[r.start,r.end,r.text]),[[0,2,'AB'],[2,4,'CD']]);
 assert.ok(JSON.stringify(runs[0].properties).includes('FF0000'));assert.ok(JSON.stringify(runs[1].properties).includes('0000FF'));
 assert.equal(diff(a,b).changes.filter(r=>r.attribute==='text_format').length,1);
});
test('empty runs remain in ordered paragraphs and inheritance stays unresolved',()=>{
 const c=read('poc/expected/FX05/alternatives/cases.json').cases.find(c=>c.id==='FMT-B03');const s=normalizeB(read(c.inputs[0]),{source:'synthetic',verifiedLineage:true});const e=Object.values(s.entities).find(e=>e.attrs.text==='AB\nCD');
 assert.equal(e.attrs.text_format.paragraphs.length,2);assert.equal(e.attrs.text_format.paragraphs[0].runs[0].end,0);assert.equal(e.attrs.text_format.appearance,'unresolved_inheritance');
});
