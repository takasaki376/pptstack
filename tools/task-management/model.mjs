import fs from 'node:fs';
import path from 'node:path';

export const TARGETS = [...Array.from({length:18},(_,i)=>`PoC${String(i+1).padStart(2,'0')}`), ...Array.from({length:4},(_,i)=>`X${String(i+1).padStart(2,'0')}`)];
const STATUSES = new Set(['TODO','IN_PROGRESS','REVIEW','DONE','BLOCKED','CANCELLED']);
const TYPES = new Set(['preparation','poc','logical-spec','design','implementation','test','review','planning','documentation']);
const validString = x => typeof x === 'string' && x.trim().length > 0;
const list = x => Array.isArray(x) ? x : [];
export const cleanPath = value => typeof value === 'string' ? value.split('（')[0].trim().replaceAll('\\','/') : '';
const symbolic = p => /[<>*]|attempt-NNN|証跡集合|成果物集合/.test(p);
const pathMatch = (output,input) => {
  if (!output || !input) return false;
  if (output === input || output.endsWith('/') && input.startsWith(output)) return true;
  if (input.endsWith('/') && output.startsWith(input)) return true; // A declared collection of produced files.
  if (symbolic(output)) {
    const escaped=output.split(/<[^>]+>|attempt-NNN|\*/g).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[^/]+');
    return new RegExp(`^${escaped}${output.endsWith('/')?'.*':''}$`).test(input);
  }
  return false;
};

