import fs from 'node:fs';
import path from 'node:path';
import {ROOT,sha,json,readJson} from '../../core/model.mjs';
import {inspectDeck,relsMap} from '../../core/offslide-badges/pptx.mjs';
import {zipEntries} from '../../core/offslide-badges/zip.mjs';
import {parseXmlStrict,textOf} from '../../core/offslide-badges/xml.mjs';
import {verifyDeletion,syncDesignReport} from '../../core/offslide-badges/deletion.mjs';
import {finalRunVerdict} from '../../core/offslide-badges/verdict.mjs';

// Read-only verification of user-saved files; no Office connection or edits.
const run='RUN-PoC13-devin-003';
const runDir=path.join(ROOT,'poc/runs',run,'PoC13');
const work=path.join(ROOT,'poc/work/PoC13',run);
const out=path.join(runDir,'human-review-001');
if(fs.existsSync(out))throw new Error('Immutable output already exists');
fs.mkdirSync(out,{recursive:true});
const manifest=readJson(path.join(ROOT,'poc/expected/PoC13/case-manifest.json'));
const checks=[];
const ck=(id,pass,detail=null)=>checks.push({id,pass:pass===true,detail});
const copy=p=>{const dest=path.join(out,path.basename(p));fs.copyFileSync(p,dest);return dest;};
const reply='全6枚の表示確認と18画面証跡・3ファイルの案2削除・保存再開封・警告なしを確認／問題なし';
json(path.join(out,'user-confirmation.json'),{source:'user conversation',statement:reply,reviewer:'Codex',scope:'editing6/show6/print6/PNG6/PDF6pages; delete/save/reopen3; no warnings',external_projector:'not evidenced'});
// All 18 originals were visually inspected by Codex, including visible body,
// case-specific title/value, badge/ID outside slide in edit, no badge in output.
const shots=[];
fs.mkdirSync(path.join(out,'screenshots'));
for(const s of ['A','B','C'])for(const n of [1,2])for(const view of ['edit','show','print']){
 const name=`${s}-s${n}-${view}.png`;
 const src=path.join(work,'human-check/screenshots',name),dst=path.join(out,'screenshots',name);
 fs.copyFileSync(src,dst);const buf=fs.readFileSync(dst);
 const valid=buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 const row={case_id:`BD-${s}-${n}`,view,path:path.relative(ROOT,dst).replaceAll('\\','/'),sha256:sha(dst),width:buf.readUInt32BE(16),height:buf.readUInt32BE(20),visual_review:'Codex: valid expected case, content present; badge readable outside slide for edit, absent for show/print',pass:valid};
 shots.push(row);ck('screen:'+name,valid,row);
}
ck('screens-distinct',new Set(shots.map(x=>x.sha256)).size===18);
function notes(z,slide){const r=Object.values(relsMap(z,`ppt/slides/slide${slide.slideN}.xml`)).find(x=>x.type.endsWith('/notesSlide'));if(!r)return null;const raw=z.get(r.target);if(!raw)throw new Error('Missing notes part');return textOf(parseXmlStrict(raw.toString())).replace(/\s+/g,' ').trim();}
function parts(z,re){return z.names.filter(n=>re.test(n)).sort().map(n=>({part:n,hash:shaBuffer(z.get(n))}));}
import crypto from 'node:crypto';
const shaBuffer=b=>crypto.createHash('sha256').update(b).digest('hex');
const trials=[];
for(const s of ['A','B','C']){
 const src=path.join(work,'human-check',`review-${s}-editable.pptx`);
 const file=copy(src),beforePath=path.join(work,'review',`review-${s}-editable.pptx`);
 const before=inspectDeck(beforePath),after=inspectDeck(file);
 const keep=manifest.cases.find(c=>c.size===s&&c.alternative_no===1),del=manifest.cases.find(c=>c.size===s&&c.alternative_no===2);
 const expected={delete_badge_id:del.badge_logical_id,survive_badge_id:keep.badge_logical_id,survive_alt:'案1',deck_sha256:sha(file)};
 const deletion=verifyDeletion(before,after,expected);
 ck('deletion:'+s,deletion.pass,deletion);
 const bslide=before.slides.find(x=>x.slide_tags.POC_SLIDE===keep.slide_logical_id),aslide=after.slides[0];
 const bz=zipEntries(beforePath),az=zipEntries(file);
 const norm=o=>({name:o.name,kind:o.kind,text:o.text,tags:o.tags,placeholder:o.placeholder,parent:o.parent,bounds:o.bounds});
 const content=!!bslide&&!!aslide&&JSON.stringify(bslide.objects.map(norm))===JSON.stringify(aslide.objects.map(norm));
 const themes=JSON.stringify(parts(bz,/^ppt\/theme\/.*\.xml$/))===JSON.stringify(parts(az,/^ppt\/theme\/.*\.xml$/));
 const masters=JSON.stringify(parts(bz,/^ppt\/(slideMasters|slideLayouts)\/.*\.xml$/))===JSON.stringify(parts(az,/^ppt\/(slideMasters|slideLayouts)\/.*\.xml$/));
 const noteBefore=notes(bz,bslide),noteAfter=notes(az,aslide);
 const settings=az.get('ppt/presProps.xml')?.toString()||'';
 const show=/\<p:present\s*\//.test(settings)&&/useTimings="0"/.test(settings)&&!/<p:(kiosk|browse)\b/.test(settings)&&/<p:sldAll\s*\//.test(settings);
 ck('content:'+s,content);ck('theme:'+s,themes);ck('master-layout:'+s,masters);ck('notes:'+s,noteBefore===noteAfter,{before:noteBefore,after:noteAfter});ck('show-settings:'+s,show);
 const design={schema_version:'0.1',run_id:run,group_id:keep.group_id,source_sha256:sha(file),deck:path.basename(file),group_state:'one_alternative_remaining',group_meaning:'deletion_only_not_user_selection',alternatives:[{badge_id:keep.badge_logical_id,slide_tag:keep.slide_logical_id,alt_no:1,status:'active',history:[{event:'retained_after_user_deletion'}]},{badge_id:del.badge_logical_id,slide_tag:del.slide_logical_id,alt_no:2,status:'deleted',history:[{event:'user_deleted_saved_reopened',evidence:'user-confirmation.json'}]}]};
 const report={run_id:run,source_sha256:sha(file),active_alternatives:[{badge_id:keep.badge_logical_id,slide_tag:keep.slide_logical_id,alt_no:1}],deleted_alternatives:[{badge_id:del.badge_logical_id,status:'deleted'}]};
 json(path.join(out,`design-${s}.json`),design);json(path.join(out,`completion-${s}.json`),report);
 fs.writeFileSync(path.join(out,`design-${s}.md`),`# ${keep.group_id}\n\nSource SHA256: ${sha(file)}\n\nCurrent: ${keep.badge_logical_id} / ${keep.slide_logical_id}\n\nDeleted history: ${del.badge_logical_id} / ${del.slide_logical_id}\n\nState: one alternative remaining; user selection is not inferred.\n`);
 fs.writeFileSync(path.join(out,`completion-${s}.md`),`# ${s} completion\n\nSource SHA256: ${sha(file)}\n\nActive: ${keep.badge_logical_id}\n\nDeleted: ${del.badge_logical_id}\n`);
 const sync=syncDesignReport(design,report,after,expected);ck('sync:'+s,sync.pass,sync);
 trials.push({size:s,source:src,sha256:sha(file),deletion,sync,content,themes,masters,notes:noteBefore===noteAfter,show,pass:deletion.pass&&sync.pass&&content&&themes&&masters&&noteBefore===noteAfter&&show});
}
// Independently revalidate previous evidence/code hashes and current results.
for(const n of ['evidence-manifest-002.json','code-manifest-002.json']){
 const m=readJson(path.join(runDir,n));const bad=m.files.filter(f=>!fs.existsSync(path.join(ROOT,f.path))||sha(path.join(ROOT,f.path))!==f.sha256);
 ck(n,bad.length===0,{entries:m.files.length,mismatches:bad});
}
const ctl=readJson(path.join(runDir,'controls-003/controls-result.json'));
ck('controls18',ctl.total===18&&ctl.results.length===18&&ctl.results.every(x=>x.pass===true)&&ctl.false_exclusions===0);
const auto=readJson(path.join(runDir,'deletion-004/summary.json'));ck('auto6',auto.trials===6&&auto.results.length===6&&auto.results.every(x=>x.pass===true));
const neg=readJson(path.join(runDir,'negatives/negatives-result.json'));ck('negatives30',neg.total===30&&neg.results.length===30&&neg.results.every(x=>x.pass===true));
for(const type of ['png-002','pdf']){const r=readJson(path.join(runDir,type,'compare-result.json'));ck(type+'6',r.length===6&&r.every(x=>x.pass===true)&&new Set(r.map(x=>x.id)).size===6);}
const machine=readJson(path.join(runDir,'audit-002.json'));ck('machine39',machine.problems.length===0&&machine.checks_pass===39);
for(const s of ['A','B','C'])ck('fixture:'+s,sha(path.join(ROOT,manifest.sizes[s].source))===manifest.sizes[s].source_sha256);
const passed=checks.every(x=>x.pass);
const acs={AC01:{pass:passed},AC02:{pass:passed},AC03:{pass:passed},AC04:{pass:passed}};
const verdict=finalRunVerdict({acs,human:{edit_screen:6,show_screen:6,print_preview:6,png_visual:6,pdf_visual:6,manual_delete:trials.filter(x=>x.pass).length,screens_valid:shots.length===18&&shots.every(x=>x.pass)},preflight:readJson(path.join(work,'preflight-002.json'))});
const result={reviewer:'Codex (no Devin execution)',run_id:run,reviewed_at:new Date().toISOString(),user_statement:reply,shots,trials,checks,verdict,procedure_deviation:'preflight was late; retained as deviation, no claim of pre-experiment execution',external_projector:'unverified'};
json(path.join(out,'result.json'),result);
console.log(JSON.stringify({checks:checks.length,pass:checks.filter(x=>x.pass).length,fail:checks.filter(x=>!x.pass),verdict:verdict.verdict}));
process.exit(passed&&verdict.pass?0:1);
