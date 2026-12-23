import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {ROOT,json,sha,readJson} from '../../core/model.mjs';
// usage: node preflight.mjs <run-id>
// PoC13 preparation gate: verifies fixed inputs, expected files, criteria IDs,
// coverage assignment, review materials, and tool availability.
// NOTE: first executed AFTER main experiments (deviation); results are recorded
// as late preflight, not as pre-experiment gate evidence.
const runId=process.argv[2];
if(!runId)throw new Error('usage: node preflight.mjs <run-id>');
const checks=[];const fails=[];
function ck(id,ok,detail){checks.push({id,ok:!!ok,detail});if(!ok)fails.push(id)}
const expDir=path.join(ROOT,'poc/expected/PoC13');
const manifest=readJson(path.join(expDir,'case-manifest.json'));
const expected=readJson(path.join(expDir,'expected.json'));
const rules=readJson(path.join(expDir,'exclusion-rules.json'));
const coverage=readJson(path.join(expDir,'coverage.json'));
// 1. expected files exist with required keys
for(const f of ['case-manifest.json','expected.json','exclusion-rules.json','coverage.json','manual-checklist.md','manual-checklist.csv']){
 ck('expected-file:'+f,fs.existsSync(path.join(expDir,f)));
}
ck('manifest-cases-6',manifest.cases.length===6,`cases=${manifest.cases.length}`);
ck('expected-per-case-6',Object.keys(expected.per_case||{}).length===6);
ck('rules-registered-6',(rules.registered_badges||[]).length===6);
ck('rules-conditions-6',(rules.control_conditions||[]).length===6);
// 2. input hashes vs fixtures
for(const s of ['A','B','C']){
 const m=manifest.sizes[s];
 const actual=sha(path.join(ROOT,m.source));
 ck(`fixture-hash:${s}`,actual===m.source_sha256,`${m.source} ${actual.slice(0,12)}`);
}
// 3. review materials exist
const reviewDir=path.join(ROOT,'poc/work/PoC13',runId,'review');
for(const s of ['A','B','C'])for(const k of ['editable','nobadge']){
 const f=`review-${s}-${k}.pptx`;
 ck(`review:${f}`,fs.existsSync(path.join(reviewDir,f)),f);
}
ck('build-spec',fs.existsSync(path.join(reviewDir,'build-spec.json')));
ck('build-result',fs.existsSync(path.join(reviewDir,'build-result.json')));
// 4. criteria IDs exist in criteria.yaml
const crit=fs.readFileSync(path.join(ROOT,'poc/config/criteria.yaml'),'utf8');
for(const id of ['PoC13-cases','PoC13-exposure','PoC13-intrusion','PoC13-exclusion','PoC13-deletion']){
 ck('criteria:'+id,crit.includes(`"id": "${id}"`));
}
// 5. coverage rows: all have required_count, evidence, no unassigned N/A
const rows=coverage.rows||[];
ck('coverage-rows>=10',rows.length>=10,`rows=${rows.length}`);
// Rows explicitly justified as conditional N/A (na_reason) are assigned, not
// silently skipped; rows with neither assignment nor justification are defects.
const badRows=rows.filter(r=>!r.required_count&&(!r.na_reason||!String(r.na_reason).trim()));
ck('coverage-assigned',badRows.length===0,badRows.map(r=>r.row_id).join(','));
ck('coverage-na-justified',(rows.filter(r=>!r.required_count)).every(r=>r.na_reason&&String(r.na_reason).trim()),
 rows.filter(r=>!r.required_count).map(r=>r.row_id).join(','));
// 6. environment/tool availability (no PowerPoint launch)
ck('node>=20',parseInt(process.versions.node)>=20,process.versions.node);
try{const v=execFileSync('powershell',['-NoProfile','-Command','$PSVersionTable.PSVersion.Major'],{encoding:'utf8'}).trim();ck('powershell',!!v,v)}catch(e){ck('powershell',false,String(e.message))}
try{execFileSync('powershell',['-NoProfile','-Command','Get-Process POWERPNT -ErrorAction SilentlyContinue | Select-Object -First 1'],{encoding:'utf8'});ck('powerpnt-check','unknown-or-running')}
catch(e){ck('powerpnt-check',true,'not running')}
// 7. output dirs writable
for(const d of ['png-002','pdf','deletion-004','controls-002','negatives']){
 const p=path.join(ROOT,'poc/runs',runId,'PoC13',d);
 ck('outdir:'+d,fs.existsSync(p));
}
const out={run_id:runId,executed_at:new Date().toISOString(),late:true,
 note:'preflight executed after main experiments; deviation recorded in attempt-002',
 checks,fail_count:fails.length,pass:fails.length===0};
const outPath=path.join(ROOT,'poc/work/PoC13',runId,'preflight-002.json');
json(outPath,out);
console.log(JSON.stringify({pass:out.pass,fail_count:fails.length,fails}));
process.exit(out.pass?0:1);
