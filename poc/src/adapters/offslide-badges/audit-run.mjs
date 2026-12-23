import fs from 'node:fs';import path from 'node:path';
import {ROOT,json,sha,readJson} from '../../core/model.mjs';
import {auditCaseSet,finalRunVerdict,preservationAggregate,trialCompositePass} from '../../core/offslide-badges/verdict.mjs';
// usage: node audit-run.mjs <run-id>
// Cross-checks ALL actual PoC13 results for the run: case ID sets, counts,
// per-result pass flags, hashes, image dimensions, PDF pages, deletion details,
// human-evidence absence. Preserves work-dir inputs into run/preserved/,
// writes evidence/code manifests (self/circular-excluding, numbered),
// re-verifies every manifest hash, then emits audit JSON + final verdict.
const runId=process.argv[2];
if(!runId)throw new Error('usage: node audit-run.mjs <run-id>');
const runDir=path.join(ROOT,'poc/runs',runId,'PoC13');
const workDir=path.join(ROOT,'poc/work/PoC13',runId);
const expDir=path.join(ROOT,'poc/expected/PoC13');
const preservedDir=path.join(runDir,'preserved');
fs.mkdirSync(preservedDir,{recursive:true});
const problems=[];const notes=[];
const ck=(id,ok,detail)=>{if(!ok)problems.push({id,detail});else notes.push(id)};
const J=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const manifest=J(path.join(expDir,'case-manifest.json'));
const caseIds=(manifest.cases||[]).map(c=>c.case_id||c.id).filter(Boolean);
const EXPECTED=['BD-A-1','BD-A-2','BD-B-1','BD-B-2','BD-C-1','BD-C-2'];
ck('case-ids-6',caseIds.length===6&&EXPECTED.every(id=>caseIds.includes(id)),caseIds.join(','));
const SIZE_H={'A':1080,'B':1440,'C':1560};
// ---- preserve work inputs into run dir (never modify originals) ----
const toPreserve=[['inspect-decks-003.json',path.join(workDir,'inspect-decks-003.json')],
 ['preflight-002.json',path.join(workDir,'preflight-002.json')],
 ...['A','B','C'].flatMap(s=>['editable','nobadge'].map(k=>[`review/review-${s}-${k}.pptx`,path.join(workDir,'review',`review-${s}-${k}.pptx`)]))];
