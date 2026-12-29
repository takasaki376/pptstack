import fs from 'node:fs';import path from 'node:path';import {inspect,hash} from './inspect-pptx.mjs';import {read} from './contracts.mjs';import {metrics,validateDetectorInput} from './detect.mjs';
const must=(v,reason)=>{if(!v)throw Error(reason);};
export function validateEvaluation(bundle,expected,allow){
 must(expected.cases.length===100&&new Set(expected.cases.map(e=>e.caseId)).size===100,'ground_truth_missing');must(allow.entries.length===35,'allow_set_mismatch');
 must(bundle.runId==='RUN-PoC16-20261224-001','wrong_run');must(bundle.inputHash===hash('poc/fixtures/FX09/overlap-cases.json'),'stale_input');must(bundle.codeHash===hash(bundle.codeManifest),'stale_code');
 for(const e of allow.entries){must(e.reason&&e.objects?.length===2&&e.noTextOcclusion===true&&e.appliesTo==='overlap_detection','unconditional_allow');const t=expected.cases.find(t=>t.slideId===e.slideId);must(t,'allow_slide_mismatch');must(JSON.stringify([...t.pair].sort())===JSON.stringify([...e.pair].sort()),'allow_pair_mismatch');for(const o of e.objects){if(o.kind==='connector')continue;const expectedObject=t.objects.find(s=>s.id===o.id);must(expectedObject&&JSON.stringify(o.rect)===JSON.stringify(expectedObject.rect)&&o.opacity===expectedObject.opacity&&o.rotation===expectedObject.rotation,'allow_conditions_changed');}}
 const paths=bundle.artifacts;for(const [k,a] of Object.entries(paths)){must(fs.existsSync(a.path),k+'_missing');must(hash(a.path)===a.sha256,'path_hash_mismatch');}
 const native=read(paths.native.path);must(native.success&&native.reopened&&native.remainingOwnedPids.length===0,'reopen_failed');
 let deck;try{deck=inspect(paths.source.path);}catch{throw Error('parse_failed');}
 must(deck.slideCount===100&&deck.slideSize[0]===960&&deck.slideSize[1]===540,'saved_deck_mismatch');
 const observations=read(paths.observations.path);must(observations.sha256===hash(paths.source.path),'observation_source_mismatch');
 const input=read(paths.detectorInput.path);validateDetectorInput(input);must(input.rows.length===100,'input_case_missing');
 const predictions=read(paths.predictions.path);const ids=predictions.map(p=>p.pairToken);must(new Set(ids).size===ids.length,'duplicate_id');must(predictions.length===100,'case_missing');must(ids.every(id=>expected.cases.some(e=>e.pairToken===id)),'unknown_id');
 for(const p of predictions){const e=expected.cases.find(t=>t.pairToken===p.pairToken),s=deck.slides.find(s=>s.id===e.slideId);must(p.slideId===e.slideId&&p.physicalId===s?.physicalId&&JSON.stringify([...p.pair].sort())===JSON.stringify([...e.pair].sort()),'pair_mismatch');}
 const catalog=read(paths.imageCatalog.path);must(catalog.length===100,'image_set_mismatch');for(const img of catalog){must(fs.existsSync(img.path),'image_missing');const bytes=fs.readFileSync(img.path);must(hash(img.path)===img.sha256,'image_bytes_mismatch');must(bytes.toString('hex',0,8)==='89504e470d0a1a0a'&&bytes.readUInt32BE(16)===1920&&bytes.readUInt32BE(20)===1080,'image_dimensions');}
 const summary=metrics(predictions,expected.cases);return {ok:true,functionPass:summary.pass,metrics:summary,savedSlides:100,images:100};
}
export function makeBundle(d,input){const item=p=>({path:p,sha256:hash(p)});return {schema_version:'0.2',runId:'RUN-PoC16-20261224-001',attemptId:'attempt-002',inputHash:hash('poc/fixtures/FX09/overlap-cases.json'),codeHash:hash(d+'/code-manifest.json'),codeManifest:d+'/code-manifest.json',artifacts:{source:item(d+'/native/source.pptx'),native:item(d+'/native/native-result.json'),observations:item(d+'/observations.json'),detectorInput:item(d+'/detector-input.json'),predictions:item(d+'/predictions-main.json'),imageCatalog:item(d+'/image-catalog.json')}};}
export function evaluationNegatives(d,base,expected,allow){const tests=[],write=(p,v)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n',{flag:'wx'});};const psource=read(base.artifacts.predictions.path);
 const trial=(id,reason,modify)=>{const b=structuredClone(base),e=structuredClone(expected),a=structuredClone(allow),folder=d+'/evaluation-negatives/'+id;fs.mkdirSync(folder,{recursive:true});modify(b,e,a,folder);write(folder+'/bundle.json',b);write(folder+'/expected.json',e);write(folder+'/allow.json',a);let actual=null,verdict=null;try{verdict=validateEvaluation(read(folder+'/bundle.json'),read(folder+'/expected.json'),read(folder+'/allow.json'));}catch(err){actual=err.message;}const pass=reason==='function_fail'?verdict?.functionPass===false&&verdict.metrics.majorFN>0:actual===reason;tests.push({id,expected:reason,actual:actual??(verdict?.functionPass===false?'function_fail':'accepted'),pass});};
 const mutateArtifact=(b,key,j,f)=>{write(f+'/'+key+'.json',j);b.artifacts[key]={path:f+'/'+key+'.json',sha256:hash(f+'/'+key+'.json')};};
 trial('missing-case','case_missing',(b,e,a,f)=>mutateArtifact(b,'predictions',psource.slice(1),f));
 trial('duplicate-case','duplicate_id',(b,e,a,f)=>{const p=structuredClone(psource);p[1]=p[0];mutateArtifact(b,'predictions',p,f);});
 trial('unknown-id','unknown_id',(b,e,a,f)=>{const p=structuredClone(psource);p[0].pairToken='UNKNOWN';mutateArtifact(b,'predictions',p,f);});
 trial('wrong-pair','pair_mismatch',(b,e,a,f)=>{const p=structuredClone(psource);p[0].pair[0]=p[1].pair[0];mutateArtifact(b,'predictions',p,f);});
 trial('wrong-run','wrong_run',b=>b.runId='OLD-RUN');
 trial('stale-pass','stale_input',b=>{b.inputHash='0'.repeat(64);b.pass=true;});
 trial('hash-mismatch','path_hash_mismatch',b=>b.artifacts.source.sha256='0'.repeat(64));
 trial('reopen-failed','reopen_failed',(b,e,a,f)=>{const n=read(b.artifacts.native.path);n.reopened=false;mutateArtifact(b,'native',n,f);});
 trial('parse-error','parse_failed',(b,e,a,f)=>{const p=f+'/invalid.pptx';fs.writeFileSync(p,'not a ZIP file',{flag:'wx'});b.artifacts.source={path:p,sha256:hash(p)};});
 trial('ground-truth-missing','ground_truth_missing',(b,e)=>e.cases.pop());
 trial('image-missing','image_missing',(b,e,a,f)=>{const j=read(b.artifacts.imageCatalog.path);j[0].path=f+'/missing.png';mutateArtifact(b,'imageCatalog',j,f);});
 trial('unconditional-allow','unconditional_allow',(b,e,a)=>a.entries[0].objects=[]);
 trial('allow-wrong-slide','allow_slide_mismatch',(b,e,a)=>a.entries[0].slideId='OTHER');
 trial('allow-wrong-one-id','allow_pair_mismatch',(b,e,a)=>a.entries[0].pair[0]='OTHER');
 trial('allow-too-wide','allow_conditions_changed',(b,e,a)=>a.entries[0].objects[0].rect[2]+=100);
 trial('allow-missing','allow_set_mismatch',(b,e,a)=>a.entries.pop());
 trial('major-fn','function_fail',(b,e,a,f)=>{const p=structuredClone(psource),t=e.cases.find(t=>t.major);p.find(p=>p.pairToken===t.pairToken).defect=false;mutateArtifact(b,'predictions',p,f);});
 trial('truth-leak','truth_leak',(b,e,a,f)=>{const j=read(b.artifacts.detectorInput.path);j.rows[0].defect=true;mutateArtifact(b,'detectorInput',j,f);});
 write(d+'/evaluation-negatives.json',{normalControl:validateEvaluation(base,expected,allow),tests});if(tests.some(t=>!t.pass))throw Error('evaluation negative failure '+tests.filter(t=>!t.pass).map(t=>t.id+':'+t.actual).join(','));return tests;
}
