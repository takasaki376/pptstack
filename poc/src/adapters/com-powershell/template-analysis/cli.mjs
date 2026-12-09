import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {ROOT,inside,slug,sha,json,readJson} from '../../../core/model.mjs';
import {compareTemplate,detectMappings} from './compare.mjs';
const worker='poc/src/adapters/com-powershell/template-analysis/worker.ps1';
const [command,runArg,mappingArg]=process.argv.slice(2);const run=slug(runArg??'');
const base=inside(ROOT,path.join('poc/runs',run,'PoC03'));
fs.mkdirSync(base,{recursive:true});
const spec=readJson(path.join(ROOT,'poc/expected/FX02/spec.json'));
let mapping=null;const mappingPath=inside(ROOT,mappingArg??'poc/expected/FX02/mapping.json');if(command==='render'){mapping=readJson(mappingPath);if(!mapping.confirmed){const refusal={execution_exit:4,execution_status:'stopped',reason:'human mapping pending',engine_started:false,output_pptx_created:false};json(path.join(base,'mapping-rejected.json'),refusal);console.log(JSON.stringify(refusal));process.exit(4);}}
if(!['analyze','render'].includes(command))throw Error('analyze|render RUN-id');
const rows=[];
for(const t of spec.templates){
 const input=inside(ROOT,'poc/fixtures/FX02/'+t.id+'.pptx');if(!fs.existsSync(input))throw Error('Human-created fixture missing: '+t.id);
 const modes=command==='analyze'?['analyze']:['addslide','duplicate'];
 for(const mode of modes){
  const dir=inside(base,t.id+'-'+mode);if(fs.existsSync(dir))throw Error('case already exists: '+dir);fs.mkdirSync(dir,{recursive:true});
  const hash=sha(input);json(path.join(dir,'input-manifest.json'),{path:input,sha256:hash,spec_hash:sha(path.join(ROOT,'poc/expected/FX02/spec.json')),manual_mapping:mapping});
  const args=['-NoLogo','-NoProfile','-NonInteractive','-File',path.join(ROOT,worker),'-Action',command,'-InputFile',input,'-OutputDirectory',dir,'-SpecFile',path.join(ROOT,'poc/expected/FX02/spec.json'),'-Mode',mode==='analyze'?'duplicate':mode];if(mapping)args.push('-MappingFile',mappingPath);
  json(path.join(dir,'request.json'),{executable:'Windows PowerShell 5.1',args,task:'T01-004',origin:'Codex authorized execution',started_at:new Date().toISOString()});
  const start=performance.now();const child=spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',args,{cwd:ROOT,encoding:'utf8',windowsHide:true,timeout:300000});
  fs.writeFileSync(path.join(dir,'stdout.log'),child.stdout??'');fs.writeFileSync(path.join(dir,'stderr.log'),child.stderr??'');
  const response=fs.existsSync(path.join(dir,'adapter-result.json'))?readJson(path.join(dir,'adapter-result.json')):null;
  const comparison=response?.success&&command==='render'?compareTemplate(response,spec,t,mapping):null;
  const result={template:t.id,mode,execution_exit:child.status,execution_status:response?.success?'completed':'failed',input_preserved:sha(input)===hash,duration_ms:performance.now()-start,comparison,detection:response?.before?detectMappings(response.before):null,error:response?.error??null,criteria_approval:'proposed_unapproved',manual_confirmation:'separate record required'};
  json(path.join(dir,'result.json'),result);json(path.join(dir,'metrics.json'),{duration_ms:result.duration_ms,comparison});
  json(path.join(dir,'evidence-manifest.json'),{files:fs.readdirSync(dir).map(n=>({path:n,sha256:sha(path.join(dir,n))})),na:{before_image:'manual-baseline exported by user, stored separately',overlay:'separate image assessment',normal_edit:'pending separate user confirmation'}});
  rows.push(result);console.log(JSON.stringify({template:t.id,mode,exit:child.status,comparison:comparison?.pass,error:result.error}));
  if(child.status!==0||!result.input_preserved)throw Error('adapter execution failed; preserve this attempt, use new run');
 }
}
json(path.join(base,command+'-summary.json'),{command,rows,expected_layouts:18,finished_at:new Date().toISOString()});
