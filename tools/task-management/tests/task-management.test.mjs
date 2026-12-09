import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {analyze,load,TARGETS,fileAccess} from '../model.mjs';
import {render} from '../render.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const cli=path.join(ROOT,'tools/task-management/cli.mjs');
function fixture(count=1){
  const files=new Map([['input.md','input']]),contracts=new Map();
  const ledger={tasks:[],decisions:[],poc_mapping:[]};
  for(let n=1;n<=count;n++){
    const id=`T00-${String(n).padStart(3,'0')}`,p=`tasks/instructions/T00/${id}.md`;
    ledger.tasks.push({id,title:'合成タスク',category:'T00',type:'preparation',detail_level:'detailed',status:'TODO',instruction_path:p,instruction_exists:true,
      instruction_version:'0.1',contract_ref:p+'#task-contract',depends_on:[],required_decisions:[],latest_result:null});
    contracts.set(id,{id,instruction_version:'0.1',type:'preparation',purpose:'合成検査',inputs:['input.md'],outputs:[`out-${n}.md`],requirements:['F01'],acceptance:[{id:'AC01',condition:'正しい',verification:'比較'}]});
  }
  const f={ledger,files,contracts,requirements:{requirements:[{id:'F01',title:'親',family:'F',content:'内容',related_ids:[]},{id:'F01-01',title:'子',family:'F',content:'下位',related_ids:['F01']}]},context:{},expectedTargets:[]};
  f.materialize=()=>{for(const row of ledger.tasks)if(row.detail_level==='detailed')files.set(row.instruction_path,'# '+row.id+'\n### task-contract\n```json\n'+JSON.stringify(contracts.get(row.id))+'\n```');};
  f.run=()=>{f.materialize();return analyze({...f,read:p=>{if(!files.has(p))throw Error('missing '+p);return files.get(p);},exists:p=>files.has(p)});};
  return f;
}
const codes=m=>m.diagnostics.filter(d=>d.level==='error').map(d=>d.code);
const has=(m,code)=>assert(m.diagnostics.some(d=>d.code===code),JSON.stringify(m.diagnostics));
function confirmed(f,id='T00-001'){f.context[id]={inputs_reviewed:true,environment_verified:true,scope_verified:true,result_conditions_verified:true,evidence:'合成環境で入力と条件を確認'};}
function decision(f,overrides={}){f.ledger.decisions.push({id:'DEC-TEST',title:'合成判断',proposal_task:'T00-001',status:'not_proposed',approval_required:true,...overrides});}
function approve(f){const d=f.ledger.decisions[0];d.status='approved';d.record_path='decisions/DEC-TEST.json';d.approval={by:'合成利用者',at:'2026-12-07T12:00:00+09:00',source:'明示承認の記録'};f.files.set(d.record_path,JSON.stringify({id:d.id,status:d.status,approval:d.approval}));}

