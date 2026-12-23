import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {ROOT,json,sha,readJson} from '../../core/model.mjs';
import {inspectDeck} from '../../core/offslide-badges/pptx.mjs';
import {verifyDeletion,syncDesignReport,badgeIdsOf} from '../../core/offslide-badges/deletion.mjs';
import {trialCompositePass,preservationAggregate} from '../../core/offslide-badges/verdict.mjs';
import {zipEntries} from '../../core/offslide-badges/zip.mjs';
import {relsMap,tagPart} from '../../core/offslide-badges/pptx.mjs';
import {parseXmlStrict,textOf} from '../../core/offslide-badges/xml.mjs';
// usage: node trial-deletion.mjs <run-id>
// 6 auto trials: 3 sizes x delete alt1/alt2. Each on an independent copy.
// delete-slide.ps1 does Save->Close->reopen-in-same-app verification (slide count,
// badge ID set, ShowType/AdvanceMode). Node side adds zip-level preservation:
// theme parts byte-equal, surviving slide notes text equal, non-badge object diff.
const runId=process.argv[2];
const outName=process.argv[3]||'deletion';
if(!runId)throw new Error('usage: node trial-deletion.mjs <run-id> [out-name]');
const manifest=readJson(path.join(ROOT,'poc/expected/PoC13/case-manifest.json'));
const reviewDir=path.join(ROOT,'poc/work/PoC13',runId,'review');
const outRoot=path.join(ROOT,'poc/runs',runId,'PoC13',outName);
fs.mkdirSync(outRoot,{recursive:true});
const ps1=path.join(ROOT,'poc/src/adapters/offslide-badges/delete-slide.ps1');
function themeParts(p){const z=zipEntries(p);return z.names.filter(n=>/^ppt\/theme\/.*\.xml$/.test(n)).sort().map(n=>({name:n,sha256:cryptoHash(z.get(n))}))}
import crypto from 'node:crypto';
function cryptoHash(b){return crypto.createHash('sha256').update(b).digest('hex')}
function notesText(p,slideN){
 const z=zipEntries(p);
 const rels=relsMap(z,`ppt/slides/slide${slideN}.xml`);
 const rel=Object.values(rels).find(r=>r.type.endsWith('/notesSlide'));
 if(!rel)return null;
 const raw=z.get(rel.target);if(!raw)return null;
 return textOf(parseXmlStrict(raw.toString('utf8'))).replace(/\s+/g,' ').trim();
}
function slideOf(deck,tag){return deck.slides.find(s=>(s.slide_tags.POC_SLIDE||null)===tag)||null}
function nonBadgeObjects(slide){
 const badges=slide.objects.filter(o=>!o.parent&&o.tags&&o.tags.POC_ID&&o.tags.POC_ID.startsWith('P13-BDG-'));
 const badgeNames=new Set(badges.map(b=>b.name||('#'+b.physical_id)));
 return slide.objects.filter(o=>{
  if(o.tags&&o.tags.POC_ID&&o.tags.POC_ID.startsWith('P13-BDG-'))return false;
  const parts=(o.parent||'').split('>').filter(Boolean);
  return !parts.some(p=>badgeNames.has(p));
 }).map(o=>({name:o.name,kind:o.kind,text:o.text,placeholder:o.placeholder,bounds:o.bounds}));
}
function slideContentDiff(beforeSlide,afterSlide){
 const a=nonBadgeObjects(beforeSlide),b=nonBadgeObjects(afterSlide);const diffs=[];
 if(a.length!==b.length)diffs.push({code:'OBJECT_COUNT',before:a.length,after:b.length});
 for(let i=0;i<Math.min(a.length,b.length);i++){
  for(const k of ['name','text'])if(JSON.stringify(a[i][k])!==JSON.stringify(b[i][k]))diffs.push({code:'CONTENT_'+k.toUpperCase(),object:a[i].name,before:a[i][k],after:b[i][k]});
  if(JSON.stringify(a[i].bounds)!==JSON.stringify(b[i].bounds))diffs.push({code:'BOUNDS',object:a[i].name});
 }
 return {pass:diffs.length===0,diffs};
}
const results=[];
const trials=[];
for(const s of ['A','B','C'])for(const delAlt of [1,2]){
 const cases=manifest.cases.filter(c=>c.size===s);
 const delCase=cases.find(c=>c.alternative_no===delAlt);
 const survCase=cases.find(c=>c.alternative_no!==delAlt);
 trials.push({size:s,delAlt,survAlt:survCase.alternative_no,delCase,survCase});
}
for(const t of trials){
 const {size,delAlt,delCase,survCase}=t;
 const dir=path.join(outRoot,`${size}-del${delAlt}`);
 fs.mkdirSync(dir,{recursive:true});
 const src=path.join(reviewDir,`review-${size}-editable.pptx`);
 const before=path.join(dir,'before.pptx');
 const after=path.join(dir,'after.pptx');
 fs.copyFileSync(src,before);fs.copyFileSync(src,after);
 const beforeDeck=inspectDeck(before);
 const slideName=delCase.slide_logical_id;
 const resultJson=path.join(dir,'reopen-verify.json');
 const specPath=path.join(dir,'delete-spec.json');
 json(specPath,{dst:after,slide_name:slideName,expect_slides_before:2,expect_slides_after:1,
  deleted_badge_id:delCase.badge_logical_id,survive_badge_id:survCase.badge_logical_id,
  result_json:resultJson,expect_show_type:1,expect_advance_mode:1});
 // wait for any leftover owned POWERPNT to exit before next COM trial (never kill)
 try{
  for(let i=0;i<60;i++){
   const c=execFileSync('powershell',['-NoProfile','-Command','@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count'],{encoding:'utf8'}).trim();
   if(c==='0')break;
   if(i===59)throw new Error('POWERPNT still running after 60s; refusing to attach');
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,1000);
  }
 }catch(e){/* fall through to trial which will also refuse */}
 let psOut=null,psErr=null,exitCode=0;
 try{psOut=execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',ps1,'-SpecJson',specPath],{encoding:'utf8'})}
 catch(e){psErr=(e.stdout||'')+(e.stderr||'')+String(e.message);exitCode=e.status??1}
 const reopen=fs.existsSync(resultJson)?readJson(resultJson):null;
 const afterDeck=fs.existsSync(after)?inspectDeck(after):null;
 const surviveAltText=survCase.badge_text[0];
 const del={delete_badge_id:delCase.badge_logical_id,survive_badge_id:survCase.badge_logical_id,
  survive_alt:surviveAltText,group_id:delCase.group_id};
 const dv=afterDeck?verifyDeletion(beforeDeck,afterDeck,del):{pass:false,problems:[{code:'NO_AFTER_DECK'}]};
 // preservation checks (zip-level + slide content)
 const preservation={};
 try{
  const tb=themeParts(before),ta=themeParts(after);
  preservation.theme={before:tb.length,after:ta.length,identical:JSON.stringify(tb)===JSON.stringify(ta)};
 }catch(e){preservation.theme={error:String(e.message)}}
 try{
  const beforeSlide=slideOf(beforeDeck,survCase.slide_logical_id);
  const nb=beforeSlide?notesText(before,beforeSlide.slideN):null;
  const afterSlide=afterDeck?slideOf(afterDeck,survCase.slide_logical_id):null;
  const na2=afterSlide?notesText(after,afterSlide.slideN):null;
  const notesIdentical=(nb===null&&na2===null)?'no_notes_parts':(nb===na2);
  preservation.notes={survivor_slide_tag:survCase.slide_logical_id,before_text:nb,after_text:na2,identical:notesIdentical};
 }catch(e){preservation.notes={error:String(e.message)}}
 try{
  const bs=slideOf(beforeDeck,survCase.slide_logical_id);
  const as=afterDeck?slideOf(afterDeck,survCase.slide_logical_id):null;
  preservation.slide_content=bs&&as?slideContentDiff(bs,as):{pass:false,diffs:[{code:'MISSING_SLIDE'}]};
 }catch(e){preservation.slide_content={pass:false,diffs:[{code:'ERROR',msg:String(e.message)}]}}
 const pag=preservationAggregate(preservation);
 preservation.aggregate=pag;
 preservation.pass=pag.pass;
 // design + report reflecting post-deletion state (simulated plugin update)
 const afterSha=fs.existsSync(after)?sha(after):null;
 const design={
  schema_version:'0.1',task_id:'T01-015',poc_id:'PoC13',run_id:runId,
  deck_file:path.basename(after),deck:path.basename(after),source_sha256:afterSha,
  group_id:delCase.group_id,slide_size:manifest.sizes[size].slide_pt,
  alternatives:[
   {badge_id:delCase.badge_logical_id,slide_tag:delCase.slide_logical_id,alt_no:delAlt,status:'deleted',
    history:[{event:'slide_deleted',at:new Date().toISOString(),run_id:runId,trial:`${size}-del${delAlt}`,by:'auto_trial'}]},
   {badge_id:survCase.badge_logical_id,slide_tag:survCase.slide_logical_id,alt_no:t.survAlt,status:'active',
    history:[{event:'created',at:manifest.created_at,run_id:runId}]}
  ],
  group_state:'one_alternative_remaining',
  group_meaning:'deletion_only_not_user_selection'
 };
 const designJsonPath=path.join(dir,'design.json');
 json(designJsonPath,design);
 fs.writeFileSync(path.join(dir,'design.md'),
  [`# design ${size} (trial del${delAlt})`,'',
   `- deck: ${design.deck} sha256=${afterSha}`,
   `- group: ${design.group_id} state=${design.group_state} (${design.group_meaning})`,
   `- active: ${survCase.badge_logical_id} (slide ${survCase.slide_logical_id}, ${surviveAltText})`,
   `- deleted: ${delCase.badge_logical_id} (slide ${delCase.slide_logical_id}) — 履歴にdeletedとして記録`,''].join('\n'));
 const report={active_alternatives:[{badge_id:survCase.badge_logical_id,slide_tag:survCase.slide_logical_id,alt_no:t.survAlt}],deleted_alternatives:[{badge_id:delCase.badge_logical_id,status:'deleted'}],source_sha256:afterSha};
 json(path.join(dir,'completion.json'),report);
 fs.writeFileSync(path.join(dir,'completion.md'),
  `# completion report ${size}\n\n- active alternatives: ${survCase.badge_logical_id}\n- deleted: ${delCase.badge_logical_id}\n- source deck sha256: ${afterSha}\n`);
 const sd=afterDeck?syncDesignReport(design,report,afterDeck,{delete_badge_id:delCase.badge_logical_id,survive_badge_id:survCase.badge_logical_id,deck_sha256:afterSha}):{pass:false,problems:[{code:'NO_AFTER_DECK'}]};
 const psPass=!psErr&&reopen&&reopen.ok===true;
 const composite=trialCompositePass({verify_deletion:dv,sync_design_report:sd,reopen_ok:{pass:psPass},preservation:{pass:preservation.pass}});
 const rec={trial:`${size}-del${delAlt}`,case_id:delCase.case_id,size,delete_alt:delAlt,survive_alt:t.survAlt,
  delete_badge_id:delCase.badge_logical_id,survive_badge_id:survCase.badge_logical_id,
  slide_deleted:slideName,ps_ok:psPass,ps_error:psErr,exit_code:exitCode,
  reopen_verify:reopen,
  before_sha256:sha(before),after_sha256:afterSha,
  verify_deletion:dv,sync_design_report:sd,preservation,composite_pass:composite,
  pass:composite.pass};
 json(path.join(dir,'result.json'),rec);
 results.push(rec);
 console.log(JSON.stringify({trial:rec.trial,pass:rec.pass,dv:dv.pass,sd:sd.pass,ps:psPass,preserve:preservation.pass}));
}
const sum={trials:results.length,pass:results.filter(r=>r.pass).length,results:results.map(r=>({trial:r.trial,pass:r.pass}))};
json(path.join(outRoot,'summary.json'),sum);
console.log(JSON.stringify(sum));
