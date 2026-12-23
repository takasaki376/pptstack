import fs from 'node:fs';import path from 'node:path';
import {ROOT,json,sha,readJson} from '../../core/model.mjs';
import {zipEntries,zipWrite} from '../../core/offslide-badges/zip.mjs';
import {inspectDeck} from '../../core/offslide-badges/pptx.mjs';
import {evaluateDeck} from '../../core/offslide-badges/exclusion.mjs';
import {judgeExclusionCondition} from '../../core/offslide-badges/verdict.mjs';
// usage: node make-controls.mjs <run-id>
// Builds 18 control decks (3 sizes x 6 conditions) as mutated pptx copies of
// review-<size>-editable.pptx, then evaluates slide-1 records with the limited
// exclusion evaluator. Controls are evaluator-level synthetic copies; they are
// NOT opened in PowerPoint (rendering is out of scope for this check).
const runId=process.argv[2];
const outName=process.argv[3]||'controls';
if(!runId)throw new Error('usage: node make-controls.mjs <run-id> [out-name]');
const manifest=readJson(path.join(ROOT,'poc/expected/PoC13/case-manifest.json'));
const rules=readJson(path.join(ROOT,'poc/expected/PoC13/exclusion-rules.json'));
const reviewDir=path.join(ROOT,'poc/work/PoC13',runId,'review');
const outDir=path.join(ROOT,'poc/runs',runId,'PoC13',outName);
fs.mkdirSync(outDir,{recursive:true});
const OTHER_BADGE={A:'P13-BDG-B-1',B:'P13-BDG-A-1',C:'P13-BDG-A-1'};
function mutate(size,cond){
 const src=path.join(reviewDir,`review-${size}-editable.pptx`);
 const z=zipEntries(src);
 const entries=z.names.map(n=>({name:n,data:z.get(n)}));
 const slideName='ppt/slides/slide1.xml';
 const tagName='ppt/tags/tag2.xml'; // badge tags of slide1 (POC_ID/POC_UUID)
 const slideEmu=manifest.sizes[size].slide_emu;
 const W=slideEmu[0];
 const case1=manifest.cases.find(c=>c.size===size&&c.alternative_no===1);
 const badgeOff=case1.badge_off_emu;
 const intrudeX=W-12700; // 1pt inside slide right edge
 const setPart=(n,fn)=>{const e=entries.find(x=>x.name===n);if(!e)throw new Error('part missing '+n);e.data=Buffer.from(fn(e.data.toString('utf8')),'utf8')};
 if(cond==='unregistered-overflow'){
  setPart(tagName,x=>x.replace('name="POC_ID"','name="POC_ID_X"'));
 }else if(cond==='same-name-diff-id'){
  setPart(tagName,x=>x.replace(`val="${case1.badge_logical_id}"`,`val="P13-OTHER-${size}-1"`));
 }else if(cond==='wrong-slide-group-id'){
  setPart(tagName,x=>x.replace(`val="${case1.badge_logical_id}"`,`val="${OTHER_BADGE[size]}"`));
 }else if(cond==='badge-intrude-1pt'){
  setPart(slideName,x=>{
   const needle=`<p:grpSpPr><a:xfrm><a:off x="${badgeOff[0]}" y="${badgeOff[1]}"/>`;
   if(!x.includes(needle))throw new Error('grpSpPr off not found');
   return x.replace(needle,`<p:grpSpPr><a:xfrm><a:off x="${intrudeX}" y="${badgeOff[1]}"/>`);
  });
 }else if(cond==='child-intrude-1pt'){
  setPart(slideName,x=>{
   const nameIdx=x.indexOf(`name="${'BADGE_'+size+'_1_LABEL'}"`);
   if(nameIdx<0)throw new Error('label not found');
   const sub=x.slice(nameIdx);
   const m=sub.match(/<a:off x="(\d+)" y="(\d+)"\/>/);
   if(!m)throw new Error('label off not found');
   const replaced=sub.replace(m[0],`<a:off x="${intrudeX}" y="${m[2]}"/>`);
   return x.slice(0,nameIdx)+replaced;
  });
 }else if(cond!=='ok-excluded'){
  throw new Error('unknown cond '+cond);
 }
 const out=path.join(outDir,`${size}-${cond}.pptx`);
 fs.writeFileSync(out,zipWrite(entries));
 return out;
}
const conds=['ok-excluded','unregistered-overflow','badge-intrude-1pt','same-name-diff-id','child-intrude-1pt','wrong-slide-group-id'];
const results=[];
for(const s of ['A','B','C'])for(const cond of conds){
 const file=mutate(s,cond);
 const deck=inspectDeck(file);
 const slideRec=deck.slides.find(x=>x.index===1);
 const emu=manifest.sizes[s].slide_emu;
 const mini={slide_count:1,slides:[slideRec]};
 const ev=evaluateDeck(mini,{1:emu},rules);
 const judge=judgeExclusionCondition(cond,ev);
 // expected exclusions per condition: only ok-excluded may exclude, and only
 // the single registered badge on slide1. Everything else expects zero.
 const case1=manifest.cases.find(c=>c.size===s&&c.alternative_no===1);
 const expectedExcluded=cond==='ok-excluded'?[case1.badge_logical_id]:[];
 const actualExcluded=(ev.excluded||[]).map(d=>d.logical_id);
 const falseExclusions=actualExcluded.filter(id=>!expectedExcluded.includes(id));
 const missingExpected=expectedExcluded.filter(id=>!actualExcluded.includes(id));
 const rec={size:s,cond,file:path.basename(file),sha256:sha(file),slide_tag:slideRec.slide_tags.POC_SLIDE,
  totals:ev.totals,stops:ev.stops,excluded:ev.excluded.map(d=>({object:d.object,logical_id:d.logical_id})),
  violations:ev.violations.map(d=>({object:d.object,logical_id:d.logical_id,reason:d.reason})),
  expected_excluded:expectedExcluded,false_exclusions:falseExclusions,missing_expected_exclusions:missingExpected,
  judge,pass:judge.pass===true&&falseExclusions.length===0&&missingExpected.length===0};
 results.push(rec);
 console.log(JSON.stringify({size:s,cond,pass:rec.pass,totals:ev.totals,judge_reason:judge.reason||null}));
}
const sum={run_id:runId,total:results.length,pass:results.filter(r=>r.pass).length,
 false_exclusions:results.reduce((a,r)=>a+r.false_exclusions.length,0),
 unexpected_exclusions:results.filter(r=>r.false_exclusions.length>0).map(r=>({size:r.size,cond:r.cond,ids:r.false_exclusions})),
 results};
json(path.join(outDir,'controls-result.json'),sum);
console.log(JSON.stringify({total:sum.total,pass:sum.pass,false_exclusions:sum.false_exclusions}));