test('正常な詳細と下位要件の間接参照を区別する',()=>{const m=fixture().run();assert.deepEqual(codes(m),[]);assert.equal(m.requirementCoverage[0].direct.length,1);assert.equal(m.requirementCoverage[1].direct.length,0);assert.equal(m.requirementCoverage[1].inherited.length,1);assert.equal(m.summary.unassignedLowerRequirements,1);});
test('重複ID',()=>{const f=fixture();f.ledger.tasks.push({...f.ledger.tasks[0]});has(f.run(),'DUPLICATE_TASK');});
test('存在しない作業依存',()=>{const f=fixture();f.ledger.tasks[0].depends_on=['T00-999'];has(f.run(),'MISSING_DEPENDENCY');});
test('存在しないobserves',()=>{const f=fixture();f.ledger.tasks[0].observes=['T00-999'];has(f.run(),'MISSING_OBSERVES');});
test('存在しないinput_refs',()=>{const f=fixture();f.ledger.tasks[0].input_refs=[{task:'T00-999'}];has(f.run(),'MISSING_INPUT_TASK');});
test('作業依存循環',()=>{const f=fixture(2);f.ledger.tasks[0].depends_on=['T00-002'];f.ledger.tasks[1].depends_on=['T00-001'];has(f.run(),'DEPENDENCY_CYCLE');});
test('必要決定・提案元を含む循環',()=>{const f=fixture(2);decision(f,{proposal_task:'T00-002'});f.ledger.tasks[0].required_decisions=['DEC-TEST'];f.ledger.tasks[1].depends_on=['T00-001'];const m=f.run();has(m,'DECISION_CYCLE');assert(!codes(m).includes('DEPENDENCY_CYCLE'));});
test('observesの循環は開始依存の循環ではない',()=>{const f=fixture(2);f.ledger.tasks[0].observes=['T00-002'];f.ledger.tasks[1].observes=['T00-001'];assert.deepEqual(codes(f.run()),[]);});
test('契約ID不一致',()=>{const f=fixture();f.contracts.get('T00-001').id='T00-999';has(f.run(),'CONTRACT_ID');});
test('契約版不一致',()=>{const f=fixture();f.contracts.get('T00-001').instruction_version='9';has(f.run(),'CONTRACT_VERSION');});
test('契約必須配列の欠落',()=>{const f=fixture();delete f.contracts.get('T00-001').inputs;has(f.run(),'CONTRACT_FIELDS');});
test('壊れたJSON契約を診断して停止する',()=>{const f=fixture();f.materialize();f.files.set(f.ledger.tasks[0].instruction_path,'### task-contract\n```json\n{broken}\n```');const m=analyze({...f,read:p=>f.files.get(p),exists:p=>f.files.has(p)});has(m,'CONTRACT_READ');});
test('重複または不完全なAC',()=>{const f=fixture();f.contracts.get('T00-001').acceptance=[{id:'AC01',condition:'条件',verification:'比較'},{id:'AC01',condition:'別条件'}];has(f.run(),'CONTRACT_AC');});
test('detailedと台帳の契約二重管理',()=>{const f=fixture();f.ledger.tasks[0].purpose='二重の目的';has(f.run(),'DUPLICATE_CONTRACT');});
test('READY保存値と不正状態を拒否',()=>{const f=fixture();f.ledger.tasks[0].status='READY';has(f.run(),'TASK_STATUS');});
test('DONE結果の不在',()=>{const f=fixture();f.ledger.tasks[0].status='DONE';has(f.run(),'DONE_RESULT');});
test('DONEの移動忘れを検出し、移動済みなら正常',()=>{const f=fixture();const t=f.ledger.tasks[0];t.status='DONE';t.latest_result='tasks/results/T00-001/attempt-001.md';f.files.set(t.latest_result,'# T00-001 結果\n- タスク状態：DONE\n');has(f.run(),'DONE_NOT_ARCHIVED');t.instruction_path='tasks/finish/T00-001.md';t.contract_ref=t.instruction_path+'#task-contract';assert.deepEqual(codes(f.run()),[]);});
test('DONE参照先ファイルの欠落',()=>{const f=fixture();Object.assign(f.ledger.tasks[0],{status:'DONE',latest_result:'tasks/results/T00-001/attempt-001.md'});has(f.run(),'RESULT_INVALID');});
test('結果本文の状態との不一致',()=>{const f=fixture();const r='tasks/results/T00-001/attempt-001.md';Object.assign(f.ledger.tasks[0],{status:'DONE',latest_result:r});f.files.set(r,'# T00-001 結果\n- タスク状態：IN_PROGRESS');has(f.run(),'RESULT_INVALID');});
test('正常DONE結果と未完了前提の区別',()=>{const f=fixture(2);const r='tasks/results/T00-001/attempt-001.md';Object.assign(f.ledger.tasks[0],{status:'DONE',latest_result:r,depends_on:['T00-002']});f.files.set(r,'# T00-001 結果\n- タスク状態：DONE\n');has(f.run(),'DONE_DEPENDENCY');});
test('未承認はTODOの確認待ち・実行済みならエラー',()=>{const f=fixture(2);decision(f,{proposal_task:'T00-002'});f.ledger.tasks[0].required_decisions=['DEC-TEST'];let m=f.run();assert.equal(m.summary.errors,0);assert(m.tasks[0].readiness.reasons.some(s=>s.includes('承認待ち')));f.ledger.tasks[0].status='IN_PROGRESS';has(f.run(),'UNAPPROVED_ACTIVE');});
test('承認者などのないapprovedを拒否',()=>{const f=fixture();decision(f,{status:'approved'});has(f.run(),'APPROVAL_EVIDENCE');});
test('台帳だけの承認・不一致の承認記録を拒否',()=>{const f=fixture();decision(f);approve(f);f.files.set('decisions/DEC-TEST.json',JSON.stringify({id:'DEC-OTHER',status:'approved'}));has(f.run(),'APPROVAL_EVIDENCE');});
test('記録一致の承認を確認する',()=>{const f=fixture(2);decision(f,{proposal_task:'T00-002'});approve(f);f.ledger.tasks[0].required_decisions=['DEC-TEST'];confirmed(f);const m=f.run();assert.deepEqual(codes(m),[]);assert.equal(m.tasks[0].readiness.state,'READY');});
test('必要決定と提案元の不在',()=>{const f=fixture();decision(f,{proposal_task:'T00-999'});f.ledger.tasks[0].required_decisions=['DEC-MISSING'];const m=f.run();has(m,'DECISION_PROPOSER');has(m,'MISSING_DECISION');});
test('outlineの未作成指示書は正常',()=>{const f=fixture();Object.assign(f.ledger.tasks[0],{detail_level:'outline',instruction_exists:false,purpose:'概要',outputs:['future.md'],requirements:['F01'],completion:'後で検証'});const m=f.run();assert.deepEqual(codes(m),[]);assert.equal(m.tasks[0].readiness.state,'確認待ち');assert(!render(m)['tasks/task-index.md'].includes('](<instructions/'));});
test('予定成果物は欠落エラーにしない',()=>{const f=fixture(2);f.contracts.get('T00-001').inputs=['future.md'];f.contracts.get('T00-002').outputs=['future.md'];const m=f.run();assert.equal(m.tasks[0].inputStatus[0].state,'planned');assert.deepEqual(m.tasks[0].inputStatus[0].producers,['T00-002']);assert.equal(m.summary.errors,0);});
test('集合入力と生産される可変パスを予定として扱う',()=>{const f=fixture(2);f.contracts.get('T00-001').inputs=['runs/（証跡）'];f.contracts.get('T00-002').outputs=['runs/<run-id>/PoC01/'];assert.equal(f.run().tasks[0].inputStatus[0].state,'planned');});
test('未割当入力を警告する',()=>{const f=fixture();f.contracts.get('T00-001').inputs=['unknown.md'];const m=f.run();has(m,'UNASSIGNED_INPUT');assert.equal(m.tasks[0].inputStatus[0].state,'unassigned');assert.equal(m.summary.errors,0);});
test('任意observes入力は欠落を許容',()=>{const f=fixture();f.contracts.get('T00-001').inputs=['optional.md（存在する場合。observes）'];const m=f.run();assert.equal(m.tasks[0].inputStatus[0].state,'optional');assert.equal(m.summary.warnings,0);});
test('環境不明ではREADYにしない',()=>{const f=fixture();assert.equal(f.run().tasks[0].readiness.state,'確認待ち');confirmed(f);assert.equal(f.run().tasks[0].readiness.state,'READY');f.context['T00-001'].environment_verified=false;assert.equal(f.run().tasks[0].readiness.state,'確認待ち');});
test('確認記録があっても契約エラーならREADY不可',()=>{const f=fixture();confirmed(f);f.contracts.get('T00-001').instruction_version='9';assert.equal(f.run().tasks[0].readiness.state,'確認待ち');});
test('BLOCKED解除・固有開始条件も別途確認',()=>{const f=fixture();Object.assign(f.ledger.tasks[0],{status:'BLOCKED',start_condition:'実機が必要'});confirmed(f);assert.equal(f.run().tasks[0].readiness.state,'確認待ち');Object.assign(f.context['T00-001'],{blocked_resolved:true,start_condition_verified:true});assert.equal(f.run().tasks[0].readiness.state,'READY');});
test('完了指示書の移動と旧パス解決',()=>{const f=fixture();const row=f.ledger.tasks[0],old=row.instruction_path;row.instruction_path='tasks/finish/T00-001.md';row.contract_ref=row.instruction_path+'#task-contract';f.contracts.get(row.id).inputs=[old];const m=f.run();assert.deepEqual(codes(m),[]);assert.equal(m.tasks[0].inputStatus[0].path,row.instruction_path);assert.equal(m.tasks[0].inputStatus[0].state,'existing');});
test('順序未確定の出力競合を警告',()=>{const f=fixture(2);f.contracts.get('T00-001').outputs=['shared/'];f.contracts.get('T00-002').outputs=['shared/file.md'];const m=f.run();has(m,'OUTPUT_CONFLICT');assert.equal(m.conflicts.length,1);f.ledger.tasks[1].depends_on=['T00-001'];assert.equal(f.run().conflicts.length,0);});
test('未割当PoC/Xと宣言不一致を検出',()=>{const f=fixture();f.expectedTargets=['PoC01'];has(f.run(),'UNASSIGNED_COVERAGE');f.ledger.poc_mapping=[{id:'PoC01',tasks:['T00-001']}];has(f.run(),'COVERAGE_MISMATCH');f.ledger.tasks[0].poc_coverage=['PoC01'];assert.equal(f.run().summary.errors,0);});
test('未割当大分類と存在しない要件ID',()=>{const f=fixture();f.requirements.requirements.push({id:'NF01'});has(f.run(),'UNASSIGNED_REQUIREMENT');f.contracts.get('T00-001').requirements=['F99'];has(f.run(),'UNKNOWN_REQUIREMENT');});
test('壊れた要件行を構造診断する',()=>{const f=fixture();f.requirements.requirements.push(null);has(f.run(),'REQUIREMENT_FIELDS');});
test('成果物候補の存在しない担当を検出',()=>{const f=fixture();f.ledger.artifact_candidates=[{id:'A01',task_ids:['T00-999']}];has(f.run(),'ARTIFACT_TASK');});
test('同じ投影からの生成が決定的でセルを壊さない',()=>{const f=fixture();f.contracts.get('T00-001').purpose='a|b\n<c>';const m=f.run();assert.deepEqual(render(m),render(m));assert.match(render(m)['tasks/task-index.md'],/a\\\|b<br>&lt;c&gt;/);assert.equal(Object.keys(render(m)).length,3);});
test('ルート外の相対パスを拒否',()=>{const io=fileAccess(ROOT);assert.throws(()=>io.resolve('../outside'));assert.throws(()=>io.resolve('C:/Windows/file'));assert.equal(io.exists('../outside'),false);});
test('実台帳121件・PLAN22対象・38分類の検査と決定的生成',()=>{const m=load(ROOT);assert.equal(m.summary.errors,0,JSON.stringify(m.diagnostics));assert.equal(m.summary.tasks,121);assert.equal(m.summary.detailed,19);assert.equal(m.summary.outline,102);assert.equal(m.summary.topLevel,38);assert.equal(m.summary.coverageTargets,22);assert.deepEqual(m.coverage.map(c=>c.id),TARGETS);assert.deepEqual(render(m),render(load(ROOT)));});
test('CLIの検査/生成/再生成比較/陳腐化検出/終了コードを隔離環境で確認',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pptstack-task-management-'));
  const put=(p,data)=>{fs.mkdirSync(path.dirname(path.join(dir,p)),{recursive:true});fs.writeFileSync(path.join(dir,p),data);};
  try{
    const f=fixture();f.materialize();f.ledger.tasks[0].poc_coverage=TARGETS;f.ledger.poc_mapping=TARGETS.map(id=>({id,tasks:['T00-001']}));
    put('tasks/task-index.yaml',JSON.stringify(f.ledger));put('docs/requirements/requirements.yaml',JSON.stringify(f.requirements));
    put('docs/sources/PowerPointプラグイン_技術検証計画書.md',TARGETS.map(id=>id.startsWith('PoC')?`### ${id}：合成`:`### 10.${Number(id.slice(1))} 横断合成`).join('\n'));
    for(const [p,text] of f.files)put(p,text);
    const run=(...args)=>spawnSync(process.execPath,[cli,...args,'--root',dir],{encoding:'utf8'});
    assert.equal(run('check').status,0);assert.equal(run('generate','--check').status,1);
    assert.equal(run('generate').status,0);assert.equal(run('generate','--check').status,0);
    const before=fs.readFileSync(path.join(dir,'tasks/task-index.md'),'utf8');assert.equal(run('generate').status,0);assert.equal(fs.readFileSync(path.join(dir,'tasks/task-index.md'),'utf8'),before);
    put('tasks/task-index.md','stale');assert.equal(run('generate','--check').status,1);
    put('tasks/task-index.yaml','broken JSON');assert.equal(run('check').status,2);
    f.ledger.tasks[0].status='READY';put('tasks/task-index.yaml',JSON.stringify(f.ledger));assert.equal(run('check').status,1);
    assert.equal(run('unknown').status,2);assert.equal(run('check','--unknown').status,2);
    assert.equal(fs.readFileSync(path.join(dir,'tasks/task-index.md'),'utf8'),'stale','不正台帳で成果物を上書きしない');
  }finally{
    const resolved=path.resolve(dir),base=path.resolve(os.tmpdir());
    assert(resolved.startsWith(base+path.sep)&&path.basename(resolved).startsWith('pptstack-task-management-'));
    fs.rmSync(resolved,{recursive:true,force:true});
  }
});
