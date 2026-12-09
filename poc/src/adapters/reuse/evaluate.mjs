import fs from 'node:fs';import path from 'node:path';import {read,put,hash,run} from './prepare.mjs';import {compareSlide} from './compare.mjs';import {inventory} from './inventory.mjs';
const folder=process.argv[2],tag=process.argv[3]??'evaluation-001';if(!folder)throw Error('Pass a new trial folder containing transfer results');const output=folder+'/'+tag;
const result=read(folder+'/result.json');if(!result.success)throw Error('Incomplete native execution; preserve failure and do not score as success');
const source=read(folder+'/source-snapshot.json'),sourceParts=inventory(read(run+'/source-package.json')),spec=read('poc/expected/FX03/spec.json'),rows=[];
for(const route of ['single','batch']){
 const deck=read(folder+'/'+route+'/snapshot.json'),parts=inventory(read(folder+'/'+route+'/package.json'));
 for(let i=0;i<12;i++){
  const native=compareSlide(source.slides[i],deck.slides[i],source,deck),s=sourceParts[i],p=parts[i];
  const payloads=x=>new Set(x.dependencies.filter(d=>d.binary_sha256).map(d=>d.type+'|'+d.binary_sha256));const expected=payloads(s),got=payloads(p),missingPayloads=[...expected].filter(k=>!got.has(k));
  const missingNames=s.shapes.filter(e=>!p.shapes.some(n=>n.name===e.name&&n.kind===e.kind&&n.parent===e.parent)).map(e=>e.name);
  const missingTypes=[...new Set(s.dependencies.map(d=>d.type))].filter(t=>!p.dependencies.some(d=>d.type===t));
  const row={case_id:spec.cases[i].id,route,native,parts:{missing_targets:p.missing,missing_payloads:missingPayloads,missing_shapes:missingNames,missing_dependency_types:missingTypes,source:s,target:p},structural_pass:native.pass&&!p.missing.length&&!missingPayloads.length&&!missingNames.length&&!missingTypes.length,image:'pending',normal_editing:'pending',dynamic:'requires source and target normal playback confirmation',criteria:'proposed_unapproved'};
  const dir=output+'/'+route+'/'+row.case_id;put(dir+'/metrics.json',row);rows.push(row);
 }
}
put(output+'/structural-summary.json',{count:24,routes:['single','batch'].map(route=>({route,total:12,passed:rows.filter(r=>r.route===route&&r.structural_pass).length})),source_preserved:hash('poc/fixtures/FX03/source.pptx')===read('poc/expected/FX03/source-manifest.json').sha256,cases:rows.map(({parts,...r})=>r),formal_adoption:false});
const plan=rows.map(r=>({id:r.route+'-'+r.case_id,baseline:path.resolve(run+'/fixture-005/slide-'+Number(r.case_id.slice(1))+'.png'),candidate:path.resolve(folder+'/'+r.route+'/slide-'+Number(r.case_id.slice(1))+'.png'),overlay:path.resolve(output+'/'+r.route+'/'+r.case_id+'/overlay.png'),width:1920,height:1080}));put(output+'/image-plan.json',plan);
console.log(JSON.stringify(rows.filter(r=>!r.structural_pass).map(r=>({route:r.route,id:r.case_id,changes:r.native.changes,missing:r.parts.missing_shapes,missingTypes:r.parts.missing_dependency_types})),null,2));
