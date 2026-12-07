// Independent source/denominator samples and boundary checks for T01-001 preparation records.
// Reads only. Does not invoke the builder, create fixtures or execute cases.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const json=p=>JSON.parse(read(p));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const plan=read('docs/sources/PowerPointプラグイン_技術検証計画書.md');
const c=json('poc/config/criteria.yaml'),m=json('poc/cases/manifest.yaml'),f=json('poc/fixtures/manifest.json'),e=json('poc/config/execution.yaml'),env=json('poc/environment/environment.json');
const ids=[...Array.from({length:18},(_,i)=>'PoC'+String(i+1).padStart(2,'0')),...Array.from({length:4},(_,i)=>'X0'+(i+1))];
assert.deepEqual(m.cases.map(c=>c.id),ids);assert.deepEqual(f.fixtures.map(f=>f.id),Array.from({length:14},(_,i)=>'FX'+String(i+1).padStart(2,'0')));
const samples=[
 ['PoC01-normal',3,'==','successful_runs','正常3/3'],['PoC01-abnormal',5,'==','conditions','異常5/5'],['PoC01-performance',60,'<=','seconds','生成中央値60秒以内'],
 ['PoC03-layouts',18,'==','layouts','18/18レイアウト'],['PoC05-cases',24,'==','cases','24/24'],['PoC06-cases',78,'==','examples','78/78'],
 ['PoC07-epsilon',1e-9,'<=','absolute','絶対値1e-9以下'],['PoC08-success',60,'==','slide_exports','20/20枚×3回'],
 ['PoC09-precision',80,'>=','percent','precision/recallとも80%以上'],['PoC09-critical',95,'>=','percent','recall95%以上'],['PoC09-improve',8,'>=','findings','10件中8件以上改善'],
 ['PoC11-precision',95,'>=','percent','precision/recall各95%以上'],['PoC12-cases',12,'==','cases','12/12'],['PoC13-cases',6,'==','cases','6/6'],['PoC14-cases',9,'==','cases','9/9'],
 ['PoC15-recall',98,'>=','percent','recall98%以上'],['PoC15-body_font',18,'>=','pt','本文18pt'],['PoC15-note_font',10,'>=','pt','注釈10pt'],['PoC16-false_alarm',5,'<=','percent','誤警告率5%以下'],
 ['PoC17-cases',10,'==','cases','10/10'],['PoC18-extract',99,'>=','percent','抽出一致率99%以上'],['PoC18-classification',90,'>=','percent','分類一致率90%以上'],
 ['X04-median',180,'<=','seconds','中央値180秒以内'],['X04-memory',2,'<=','GB','ピークメモリ2GB以内'],['X04-stagnation',2,'>=','attempts','改善なし2回'],['X04-rounds',3,'>=','rounds','修正3周'],
 ['COMMON-xy',0.5,'<=','pt','各0.5pt以下'],['COMMON-rotation',0.1,'<=','degrees','回転差0.1度以下'],['COMMON-ssim',0.99,'>=','ratio','SSIM 0.99以上'],['COMMON-repeats',5,'==','runs','予熱1回を除いて5回']
];
for(const [id,value,comparison,unit,text] of samples){assert(plan.includes(text),text);const row=c.criteria.find(c=>c.id===id);assert(row,id);assert.equal(row.value,value,id);assert.equal(row.comparison,comparison,id);assert.equal(row.unit,unit,id);}
// Check PLAN's independent numerical expectations without creating FX data or running PoC07.
assert(plan.includes('合計750/753、差3')&&plan.includes('合計763・計画差13'));
assert.deepEqual([[100,120,110,130,140,150].reduce((a,b)=>a+b,0),[90,125,105,135,138,160].reduce((a,b)=>a+b,0)],[750,753]);
assert.equal([90,125,105,135,138,170].reduce((a,b)=>a+b,0)-750,13);
assert.equal(500/200,2.5);assert.equal(800/200,4);assert.equal(100+20-10,110);
assert.deepEqual([[0,2],[2,4],[4,6]].map(([lo,hi],i)=>[0,1,1,2,3,4,5,5].filter(n=>n>=lo&&(i===2?n<=hi:n<hi)).length),[3,2,3]);
for(const row of c.criteria){assert.equal(hash(row.source.file),row.source.sha256);assert.equal(row.approval_status,'proposed_unapproved');assert.equal(row.approval_record,null);assert.equal(row.measurement,null);assert.equal(row.verdict,'not_evaluated');assert(row.population&&row.source_criterion_text);}
assert.equal(new Set(c.criteria.map(c=>c.id)).size,c.criteria.length);
for(const row of m.cases){assert.equal(row.execution_status,'not_run');assert.equal(row.measurements,null);assert(row.owner_tasks.length&&row.required_evidence.includes('manual-check.md'));assert(row.expected_refs.length&&row.source.text);}
const p=id=>m.cases.find(c=>c.id===id);
assert.deepEqual(p('PoC02').phases.map(p=>p.owner_task),['T01-003','T01-022']);assert.equal(p('PoC02').groups.find(g=>g.group_id.endsWith('roundtrip')).repetitions,3);
assert.equal(p('PoC08').phases[0].full_scope,false);assert.equal(p('PoC08').phases[1].sample_count,20);assert.equal(p('PoC08').phases[1].export_repetitions,3);
assert.equal(p('PoC09').groups.find(g=>g.group_id.endsWith('correction')).planned_independent_cases,30);
assert.equal(p('PoC10').groups[0].planned_independent_cases,null);assert.equal(p('X01').groups[0].planned_independent_cases,null);
assert.deepEqual(p('PoC18').groups.find(g=>g.group_id.endsWith('post_confirmation_edit')).additional_dependencies,['PoC12','PoC17']);
assert.deepEqual(f.fixtures.find(f=>f.id==='FX05').creation_owners,['T01-006','T01-007']);
for(const row of f.fixtures){assert.equal(row.created,false);assert.equal(row.sha256,null);assert.equal(row.expected_status,'not_created');assert.equal(row.confirmed_by,null);for(const file of row.planned_files){assert.equal(file.sha256,null);assert.equal(file.size_bytes,null);}}
assert.equal(e.allow_experiments,false);assert.equal(e.real_data_allowed,false);assert.equal(e.external_send_allowed,false);assert.equal(e.storage.retention_period,null);assert.equal(e.storage.custodian,null);
assert.equal(env.poc_runs_performed,0);assert.equal(env.launches_performed,0);assert.equal(env.W1.normal_launch_verified,null);assert.equal(env.C2.generation_roundtrip_verified,false);
for(const dir of ['poc/src','poc/runs','poc/expected'])assert(!fs.existsSync(path.join(root,dir)),dir+' should not be created by preparation');
const report={result:'PASS',targets:22,fixtures:14,criteria:c.criteria.length,independent_threshold_samples:samples.length,arithmetic_reference_checks:6,all_criteria_proposed:true,all_fixtures_uncreated:true,poc_runs:0,office_launches:0,phase_and_owner_checks:'PASS',environment_partial_with_manual_gates:true};
console.log(JSON.stringify(report,null,2));
