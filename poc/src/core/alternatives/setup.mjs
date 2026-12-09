import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';
export const resultRoot='tasks/results/T01-023';
export const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
export const read=p=>JSON.parse(fs.readFileSync(p));
export function put(p,v){if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');}
if(process.argv[1]?.endsWith('setup.mjs')){
 const ledger=read('tasks/task-index.yaml'),t=ledger.tasks.find(t=>t.id==='T01-023');
 const instruction=fs.readFileSync(t.instruction_path,'utf8'),contract=JSON.parse(instruction.match(/```json\s*([\s\S]*?)```/)[1]);
 const files=[];function collect(p){if(!fs.existsSync(p))throw Error('Missing '+p);if(fs.statSync(p).isDirectory()){for(const n of fs.readdirSync(p))collect(path.join(p,n));}else files.push({path:p.replaceAll('\\','/'),sha256:hash(p)});}
 for(const p of [...contract.inputs,'tasks/task-index.yaml','poc/src/core/identity','poc/src/core/diff','poc/src/core/snapshots','poc/src/core/patch','poc/src/core/protection','poc/environment/environment.json'])collect(p);
 put(resultRoot+'/input-snapshot.json',{started_at:new Date().toISOString(),instruction_sha256:hash(t.instruction_path),contract,files,predecessors:t.depends_on.map(id=>ledger.tasks.find(t=>t.id===id)),observes:t.observes.map(id=>ledger.tasks.find(t=>t.id===id)),storage:'local only; prior consent retained; no deletion/push',thresholds:'proposed_unapproved'});
 put(resultRoot+'/attempt-001.md','# T01-023 実行結果 attempt-001\n\n- 実行状態：実行中\n- タスク状態：IN_PROGRESS\n- 指示書：tasks/instructions/T01/T01-023.md（0.1）\n- 入力・hash：input-snapshot.json\n- 正式採用・基準承認：未実施\n');
 t.status='IN_PROGRESS';t.latest_result=resultRoot+'/attempt-001.md';fs.writeFileSync('tasks/task-index.yaml',JSON.stringify(ledger,null,2)+'\n');
}
