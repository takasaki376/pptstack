import fs from 'node:fs';import path from 'node:path';import {put,read,hash} from './setup.mjs';import {diff} from '../diff/compare.mjs';import {normalize} from '../snapshots/normalize.mjs';
const root='poc/runs/RUN-T01-023-20261209/T01-023/transactions-001',inv=read('poc/expected/FX05/protection/cases.json');
const all=read(root+'/regression-summary.json'),metrics=[];
for(const candidate of ['A','B']){
 let total=0,preserved=0,allowed=0,expectedAllowed=0;const cases=[];
 for(const c of inv.main){
  const dir=root+'/regression/'+c.case_id+'/'+candidate,entry=all.find(x=>x.candidate===candidate&&x.case_id===c.case_id),P=read(dir+'/P.json'),after=entry.result.applied?read(dir+'/attempt-001/after.json'):P;
  const target=c.expected.protected_target,scope=c.expected.protected_scope,fields=inv.protection_mapping[scope],protectedRows=[];
  for(const [id,e]of Object.entries(P.entities)){if(scope==='slide'?(id!==target&&e.attrs.slide!==target):id!==target)continue;for(const [attribute,value]of Object.entries(e.attrs))if(typeof fields==='string'||fields.includes(attribute))protectedRows.push({id,attribute,value});}
  const kept=protectedRows.filter(r=>JSON.stringify(after.entities[r.id]?.attrs[r.attribute])===JSON.stringify(r.value)).length;total+=protectedRows.length;preserved+=kept;
  const applied=c.expected.allowed.filter(r=>entry.result.applied&&JSON.stringify(after.entities[r.id]?.attrs[r.attribute])===JSON.stringify(r.value)).length;allowed+=applied;expectedAllowed+=c.expected.allowed.length;
  const expected=structuredClone(P);for(const r of c.expected.allowed)expected.entities[r.id].attrs[r.attribute]=r.value;
  const exact=diff(expected,after).changes.length===0;
  cases.push({...entry,protected:kept,protected_total:protectedRows.length,allowed:applied,allowed_expected:c.expected.allowed.length,exact,pass:entry.pass&&kept===protectedRows.length&&applied===c.expected.allowed.length&&exact&&entry.source_preserved&&entry.design_preserved});
 }
 metrics.push({candidate,main:{pass:cases.filter(c=>c.pass).length,total:12},protected:{preserved,total},allowed:{applied:allowed,expected:expectedAllowed},refusals:cases.filter(c=>c.result.exit_code===4).length,extra:{passed:all.filter(c=>c.candidate===candidate&&!inv.main.some(x=>x.case_id===c.case_id)&&c.pass).length,total:10},cases});
}
put(root+'/metrics.json',metrics);
const jobs=[],extractJobs=[],nativeRoot='poc/runs/RUN-T01-023-20261209/T01-023/native-001';
function add(file,id,render=true){const dir=nativeRoot+'/'+id;fs.mkdirSync(dir,{recursive:true});jobs.push({case_id:id,action:'save',input:path.resolve(file),output:path.resolve(dir+'/saved.pptx'),image_dir:path.resolve(dir),render_slides:render?[1]:[]});extractJobs.push({action:'read',input:path.resolve(dir+'/saved.pptx'),output:path.resolve(dir+'/saved-package.json')});}
for(const c of inv.main.filter(c=>c.kind==='normal'))for(const candidate of ['A','B']){const dir=root+'/regression/'+c.case_id+'/'+candidate;if(fs.existsSync(dir+'/published.pptx'))add(dir+'/published.pptx',c.case_id+'-'+candidate);}
for(const c of inv.extra.filter(c=>['save-midway','interrupt-plan','interrupt-validated'].includes(c.case_id)))for(const candidate of ['A','B']){const dir=root+'/regression/'+c.case_id+'/'+candidate;if(fs.existsSync(dir+'/published.pptx'))add(dir+'/published.pptx',c.case_id+'-'+candidate);}
for(const c of read('poc/expected/FX05/alternatives/cases.json').cases.filter(c=>c.risk==='format'))for(const direction of ['before','after'])add('poc/fixtures/FX05/alternatives/'+c.id+'/'+direction+'.pptx',c.id+'-'+direction);
put(nativeRoot+'/requests.json',jobs);put(nativeRoot+'/extract-requests.json',extractJobs);
console.log(JSON.stringify({metrics:metrics.map(({cases,...rest})=>rest),native_jobs:jobs.length},null,2));