export function fileAccess(root) {
  const resolve = p => {
    if (!validString(p) || path.isAbsolute(p) || /^[a-z]:/i.test(p)) throw Error(`相対パスが必要: ${p}`);
    const resolved=path.resolve(root,p), relative=path.relative(root,resolved);
    if(relative==='..'||relative.startsWith('..'+path.sep)) throw Error(`ルート外のパス: ${p}`);
    return resolved;
  };
  return {
    read:p=>fs.readFileSync(resolve(p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n'),
    exists:p=>{try{return fs.existsSync(resolve(p));}catch{return false;}},
    resolve,
  };
}

export function load(root, context={}) {
  const access=fileAccess(root);
  const ledger=JSON.parse(access.read('tasks/task-index.yaml'));
  const requirements=JSON.parse(access.read('docs/requirements/requirements.yaml'));
  const plan=access.read('docs/sources/PowerPointプラグイン_技術検証計画書.md');
  const planPocs=[...plan.matchAll(/^### (PoC\d{2})：/gm)].map(m=>m[1]);
  const planCross=[...plan.matchAll(/^### 10\.([1-4]) /gm)].map(m=>`X0${m[1]}`);
  return analyze({ledger,requirements,...access,context,expectedTargets:[...planPocs,...planCross],verifyPlan:true});
}

// Pure projection: injectable filesystem makes abnormal fixtures independent of the real ledger.
export function analyze({ledger, requirements={requirements:[]}, read, exists, context={}, expectedTargets=TARGETS, verifyPlan=false}) {
  const diagnostics=[];
  const add=(level,code,subject,message)=>diagnostics.push({level,code,subject,message});
  const error=(code,id,message)=>add('error',code,id,message);
  const warn=(code,id,message)=>add('warning',code,id,message);
  const rows=list(ledger.tasks), decisions=list(ledger.decisions), tasks=[], ids=new Map(), decisionIds=new Map();
  if(!Array.isArray(ledger.tasks)||!rows.length) error('LEDGER_TASKS','ledger','tasksは空でない配列が必要');
  if(!Array.isArray(ledger.decisions))error('LEDGER_DECISIONS','ledger','decisions配列が必要');
  for(const row of rows){
    if(!row||typeof row!=='object'){error('TASK_FIELDS','ledger','タスク行はオブジェクトが必要');continue;}
    if(ids.has(row.id))error('DUPLICATE_TASK',row.id,'ID重複');
    ids.set(row.id,row);
    for(const k of ['id','title','category','type','detail_level','status','instruction_path'])if(!validString(row[k]))error('TASK_FIELDS',row.id,`${k}が必要`);
    if(!/^T\d{2}-\d{3}$/.test(row.id))error('TASK_ID',row.id,'ID形式不正');
    if(row.category!==String(row.id).split('-')[0])error('TASK_CATEGORY',row.id,'分類とID不一致');
    if(!STATUSES.has(row.status))error('TASK_STATUS',row.id,'不正なstatus（READYは保存しない）');
    if(!TYPES.has(row.type))error('TASK_TYPE',row.id,'種別不正');
    for(const k of ['depends_on','required_decisions'])if(!Array.isArray(row[k])||!row[k].every(validString))error('TASK_FIELDS',row.id,`${k}はID配列が必要`);
    if(!Object.hasOwn(row,'latest_result')||row.latest_result!==null&&!validString(row.latest_result))error('TASK_FIELDS',row.id,'latest_resultは相対パスまたはnullが必要');
    if(row.observes!==undefined&&(!Array.isArray(row.observes)||!row.observes.every(validString)))error('TASK_FIELDS',row.id,'observesはID配列');
    let contract={purpose:row.purpose,outputs:row.outputs,requirements:row.requirements,inputs:[],acceptance:[{id:'概要',condition:row.completion}]};
    if(row.detail_level==='detailed'){
      if(row.contract_ref!==row.instruction_path+'#task-contract')error('CONTRACT_REF',row.id,'contract_refは現在パス#task-contractが必要');
      try{
        const text=read(row.instruction_path), first=text.match(/```json\s*([\s\S]*?)\s*```/);
        if(!first)throw Error('最初のJSONブロックがない');
        if(!/^### task-contract\s*$/m.test(text.slice(0,first.index)))throw Error('最初のJSONより前にtask-contract見出しが必要');
        contract=JSON.parse(first[1]);
        if(!contract||typeof contract!=='object'||Array.isArray(contract)){contract={};throw Error('task-contractはオブジェクトが必要');}
        if(contract.id!==row.id)error('CONTRACT_ID',row.id,'契約ID不一致');
        if(!validString(row.instruction_version)||contract.instruction_version!==row.instruction_version)error('CONTRACT_VERSION',row.id,'指示書版不一致');
        if(contract.type!==row.type)error('CONTRACT_TYPE',row.id,'契約種別不一致');
        if(!validString(contract.purpose))error('CONTRACT_FIELDS',row.id,'目的が必要');
        for(const key of ['inputs','outputs','requirements'])if(!Array.isArray(contract[key])||!contract[key].every(validString))error('CONTRACT_FIELDS',row.id,`${key}は文字列配列が必要`);
        const ac=contract.acceptance;
        if(!Array.isArray(ac)||!ac.length||ac.some(a=>!a||!['id','condition','verification'].every(k=>validString(a[k])))||new Set(ac.map(a=>a?.id)).size!==ac.length)error('CONTRACT_AC',row.id,'ACのID・条件・検証と一意性が必要');
        for(const key of ['purpose','inputs','outputs','requirements','completion'])if(Object.hasOwn(row,key))error('DUPLICATE_CONTRACT',row.id,`detailedの${key}を二重管理している`);
      }catch(e){error('CONTRACT_READ',row.id,e.message);}
      if(row.instruction_exists!==true)error('INSTRUCTION_FLAG',row.id,'detailedのinstruction_existsがtrueではない');
    }else if(row.detail_level==='outline'){
      for(const k of ['purpose','completion'])if(!validString(row[k]))error('OUTLINE_FIELDS',row.id,`${k}が必要`);
      for(const k of ['outputs','requirements'])if(!Array.isArray(row[k])||!row[k].every(validString))error('OUTLINE_FIELDS',row.id,`${k}は文字列配列が必要`);
      if(row.instruction_exists!==exists(row.instruction_path))error('INSTRUCTION_FLAG',row.id,'outlineの実在フラグと配置が不一致');
      if(row.status==='DONE')error('OUTLINE_DONE',row.id,'未詳細化のままDONEにはできない');
    }else error('DETAIL_LEVEL',row.id,'outline/detailedが必要');
    tasks.push({...row,purpose:contract.purpose??'',inputs:list(contract.inputs),outputs:list(contract.outputs),requirements:list(contract.requirements),acceptance:list(contract.acceptance)});
  }
  const taskById=new Map(tasks.map(t=>[t.id,t]));
  if(typeof ledger.all_tasks_unexecuted==='boolean'&&ledger.all_tasks_unexecuted!==tasks.every(t=>t.status==='TODO'&&!t.latest_result))error('INITIAL_STATE_FLAG','ledger','全件未実施フラグと実際の状態が不一致');
  for(const d of decisions){
    if(!d||typeof d!=='object'){error('DECISION_FIELDS','ledger','決定行はオブジェクトが必要');continue;}
    if(decisionIds.has(d.id))error('DUPLICATE_DECISION',d.id,'決定ID重複');
    decisionIds.set(d.id,d);
    if(!validString(d.id)||!validString(d.status)||typeof d.approval_required!=='boolean')error('DECISION_FIELDS',d.id,'id/status/approval_requiredが必要');
    if(!ids.has(d.proposal_task))error('DECISION_PROPOSER',d.id,'提案元タスクが存在しない');
    if(!['not_proposed','proposed','pending','approved','rejected','承認待ち','承認済'].includes(d.status))error('DECISION_STATUS',d.id,'不正な決定状態');
    if(['approved','承認済'].includes(d.status)&&!approvalValid(d))error('APPROVAL_EVIDENCE',d.id,'承認者・日時・出所・実在記録が不足');
  }
  function approvalValid(d){
    if(!d||!['approved','承認済'].includes(d.status)||!validString(d.record_path)||!exists(d.record_path)||!['by','at','source'].every(k=>validString(d.approval?.[k]))||!Number.isFinite(Date.parse(d.approval.at)))return false;
    try{const record=JSON.parse(read(d.record_path));return record.id===d.id&&['approved','承認済'].includes(record.status)&&['by','at','source'].every(k=>record.approval?.[k]===d.approval[k]);}catch{return false;}
  }
  const graph=new Map(tasks.map(t=>[t.id,[]]));
  for(const t of tasks){
    if(t.status==='DONE'&&t.instruction_path!==`tasks/finish/${t.id}.md`)error('DONE_NOT_ARCHIVED',t.id,'完了指示書をfinishへ移し台帳を同期する必要がある');
    for(const id of list(t.depends_on)){if(!ids.has(id))error('MISSING_DEPENDENCY',t.id,id);else graph.get(t.id).push(id);}
    for(const id of list(t.observes))if(!ids.has(id))error('MISSING_OBSERVES',t.id,id);
    for(const input of list(t.input_refs))if(!ids.has(input?.task))error('MISSING_INPUT_TASK',t.id,String(input?.task));
    for(const id of list(t.required_decisions)){
      const d=decisionIds.get(id);if(!d)error('MISSING_DECISION',t.id,id);
      else if(['DONE','IN_PROGRESS'].includes(t.status)&&!approvalValid(d))error('UNAPPROVED_ACTIVE',t.id,`${id}の明示承認なし`);
    }
    for(const id of list(t.proposes_decisions))if(!decisionIds.has(id)||decisionIds.get(id).proposal_task!==t.id)error('DECISION_PROPOSER',t.id,id);
    if(t.latest_result){
      try{
        if(!new RegExp(`^tasks/results/${t.id}/attempt-\\d{3,}\\.md$`).test(t.latest_result))throw Error('結果パスとタスクID不一致');
        const content=read(t.latest_result);
        if(!content.startsWith('# '+t.id+' '))throw Error('結果本文のID不一致');
        if(t.status==='DONE'&&!/^- タスク状態[：:]\s*DONE\s*$/m.test(content))throw Error('結果本文がDONEでない');
      }catch(e){error('RESULT_INVALID',t.id,e.message);}
    }else if(t.status==='DONE')error('DONE_RESULT',t.id,'DONEのlatest_resultがない');
    if(t.status==='DONE'&&list(t.depends_on).some(id=>taskById.get(id)?.status!=='DONE'))error('DONE_DEPENDENCY',t.id,'作業前提がDONEでない');
  }
  function cycles(g,code){const seen=new Set(),active=new Set();function visit(id,chain){if(active.has(id)){error(code,id,[...chain,id].join(' → '));return;}if(seen.has(id))return;active.add(id);for(const x of g.get(id)??[])visit(x,[...chain,id]);active.delete(id);seen.add(id);}for(const id of g.keys())visit(id,[]);}
  cycles(graph,'DEPENDENCY_CYCLE');
  const gates=new Map([...graph].map(([id,edges])=>[id,[...edges]]));
  for(const d of decisions)if(validString(d?.id))gates.set(d.id,[d.proposal_task].filter(id=>ids.has(id)));
  for(const t of tasks)gates.get(t.id).push(...list(t.required_decisions).filter(id=>decisionIds.has(id)));
  cycles(gates,'DECISION_CYCLE');
  if(verifyPlan&&(expectedTargets.length!==22||TARGETS.some(id=>!expectedTargets.includes(id))))error('PLAN_TARGETS','PLAN','PoC18＋横断4の取得件数不一致');
  const mappings=new Map();
  for(const m of list(ledger.poc_mapping)){
    if(mappings.has(m.id))error('DUPLICATE_COVERAGE',m.id,'PoC対応ID重複');
    mappings.set(m.id,list(m.tasks));
    if(!expectedTargets.includes(m.id))error('UNKNOWN_COVERAGE',m.id,'PLANにない対象');
    for(const id of list(m.tasks))if(!ids.has(id))error('COVERAGE_TASK',m.id,id);
  }
  const coverage=expectedTargets.map(id=>{
    const mapped=mappings.get(id)??[],claimed=tasks.filter(t=>list(t.poc_coverage).includes(id)).map(t=>t.id);
    if(!mapped.length||!claimed.length)error('UNASSIGNED_COVERAGE',id,'PoC/Xが未割当');
    if(JSON.stringify([...mapped].sort())!==JSON.stringify([...claimed].sort()))error('COVERAGE_MISMATCH',id,'poc_mappingとpoc_coverageが不一致');
    return {id,tasks:mapped};
  });
  for(const t of tasks)for(const id of list(t.poc_coverage))if(!expectedTargets.includes(id))error('UNKNOWN_COVERAGE',t.id,id);
  const reqs=list(requirements.requirements).filter(r=>r&&typeof r==='object'),reqIds=new Set();
  if(!Array.isArray(requirements.requirements))error('REQUIREMENT_FIELDS','requirements','requirements配列が必要');
  if(reqs.length!==list(requirements.requirements).length)error('REQUIREMENT_FIELDS','requirements','要件行はオブジェクトが必要');
  for(const r of reqs){if(!validString(r?.id))error('REQUIREMENT_FIELDS','requirements','要件IDがない');if(reqIds.has(r?.id))error('DUPLICATE_REQUIREMENT',r.id,'要件ID重複');reqIds.add(r?.id);}
  for(const t of tasks)for(const id of t.requirements)if(!reqIds.has(id)&&!expectedTargets.includes(id))error('UNKNOWN_REQUIREMENT',t.id,id);
  const requirementCoverage=reqs.map(r=>{
    const direct=tasks.filter(t=>t.requirements.includes(r.id)).map(t=>t.id);
    const parents=[...new Set([r.id.includes('-')?r.id.split('-')[0]:null,...list(r.related_ids)])].filter(id=>id&&id!==r.id);
    const inherited=tasks.filter(t=>parents.some(id=>t.requirements.includes(id))&&!direct.includes(t.id)).map(t=>t.id);
    if(!direct.length&&/^(?:F|NF)\d{2}$/.test(r.id))warn('UNASSIGNED_REQUIREMENT',r.id,'大分類の直接割当なし');
    return {...r,direct,inherited};
  });
  if(requirements.counts?.top_level!==undefined&&requirements.counts.top_level!==reqs.filter(r=>/^(?:F|NF)\d{2}$/.test(r.id)).length)error('REQUIREMENT_COUNT','requirements','要件正本の大分類件数と実データ不一致');
  const artifacts=new Set();
  for(const item of list(ledger.artifact_candidates)){
    if(!validString(item?.id)||artifacts.has(item.id))error('ARTIFACT_ID',item?.id,'成果物候補IDが不正または重複');
    artifacts.add(item?.id);
    for(const id of list(item?.task_ids))if(!ids.has(id))error('ARTIFACT_TASK',item.id,id);
    if(!list(item?.task_ids).length)warn('UNASSIGNED_ARTIFACT',item?.id,'成果物候補の担当なし');
  }
  function classify(raw,t){
    let p=cleanPath(raw),note='';
    if(typeof raw!=='string'||!p)return {raw,state:'unassigned',path:p,producers:[],note:'パス未具体化'};
    const optional=/存在する場合|observes/.test(raw);
    const old=p.match(/^tasks\/instructions\/[^/]+\/(T\d{2}-\d{3})\.md$/);
    if(old&&taskById.has(old[1])){p=taskById.get(old[1]).instruction_path;note='現在指示書パスへ解決';}
    const result=p.match(/^tasks\/results\/(T\d{2}-\d{3})\/$/);
    if(result){const owner=taskById.get(result[1]);if(owner?.latest_result&&exists(owner.latest_result))return {raw,path:owner.latest_result,state:'existing',producers:[owner.id],note:'latest_resultを解決'};
      return {raw,path:p,state:owner&&owner.status!=='DONE'?'planned':optional?'optional':'unassigned',producers:owner?[owner.id]:[],note:'最新結果は未作成'};}
    if(p==='tasks/instructions/'&&/初期13件|task-contract/.test(raw))return {raw,path:p,state:'existing',producers:[],note:'finish含む台帳の詳細契約集合（個別に検査）'};
    if(!symbolic(p)&&exists(p))return {raw,path:p,state:'existing',producers:[],note};
    const producers=tasks.filter(owner=>owner.outputs.some(o=>pathMatch(cleanPath(o),p)));
    const pending=producers.filter(owner=>owner.status!=='DONE'&&owner.status!=='CANCELLED');
    return {raw,path:p,state:optional?'optional':pending.length?'planned':'unassigned',producers:pending.map(x=>x.id),note:symbolic(p)?'集合・可変パスは実体を未確認':producers.length?'生産元完了後の実体なし':'生産元未割当'};
  }
  for(const t of tasks){
    t.inputStatus=t.inputs.map(raw=>classify(raw,t));
    if(t.detail_level==='outline')for(const entry of list(t.input_refs))t.inputStatus.push({raw:`${entry.task}: ${entry.source??''}`,path:taskById.get(entry.task)?.latest_result??'',state:taskById.get(entry.task)?.latest_result?'existing':'planned',producers:[entry.task],note:'成果物内容・版・環境は未確認'});
    for(const input of t.inputStatus)if(input.state==='unassigned'&&t.status!=='DONE')warn('UNASSIGNED_INPUT',t.id,input.raw);
    const reasons=[];
    if(!['TODO','BLOCKED'].includes(t.status))t.readiness={state:'対象外',reasons:[t.status]};
    else {
      if(t.detail_level!=='detailed')reasons.push('指示書未詳細化');
      for(const id of list(t.depends_on))if(taskById.get(id)?.status!=='DONE')reasons.push(`前提待ち:${id}`);
      for(const id of list(t.required_decisions))if(!approvalValid(decisionIds.get(id)))reasons.push(`承認待ち:${id}`);
      if(t.inputStatus.some(x=>!['existing','optional'].includes(x.state)))reasons.push('予定・未割当入力あり');
      const checks=context[t.id];
      if(t.status==='BLOCKED'&&checks?.blocked_resolved!==true)reasons.push('BLOCKED解除未確認');
      if(!checks||!['inputs_reviewed','environment_verified','scope_verified','result_conditions_verified'].every(k=>checks[k]===true)||!validString(checks.evidence))reasons.push('入力版・結果条件・環境・作業範囲の確認待ち');
      if(validString(t.start_condition)&&checks?.start_condition_verified!==true)reasons.push('固有開始条件の確認待ち');
      t.readiness={state:reasons.length?'確認待ち':'READY',reasons};
    }
  }
  const ancestors=id=>{const found=new Set();function walk(x){for(const parent of graph.get(x)??[])if(!found.has(parent)){found.add(parent);walk(parent);}}walk(id);return found;};
  const conflicts=[];
  for(let i=0;i<tasks.length;i++)for(let j=i+1;j<tasks.length;j++){
    const a=tasks[i],b=tasks[j];if([a,b].some(t=>['DONE','CANCELLED'].includes(t.status))||ancestors(a.id).has(b.id)||ancestors(b.id).has(a.id))continue;
    const overlaps=[...new Set(a.outputs.flatMap(x=>b.outputs.filter(y=>pathMatch(cleanPath(x),cleanPath(y))||pathMatch(cleanPath(y),cleanPath(x))).map(y=>`${x} ↔ ${y}`)))];
    if(overlaps.length){conflicts.push({tasks:[a.id,b.id],outputs:overlaps});warn('OUTPUT_CONFLICT',`${a.id}/${b.id}`,overlaps.join('、'));}
  }
  // Malformed contracts/graphs must never produce a READY candidate, even with a context file.
  if(diagnostics.some(d=>d.level==='error'))for(const t of tasks)if(t.readiness.state==='READY')t.readiness={state:'確認待ち',reasons:['台帳・契約の構造エラーを先に解決']};
  return {ledger,requirements,tasks,decisions,coverage,requirementCoverage,conflicts,diagnostics,
    summary:{tasks:tasks.length,detailed:tasks.filter(t=>t.detail_level==='detailed').length,outline:tasks.filter(t=>t.detail_level==='outline').length,
      statuses:Object.fromEntries([...STATUSES].map(s=>[s,tasks.filter(t=>t.status===s).length])),requirements:reqs.length,topLevel:reqs.filter(r=>/^(?:F|NF)\d{2}$/.test(r.id)).length,
      coverageTargets:coverage.length,unassignedLowerRequirements:requirementCoverage.filter(r=>/^F\d{2}-/.test(r.id)&&!r.direct.length).length,
      errors:diagnostics.filter(d=>d.level==='error').length,warnings:diagnostics.filter(d=>d.level==='warning').length}};
}
