import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {parse,serialize,descendants,children} from '../snapshots/xml.mjs';
const run='poc/runs/RUN-PoC11-20261208/PoC11',base='poc/fixtures/FX05/base/B.pptx';const B=JSON.parse(fs.readFileSync('poc/fixtures/FX05/base/B.design.json'));const pkg=JSON.parse(fs.readFileSync(run+'/B-package.json'));const id=name=>Object.values(B.entities).find(e=>e.origin.name===name).id;
const write=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n')};
const boundaries=[],jobs=[];
function add(case_id,P,patch,expected){const dir='poc/fixtures/FX05/three-way/'+case_id;fs.mkdirSync(dir,{recursive:true});const D=structuredClone(B);D.source='design:'+case_id;for(const e of Object.values(D.entities))e.origin.source=D.source;patch(D);write(dir+'/D.json',D);const c={case_id,P,D:dir+'/D.json',expected};boundaries.push(c);return c;}
const manual='poc/fixtures/FX05/three-way/manual-text.pptx';fs.copyFileSync('poc/fixtures/FX04/01-text.pptx',manual,fs.constants.COPYFILE_EXCL);
add('conflict-text',manual,d=>d.entities[id('S01-E03')].attrs.text='設計書だけの更新',{conflict:true,kind:'same_attribute',count:1});
add('conflict-delete',run+'/change-24-delete-shape/P.pptx',d=>d.entities[id('S01-E10')].attrs.text='削除と競合する設計更新',{conflict:true,kind:'delete_vs_change',count:1});
add('separate-attributes',run+'/change-12-move-x/P.pptx',d=>d.entities[id('S01-E04')].attrs.text='配置を維持して内容だけ変更',{conflict:false,candidates:2});
add('same-result',run+'/change-01-text-ja/P.pptx',d=>d.entities[id('S01-E03')].attrs.text='利用者編集による比較条件の更新',{conflict:false,candidates:1});
const doc=parse(pkg.parts['ppt/presentation.xml']);const lst=descendants(doc,'sldIdLst')[0];lst.c=lst.c.filter(c=>typeof c==='string'||c.a.id!=='263');const alt='poc/fixtures/FX05/three-way/alternative-deleted.pptx';jobs.push({action:'write',input:path.resolve(base),output:path.resolve(alt),parts:{'ppt/presentation.xml':serialize(doc)}});
add('alternative-delete',alt,()=>{},{conflict:false,deleted_slide:'slide:263',deleted_entities:11});
add('alternative-delete-conflict',alt,d=>d.entities[id('S08-E03')].attrs.text='代替案の設計だけを変更',{conflict:true,kind:'delete_vs_change',count:1});
for(const [name,missing]of [['ambiguous-uuid',false],['missing-uuid',true]]){
 const doc=parse(pkg.parts['ppt/slides/slide1.xml']);const a=descendants(doc,'cNvPr').find(n=>n.a.name==='S01-E04'),b=descendants(doc,'cNvPr').find(n=>n.a.name==='S01-E05');if(missing)delete a.a.descr;else b.a.descr=a.a.descr;
 const P='poc/fixtures/FX05/three-way/'+name+'.pptx';jobs.push({action:'write',input:path.resolve(base),output:path.resolve(P),parts:{'ppt/slides/slide1.xml':serialize(doc)}});add(name,P,()=>{},{blocked:true,conflict:false});
}
write('poc/expected/FX05/diff/boundaries.json',{version:'0.1',counting:'8 independent boundary probes, separate from 40 main input cases; shared P values are explicitly referenced, not counted as new changed inputs',manual_input:{path:manual,source:'poc/fixtures/FX04/01-text.pptx',sha256:crypto.createHash('sha256').update(fs.readFileSync(manual)).digest('hex'),confirmation:'poc/expected/FX04/confirmation.md'},cases:boundaries});
write(run+'/boundary-mutation-requests-001.json',jobs);
const manualCases=[];for(const [file,attrs]of [['01-text',['text']],['02-format',['fill']],['03-move',['x']],['04-resize',['w']],['05-rotate',['rotation']],['06-z_order',['z_order']],['08-delete',['$entity']],['12-reorder_slides',['slide_order']],['16-rename',['name']]]){
 const source='poc/fixtures/FX04/'+file+'.pptx',P='poc/fixtures/FX05/three-way/manual-'+file+'.pptx';fs.copyFileSync(source,P,fs.constants.COPYFILE_EXCL);manualCases.push({case_id:'manual-'+file,P,source,expected_attributes:attrs,source_sha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),truth:'poc/expected/FX04/manual-actions.md; prior user-confirmed edits, not regenerated from current diff'});
}
write('poc/expected/FX05/diff/manual-reuse.json',{version:'0.1',population:'9 supplemental actual UI-edit inputs; do not add to 30/10 main denominator',cases:manualCases});
console.log('Prepared',boundaries.length,'boundaries and',manualCases.length,'previously user-confirmed direct edits');
