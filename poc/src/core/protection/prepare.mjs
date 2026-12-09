import fs from 'node:fs';import path from 'node:path';import {hash} from '../patch/transaction.mjs';
const fixture='poc/fixtures/FX05/protection',expected='poc/expected/FX05/protection',run='poc/runs/RUN-PoC12-20261208/PoC12',old='poc/runs/RUN-PoC11-20261208/PoC11';
const read=p=>JSON.parse(fs.readFileSync(p));const write=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n')};
const Bfile='poc/fixtures/FX05/base/B.design.json',B=read(Bfile),id=name=>Object.values(B.entities).find(e=>e.origin.name===name).id;
const manual={text:{file:'poc/fixtures/FX05/three-way/manual-text.pptx',packet:old+'/conflict-text/package-001.json',snapshot:old+'/conflict-text/evidence-final-004/P.json'},layout:{file:'poc/fixtures/FX05/three-way/manual-03-move.pptx',packet:old+'/manual-03-move/package-001.json',snapshot:old+'/manual-03-move/evidence-final-004/P.json'}};
const cases=[];
function prepare(case_id,scope,kind,options={}){
 const f=path.join(fixture,case_id);fs.mkdirSync(f,{recursive:true});const dir=path.join(run,case_id);fs.mkdirSync(dir,{recursive:true});
 const source=scope==='layout'?manual.layout:manual.text;
 const Pfile=path.join(f,'P.pptx');fs.copyFileSync(options.Pfile??source.file,Pfile,fs.constants.COPYFILE_EXCL);
 const P=read(options.snapshot??source.snapshot);P.source=Pfile;P.source_sha256=hash(Pfile);for(const e of Object.values(P.entities))e.origin.source=Pfile;
 const Psnapshot=path.join(f,'P.json'),Ppackage=path.join(f,'P-package.json');write(Psnapshot,P);fs.copyFileSync(options.packet??source.packet,Ppackage,fs.constants.COPYFILE_EXCL);
 const D=structuredClone(B);D.source=path.join(f,'D.json');D.approval_state={stage:'design_complete',approved_key_message:'保護した手動編集を維持する',revision:'PoC12-local-1'};for(const e of Object.values(D.entities))e.origin.source=D.source;
 const target=scope==='layout'?id('S01-E04'):scope==='slide'?'slide:256':id('S01-E03');
 const protectedAttr=scope==='layout'?'x':'text';const protectedTarget=scope==='slide'?id('S01-E03'):target;
 const allowedId=scope==='content'?target:scope==='layout'?target:scope==='all'?id('S01-E04'):id('S02-E03');
 const allowedAttr=scope==='content'?'x':'text',allowedValue=allowedAttr==='x'?'2200000':`PoC12 ${case_id} 許可更新`;
 const expectedAllowed=[];
 if(kind==='normal'){D.entities[allowedId].attrs[allowedAttr]=allowedValue;expectedAllowed.push({id:allowedId,attribute:allowedAttr,value:allowedValue});}
 else if(kind==='conflict'){D.entities[protectedTarget].attrs[protectedAttr]=protectedAttr==='x'?'3000000':'設計側の競合変更';}
 else if(kind==='delete'){if(scope==='slide'){for(const [eid,e]of Object.entries(D.entities))if(eid===target||e.attrs.slide===target)delete D.entities[eid];D.entities.deck.attrs.slide_order=D.entities.deck.attrs.slide_order.filter(s=>s!==target);}else delete D.entities[target];}
 const Dfile=path.join(f,'D.json');write(Dfile,D);const protection=[{scope,target}];write(path.join(f,'protection.json'),protection);
 const request={case_id,dir:path.join(dir,'attempt-001'),Pfile,Dfile,Bfile,Psnapshot,Ppackage,protection,expectedPHash:hash(Pfile),expectedDHash:hash(Dfile),output:path.join(dir,'published.pptx'),receipt:path.join(dir,'receipt.json'),runtime:{saved:true,origin:'closed verified synthetic input'},fault:options.fault??null};
 const c={case_id,scope,kind,source:{P:options.Pfile??source.file,prior_confirmation:'poc/expected/FX04/confirmation.md'},request,expected:{exit_code:kind==='normal'?0:4,published:kind==='normal',allowed:expectedAllowed,protected_scope:scope,protected_target:target,completed_design_sha256:hash(Dfile),source_sha256:hash(Pfile)}};cases.push(c);return c;
}
for(const scope of ['content','layout','all','slide'])for(const kind of ['normal','conflict','delete'])prepare(scope+'-'+kind,scope,kind);
const extras=[];
for(const [name,fault]of [['save-midway','save_midway'],['interrupt-plan','interrupt_after_plan'],['interrupt-validated','interrupt_after_validation'],['external-before',null],['external-publish',null],['output-collision',null],['snapshot-mismatch',null]]){const c=prepare(name,'content','normal',{fault});extras.push(c);}
for(const [name,oldCase,file]of [['ambiguous-id','ambiguous-uuid','ambiguous-uuid.pptx'],['missing-id','missing-uuid','missing-uuid.pptx']]){const c=prepare(name,'content','normal',{Pfile:'poc/fixtures/FX05/three-way/'+file,snapshot:old+'/'+oldCase+'/evidence-final-004/P.json',packet:old+'/'+oldCase+'/package-001.json'});extras.push(c);}
// An actual in-memory edit will be made by the owned COM probe, not by this metadata.
const unsaved=prepare('unsaved-edit','content','normal');extras.push(unsaved);
write(expected+'/cases.json',{version:'0.1',created_before_execution:true,main_count:12,boundary_count:extras.length,counting:'4 scopes x normal/conflict/delete=12. Additional fault probes are separate. Allowed denominator=4 normal patches; rejected transactions do not partially apply.',protection_mapping:{content:['text','text_format','paragraph_format','body_format','table','chart','media','notes'],layout:['x','y','w','h','rotation','z_order','parent','slide','geometry'],all:'all target entity attributes including deletion',slide:'slide entity and all its shapes including deletion'},main:cases.slice(0,12),extra:extras});
write(fixture+'/manifest.json',{version:'0.1',task:'T01-007',baseline:{file:Bfile,sha256:hash(Bfile)},inputs:cases.map(c=>({case_id:c.case_id,P:c.request.Pfile,P_sha256:c.expected.source_sha256,D:c.request.Dfile,D_sha256:c.expected.completed_design_sha256,protection:c.request.protection})),unmodified_prior_three_way:'poc/fixtures/FX05/three-way/manifest.json',local_only:true});
console.log('Prepared 12 main and',extras.length,'extra cases, independently specified before patch execution');
