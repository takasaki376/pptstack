import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const inputs=['AGENTS.md','tasks/README.md','docs/sources/PowerPointプラグイン_技術検証計画書.md','docs/sources/技術検証実行指示書.md','poc/config/criteria.yaml','poc/config/execution.yaml','poc/cases/manifest.yaml','tasks/results/T01-010/attempt-004.md','tasks/results/T01-011/attempt-003.md','tasks/results/T01-012/attempt-007.md','poc/reports/PoC03.md','poc/reports/PoC04.md','poc/reports/PoC05.md','poc/reports/PoC06.md','poc/reports/PoC07.md'];
const snap={task:'T01-013',created_at:new Date().toISOString(),inputs:inputs.map(p=>({path:p,sha256:fs.existsSync(p)?hash(p):null})),fixtures:{},environment:{node:process.version,os:'Windows',powershell:'5.1.26100.10248',office_powerpoint:'16.0.20625.20206 (probe at run start)'}};
const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name).replaceAll('\\','/')]):[];
for(const d of ['FX02','FX03','FX06','FX07'])snap.fixtures[d]=walk('poc/fixtures/'+d).map(f=>({path:f,sha256:hash(f)}));
fs.writeFileSync('tasks/results/T01-013/input-snapshot.json',JSON.stringify(snap,null,2));
console.log(JSON.stringify({inputs:snap.inputs.length,fixtures:Object.fromEntries(Object.entries(snap.fixtures).map(([k,v])=>[k,v.length]))}));
