import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {spawnSync} from 'node:child_process';
import {inspectTextDeck} from './pptx-text.mjs';
const mode=process.argv[2];if(!['smoke','main'].includes(mode))throw Error('mode');
const base='poc/runs/RUN-PoC15-20261220-001/PoC15/W02',rev=`${base}/boundary-revision-001`,out=`${rev}/${mode}-audit`;
if(fs.existsSync(out))throw Error('output collision');fs.mkdirSync(out);
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const plan=read(`${rev}/plan.json`),old=inspectTextDeck(plan.source),saved=inspectTextDeck(`${rev}/${mode}/source.pptx`),gen=read(`${rev}/${mode}/generation.json`),proc=read(`${rev}/${mode}-process.json`);
const targets=plan.targets.filter(c=>mode==='main'||c.variant===1),errors=[],rows=[];
for(const c of plan.cases){const t=targets.find(t=>t.region_id===c.region_id),o=gen.observations.find(o=>o.region_id===c.region_id),s=saved.slides.find(s=>s.index===c.slide),p=old.slides.find(s=>s.index===c.slide),n=c.region_id+(c.kind==='table'?'-table':'-target'),obj=s?.objects.find(o=>o.name===n),prev=p?.objects.find(o=>o.name===n);const text=c.kind==='table'?obj?.table?.rows[0]?.cells[0]?.txBody?.text:obj?.text_bodies[0]?.text;const fail=[];
 if(text!==c.creation_text||o?.text!==c.creation_text)fail.push('text');if(obj?.physical_id!==prev?.physical_id||s?.slide_id!==p?.slide_id)fail.push('ID');if(o?.font_size!==18||o?.space_within!==1||o?.line_rule_within!==-1)fail.push('typography');
 if(t){if(Math.abs(o.width-t.rect.width)>.02||o.height!==40||o.wordwrap!==0)fail.push('target_dimensions');}
 else if(JSON.stringify(obj)!==JSON.stringify(prev))fail.push('non_target_structure');
 if(fail.length)errors.push(c.region_id+':'+fail.join(','));rows.push({region_id:c.region_id,changed:!!t,fail});
}
const targetNames=new Set(targets.flatMap(c=>[c.region_id+'-target',c.region_id+'-inner-guide']));
for(const s of saved.slides){const p=old.slides.find(p=>p.index===s.index);if(JSON.stringify(s.objects.filter(o=>!targetNames.has(o.name)))!==JSON.stringify(p.objects.filter(o=>!targetNames.has(o.name))))errors.push('non_target_all_shapes:'+s.index);}
if(!gen.success||!gen.reopened||proc.afterPids?.length!==0||gen.source_sha256_before!==plan.source_sha256||gen.source_sha256_after!==plan.source_sha256||hash(plan.source)!==plan.source_sha256||hash(`${rev}/${mode}/source.pptx`)!==gen.saved_sha256)errors.push('process_or_hash');
const ps='poc/src/adapters/text-overflow/audit-boundary-images.ps1';const b=fs.readFileSync(ps);if(b[0]!==239)fs.writeFileSync(ps,Buffer.concat([Buffer.from([239,187,191]),b]));
const args=['-NoLogo','-NoProfile','-File',path.resolve(ps),'-Mode',mode,'-OutputFile',path.resolve(out+'/image-audit.json')];const r=spawnSync('powershell.exe',args,{encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:1024*1024});fs.writeFileSync(`${out}/stdout.log`,r.stdout||'');fs.writeFileSync(`${out}/stderr.log`,r.stderr||'');if(r.status!==0)errors.push('pixel_audit_exit:'+r.status);
const images=fs.existsSync(out+'/image-audit.json')?read(out+'/image-audit.json'):null;if(!images?.pass)errors.push('pixel_audit_failed');
const result={at:new Date().toISOString(),mode,source_sha256:gen.saved_sha256,rows,errors,changed:targets.length,unchanged:100-targets.length,pixels:images,pass:errors.length===0};fs.writeFileSync(`${out}/audit.json`,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({...result,rows:undefined,pixels:images?{unchanged:images.unchanged.length,targetInk:images.changed_target_ink,errors:images.errors}:null}));if(!result.pass)process.exitCode=5;