let preserved=0;
for(const [rel,src] of toPreserve){const dst=path.join(preservedDir,rel);fs.mkdirSync(path.dirname(dst),{recursive:true});if(fs.existsSync(src)){fs.copyFileSync(src,dst);preserved++}}
ck('preserved-inputs',preserved===8,`copied=${preserved}/8`);
// ---- PNG ----
const pngDir=path.join(runDir,'png-002','main1920');
const pngCmp=J(path.join(runDir,'png-002','compare-result.json'));
const pngList=Array.isArray(pngCmp)?pngCmp:(pngCmp.results||[]);
ck('png-compare-6',pngList.length===6&&pngList.every(r=>r.pass===true),`entries=${pngList.length}`);
const pngFiles=fs.existsSync(pngDir)?fs.readdirSync(pngDir).filter(f=>f.endsWith('.png')&&!f.includes('overlay')):[];
ck('png-12-files',pngFiles.length===12,`png=${pngFiles.length}`);
for(const id of EXPECTED){
 const e=path.join(pngDir,`${id}__w1920__r1.png`),n=path.join(pngDir,`${id}-NB__w1920__r1.png`);
 ck(`png-pair:${id}`,fs.existsSync(e)&&fs.existsSync(n));
 if(fs.existsSync(e)&&fs.existsSync(n))ck(`png-sha:${id}`,sha(e)===sha(n));
 if(fs.existsSync(e)){const b=fs.readFileSync(e);const w=b.readUInt32BE(16),h=b.readUInt32BE(20);
  const sz=id.split('-')[1];ck(`png-dims:${id}`,w===1920&&h===SIZE_H[sz],`w=${w} h=${h} expect ${SIZE_H[sz]}`)}
}
const imgChk=J(path.join(runDir,'image-check','image-check-result.json'));
ck('image-check',imgChk.all_pass===true&&(imgChk.scans||[]).length===6&&imgChk.negatives.length===3);
// ---- PDF ----
const pdfDir=path.join(runDir,'pdf');
const pdfExp=J(path.join(pdfDir,'pdf-export-result.json'));
const pdfExpList=Array.isArray(pdfExp)?pdfExp:(pdfExp.results||pdfExp.decks||[]);
ck('pdf-export-6',pdfExpList.length===6&&pdfExpList.every(d=>d.ok===true&&d.slides===2),`entries=${pdfExpList.length}`);
const pdfCmp=J(path.join(pdfDir,'compare-result.json'));
const pdfCmpList=Array.isArray(pdfCmp)?pdfCmp:(pdfCmp.results||[]);
ck('pdf-compare-6',pdfCmpList.length===6&&pdfCmpList.every(r=>r.pass===true));
const rasterRoot=path.join(pdfDir,'raster');
const rasterCounts={};
if(fs.existsSync(rasterRoot))for(const d of fs.readdirSync(rasterRoot)){const dd=path.join(rasterRoot,d);if(fs.statSync(dd).isDirectory())rasterCounts[d]=fs.readdirSync(dd).filter(f=>/^page-\d+\.png$/.test(f)).length}
ck('pdf-raster-6x2',Object.keys(rasterCounts).length===6&&Object.values(rasterCounts).every(c=>c===2),JSON.stringify(rasterCounts));
// ---- inspect geometry: review decks only, geometry rows ----
const insp=J(path.join(workDir,'inspect-decks-003.json'));
const reviewDecks=Object.keys(insp.decks||{}).filter(k=>k.startsWith('review-'));
ck('inspect-review-6',reviewDecks.length===6,reviewDecks.join(','));
const geoEntries=Object.entries(insp.geometry||{}).filter(([k])=>k.startsWith('review-'));
const geoRows=geoEntries.flatMap(([,g])=>g.rows||[]);
ck('inspect-geo-6rows',geoRows.length===6,`rows=${geoRows.length}`);
ck('inspect-geo-pass',geoRows.every(r=>r.intersects_slide===false&&r.right_gap_pt===12&&r.expected_badge_id===r.badge_id&&r.expected_slide_id===true));
// ---- deletion ----
const delDir=path.join(runDir,'deletion-004');
const delSum=J(path.join(delDir,'summary.json'));
ck('deletion-summary',delSum.trials===6&&delSum.pass===6&&(delSum.results||[]).every(r=>r.pass===true),`trials=${delSum.trials} pass=${delSum.pass}`);
const delTrials=['A-del1','A-del2','B-del1','B-del2','C-del1','C-del2'];
let delDetailOk=0,delDetailTotal=0;
for(const t of delTrials){
 const rp=path.join(delDir,t,'result.json');if(!fs.existsSync(rp)){problems.push({id:`del-missing:${t}`});continue}
 const r=J(rp);delDetailTotal++;
 const comp=trialCompositePass({verify_deletion:r.verify_deletion,sync_design_report:r.sync_design_report,reopen_ok:{pass:r.reopen_verify&&r.reopen_verify.ok===true},preservation:preservationAggregate(r.preservation)});
 const idsOk=JSON.stringify(r.reopen_verify&&r.reopen_verify.badge_id_set)===JSON.stringify([r.survive_badge_id])&&r.reopen_verify.deleted_present===false&&r.reopen_verify.survivor_present===true&&r.reopen_verify.slides_after_reopen===1;
 const showOk=r.reopen_verify&&r.reopen_verify.show_settings&&r.reopen_verify.show_settings.show_type===1&&r.reopen_verify.show_settings.advance_mode===1;
 if(comp.pass&&idsOk&&showOk&&r.ps_ok===true)delDetailOk++;else problems.push({id:`del-detail:${t}`,comp:comp.failed,idsOk,showOk});
}
ck('deletion-details-6',delDetailOk===6&&delDetailTotal===6,`${delDetailOk}/${delDetailTotal}`);
// ---- controls ----
const ctl=J(path.join(runDir,'controls-003','controls-result.json'));
ck('controls-18',ctl.total===18&&ctl.pass===18&&(ctl.results||[]).every(r=>r.pass===true),`total=${ctl.total} pass=${ctl.pass}`);
ck('controls-false-excl',ctl.false_exclusions===0,`false_exclusions=${ctl.false_exclusions}`);
// ---- negatives ----
const neg=J(path.join(runDir,'negatives','negatives-result.json'));
ck('negatives-30',neg.total===30&&neg.pass===30&&neg.all_pass===true,`total=${neg.total} pass=${neg.pass}`);
// ---- preflight ----
const pf=J(path.join(workDir,'preflight-002.json'));
ck('preflight',pf.pass===true&&pf.late===true,`pass=${pf.pass} late=${pf.late}`);
// ---- human evidence (must be absent now; recorded as missing) ----
const shotsDir=path.join(workDir,'human-check','screenshots');
const shotFiles=fs.existsSync(shotsDir)?fs.readdirSync(shotsDir).filter(f=>f.endsWith('.png')):[];
const human={edit_screen:0,show_screen:0,print_preview:0,png_visual:0,manual_delete:0,screens_valid:false};
for(const f of shotFiles){if(/-edit\.png$/.test(f))human.edit_screen++;if(/-show\.png$/.test(f))human.show_screen++;if(/-print\.png$/.test(f))human.print_preview++}
ck('human-screens-pending',shotFiles.length<18,`screenshots=${shotFiles.length} (18 required)`);
// ---- auditCaseSet over real PNG evidence ----
const entries=EXPECTED.map(id=>{const f=path.join(pngDir,`${id}__w1920__r1.png`);return{case_id:id,run_id:runId,sha256:sha(f),path:f}});
const audit=auditCaseSet(EXPECTED,entries,{expectedRunId:runId});
ck('audit-case-set',audit.pass===true,JSON.stringify(audit.problems));
// ---- derive ACs from machine checks (not hardcoded) ----
const expectedFiles=['case-manifest.json','expected.json','exclusion-rules.json','coverage.json','manual-checklist.md','manual-checklist.csv'].every(f=>fs.existsSync(path.join(expDir,f)));
const ac01=expectedFiles&&pf.pass===true;
const ac02=geoRows.length===6&&geoRows.every(r=>r.intersects_slide===false)&&pngList.every(r=>r.pass===true)&&pngFiles.length===12&&pdfCmpList.every(r=>r.pass===true)&&imgChk.all_pass===true;
const ac03=ctl.pass===18&&delSum.pass===6&&delDetailOk===6;
const reportPath=path.join(ROOT,'poc/reports/PoC13.md');
const ac04=neg.all_pass===true&&audit.pass===true&&fs.existsSync(reportPath);
const acs={AC01:{pass:ac01,evidence:['expected-files','fixture-hash-via-preflight','preflight-002']},AC02:{pass:ac02,evidence:['inspect-decks-003','png-002','pdf','image-check']},AC03:{pass:ac03,evidence:['controls-003','deletion-004']},AC04:{pass:ac04,evidence:['negatives','audit-case-set','PoC13.md']}};
const fv=finalRunVerdict({acs,human,preflight:{pass:pf.pass,late:pf.late}});
ck('final-verdict-incomplete',fv.verdict==='INCOMPLETE'&&fv.pass===false,`verdict=${fv.verdict}`);
// ---- manifests (exclude self/circular: any *manifest-*.json and audit-*.json) ----
function manifestOf(dir,exts){
 const out=[];const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);const st=fs.statSync(p);
  if(st.isDirectory())walk(p);else if(exts.some(e=>f.endsWith(e))&&!/manifest-\d+\.json$|audit-\d+\.json$/.test(f))out.push({path:path.relative(ROOT,p).replace(/\\/g,'/'),sha256:sha(p),bytes:st.size});}};
 if(fs.existsSync(dir))walk(dir);return out.sort((a,b)=>a.path.localeCompare(b.path));
}
const evidenceFiles=manifestOf(runDir,['.json','.pptx','.pdf','.png']);
const codeFiles=[...manifestOf(path.join(ROOT,'poc/src'),['.mjs','.ps1']),...manifestOf(path.join(ROOT,'poc/tests'),['.mjs']),...manifestOf(expDir,['.json','.md','.csv'])];
json(path.join(runDir,'evidence-manifest-002.json'),{run_id:runId,generated_at:new Date().toISOString(),note:'self/circular-excluded: *manifest-*.json, audit-*.json',files:evidenceFiles});
json(path.join(runDir,'code-manifest-002.json'),{run_id:runId,generated_at:new Date().toISOString(),scope:'poc/src + poc/tests + poc/expected/PoC13',files:codeFiles});
// ---- re-verify every manifest hash ----
let hashBad=0;
for(const f of [...evidenceFiles,...codeFiles]){const p=path.join(ROOT,f.path);if(!fs.existsSync(p)||sha(p)!==f.sha256)hashBad++}
ck('manifest-hash-recheck',hashBad===0,`mismatches=${hashBad}/${evidenceFiles.length+codeFiles.length}`);
const result={run_id:runId,audited_at:new Date().toISOString(),case_ids:caseIds,
 checks_total:notes.length+problems.length,checks_pass:notes.length,problems,
 counts:{png_files:pngFiles.length,pdf_files:6,raster_decks:Object.keys(rasterCounts).length,screenshots:shotFiles.length,preserved:preserved},
 acs,human_missing:fv.missing_human,final_verdict:fv.verdict,final_pass:fv.pass,
 audit_case_set:audit,evidence_manifest:'evidence-manifest-002.json',code_manifest:'code-manifest-002.json',
 manifest_entries:{evidence:evidenceFiles.length,code:codeFiles.length}};
json(path.join(runDir,'audit-002.json'),result);
console.log(JSON.stringify({checks_pass:result.checks_pass,checks_total:result.checks_total,problems:problems.map(p=>p.id),verdict:fv.verdict,acs:Object.fromEntries(Object.entries(acs).map(([k,v])=>[k,v.pass]))}));
process.exit(problems.length===0?0:1);
