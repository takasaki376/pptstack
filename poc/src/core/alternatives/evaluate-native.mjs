import fs from 'node:fs';import path from 'node:path';import {put,read,hash} from './setup.mjs';import {normalize} from '../snapshots/normalize.mjs';import {normalizeB} from './candidates.mjs';import {diff} from '../diff/compare.mjs';
const root='poc/runs/RUN-T01-023-20261209/T01-023/native-001',jobs=read(root+'/requests-final.json'),native=read(root+'/result.json'),rows=[];
for(const job of jobs){
 const dir=path.dirname(job.output),pkg=read(dir+'/saved-package.json'),saved=normalize(pkg,{source:'same',verifiedLineage:true});
 let before;
 if(job.case_id.startsWith('FMT-')){
  const [,id,direction]=job.case_id.match(/^(FMT-B\d+)-(before|after)$/);before=normalize(read('poc/fixtures/FX05/alternatives/'+id+'/'+direction+'-package.json'),{source:'same',verifiedLineage:true});
 }else before=read(path.dirname(job.input)+'/attempt-'+(job.case_id.startsWith('save-midway')||job.case_id.startsWith('interrupt-')?'002':'001')+'/after.json');
 const d=diff(before,saved),r={case_id:job.case_id,native_success:native.results.find(r=>r.case_id===job.case_id)?.success??false,declared_supported_attribute_changes:d.changes.map(r=>({id:r.id,attribute:r.attribute,before:r.before,after:r.after})),identity_safe:d.safe_to_classify,saved_sha256:hash(job.output),images:job.render_slides.map(i=>({path:dir+'/slide-'+i+'.png',sha256:hash(dir+'/slide-'+i+'.png')})),human_check:'pending'};
 put(dir+'/saved-normalized.json',saved);put(dir+'/saved-diff.json',d);rows.push(r);
}
put(root+'/semantic-audit.json',{native_success:native.results.filter(r=>r.success).length,total:jobs.length,cleanup:native.cleanup,rows});
console.log(JSON.stringify(rows.filter(r=>r.declared_supported_attribute_changes.length).map(r=>({case:r.case_id,changes:r.declared_supported_attribute_changes.map(r=>r.attribute)})),null,2));
