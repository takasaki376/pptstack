import path from 'node:path';import fs from 'node:fs';
import {ROOT,json} from '../../src/core/model.mjs';
import {aggregateAC,judgeExclusionCondition,trialCompositePass,preservationAggregate,auditCaseSet,finalRunVerdict} from '../../src/core/offslide-badges/verdict.mjs';
import {checkBadgeGeometry,contentDiff} from '../../src/core/offslide-badges/verify.mjs';
import {evaluateDeck,evaluateSlideExclusion} from '../../src/core/offslide-badges/exclusion.mjs';
import {verifyDeletion,syncDesignReport,badgeIdsOf} from '../../src/core/offslide-badges/deletion.mjs';
// Evaluator negative tests for PoC13 (instruction section 8).
// Each case asserts the judge REJECTS the defective input (pass=false) and a
// paired normal input is accepted where applicable. Output: JSON evidence.
const runId=process.argv[2]||'RUN-PoC13-devin-003';
const outDir=path.join(ROOT,'poc/runs',runId,'PoC13','negatives');
fs.mkdirSync(outDir,{recursive:true});
const EMU=12700;
const results=[];
function T(id,desc,fn){try{const r=fn();results.push({id,desc,...r})}catch(e){results.push({id,desc,pass:false,error:String(e.message||e)})}}
function expect(cond,msg){if(!cond)throw new Error('ASSERT: '+msg)}
// ---- helpers to build synthetic deck records ----
const slideEmuA=[12192000,6858000];
function badgeObjs(id,name,offX,offY,kidIntrudeX){
 const g={name,kind:'grpSp',parent:null,physical_id:7,tags:{POC_ID:id},text:'',has_rotation:false,
  bounds:{x:offX,y:offY,w:1905000,h:685800,space:'slide_emu'},placeholder:null};
 const bg={name:name+'_BG',kind:'sp',parent:name,physical_id:5,tags:{},text:'',has_rotation:false,
  bounds:{x:offX,y:offY,w:1905000,h:685800,space:'slide_emu'},placeholder:null};
 const lbX=kidIntrudeX??offX+76200;
 const lb={name:name+'_LABEL',kind:'sp',parent:name,physical_id:6,tags:{},text:'案1\nALT-A · '+id,has_rotation:false,
  bounds:{x:lbX,y:offY+101600,w:1778000,h:482600,space:'slide_emu'},placeholder:null};
 return [g,bg,lb];
}
function mkSlide(tag,objects){return {index:1,slideN:1,slide_id:1,slide_tags:{POC_SLIDE:tag},objects}}
const normalObj={name:'BODY',kind:'sp',parent:null,physical_id:2,tags:{},text:'本文',has_rotation:false,
 bounds:{x:853440,y:2194560,w:10485120,h:400110,space:'slide_emu'},placeholder:null};
const badgeOff=12344400; // A size, 12pt right of slide
const rules={registered_badges:[{badge_id:'P13-BDG-A-1',slide_id:'P13-SLD-A-1',group_id:'ALT-A'}]};
// N1: missing main case -> aggregateAC rejects AC with empty evidence
T('NEG-01','主ケース1件欠落: AC02の証跡が空なら非合格',()=>{
 const r=aggregateAC({AC01:{pass:true,evidence:['e']},AC02:{pass:true,evidence:[]},AC03:{pass:true,evidence:['e']},AC04:{pass:true,evidence:['e']}});
 expect(r.pass===false&&r.acs.AC02.pass===false,'empty evidence must fail');
 return {pass:true}});
// N2: duplicate slide/badge ID -> fail-closed STOP
T('NEG-02','case/slide ID重複: 同一POC_IDが2オブジェクトにあるとSTOP',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',badgeOff,3086100),
  {name:'BADGE_DUP',kind:'grpSp',parent:null,physical_id:9,tags:{POC_ID:'P13-BDG-A-1'},text:'',has_rotation:false,bounds:{x:badgeOff,y:4000000,w:100,h:100,space:'slide_emu'},placeholder:null}];
 const r=evaluateDeck({slides:[mkSlide('P13-SLD-A-1',objs)]},{1:slideEmuA},rules);
 expect(r.status==='STOP','duplicate ID must STOP');
 return {pass:true,status:r.status}});
// N3: unregistered lookalike overflow must NOT be excluded
T('NEG-03','通常はみ出しの誤除外: 未登録図形は除外されず違反',()=>{
 const fake=badgeObjs('P13-BDG-A-1','BADGE_FAKE',badgeOff,3086100)[0];fake.tags={}; // strip POC_ID
 const r=evaluateDeck({slides:[mkSlide('P13-SLD-A-1',[normalObj,fake])]} ,{1:slideEmuA},rules);
 expect(r.totals.excluded===0&&r.totals.violations>=1,'unregistered must violate not exclude');
 return {pass:true,totals:r.totals}});
// N4: badge/child intruding into slide must be violation, not excluded
T('NEG-04','badge/子の本文侵入: 登録badgeが1pt侵入すると違反',()=>{
 const intrudeX=slideEmuA[0]-12700;
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',intrudeX,3086100)];
 const r=evaluateDeck({slides:[mkSlide('P13-SLD-A-1',objs)]},{1:slideEmuA},rules);
 expect(r.totals.excluded===0&&r.totals.violations>=1,'intrusion must violate');
 return {pass:true,totals:r.totals}});
// N5: small badge exposure in output -> geometry violation detected
T('NEG-05','出力に小さいbadge露出: badgeがスライド内にあれば違反',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',4000000,3000000)];
 const deck={slide_count:1,slides:[mkSlide('P13-SLD-A-1',objs)]};
 const g=checkBadgeGeometry(deck,{1:slideEmuA},{'P13-SLD-A-1':{slide_logical_id:'P13-SLD-A-1',badge_logical_id:'P13-BDG-A-1'}});
 expect(g.pass===false&&g.violations.some(v=>v.code==='BADGE_INTERSECTS_SLIDE'),'inside badge must violate');
 return {pass:true,codes:g.violations.map(v=>v.code)}});
// N6: blank output / missing body -> contentDiff detects
T('NEG-06','blank出力/本文欠落: 本文が空のdeckとの差分を検出',()=>{
 const full=mkSlide('P13-SLD-A-1',[normalObj]);
 const blank=mkSlide('P13-SLD-A-1',[{...normalObj,text:''}]);
 const d=contentDiff({slides:[full]},{slides:[blank]});
 expect(d.pass===false&&d.diffs.some(x=>x.code==='CONTENT_TEXT'),'text loss must diff');
 return {pass:true,diffs:d.diffs.length}});
// N7: deletion not performed / wrong alternative deleted
T('NEG-07a','削除未実施: before/after同一(2枚残存)は非合格',()=>{
 const before={slides:[mkSlide('S1',badgeObjs('P13-BDG-A-1','B1',badgeOff,3086100)),mkSlide('S2',badgeObjs('P13-BDG-A-2','B2',badgeOff,3086100))]};
 before.slides[0].index=1;before.slides[1].index=2;
 const d=verifyDeletion(before,before,{delete_badge_id:'P13-BDG-A-1',survive_badge_id:'P13-BDG-A-2',survive_alt:'案2'});
 expect(d.pass===false,'undeleted must fail');return {pass:true,codes:d.problems.map(p=>p.code)}});
T('NEG-07b','違う案を削除: 期待survivor=A1固定で実際A2残存ならAFTER_IDSで非合格',()=>{
 const before={slides:[mkSlide('S1',badgeObjs('P13-BDG-A-1','B1',badgeOff,3086100)),mkSlide('S2',badgeObjs('P13-BDG-A-2','B2',badgeOff,3086100))]};
 before.slides[0].index=1;before.slides[1].index=2;
 const after={slides:[mkSlide('S2',badgeObjs('P13-BDG-A-2','B2',badgeOff,3086100))]}; // A1 deleted instead of A2
 const d=verifyDeletion(before,after,{delete_badge_id:'P13-BDG-A-2',survive_badge_id:'P13-BDG-A-1',survive_alt:'案1'});
 expect(d.pass===false&&d.problems.some(p=>p.code==='AFTER_IDS'),'wrong survivor must fail with AFTER_IDS');
 return {pass:true,codes:d.problems.map(p=>p.code)}});
// N8: PPTX deleted but design/report stale -> sync fails
T('NEG-08','PPTX削除済みなのに設計/報告が旧一覧: active不一致で非合格',()=>{
 const after={slides:[mkSlide('S1',badgeObjs('P13-BDG-A-1','B1',badgeOff,3086100))]};
 const staleDesign={alternatives:[{badge_id:'P13-BDG-A-1',status:'active'},{badge_id:'P13-BDG-A-2',status:'active'}],group_state:'one_alternative_remaining',group_meaning:'deletion_only_not_user_selection'};
 const staleReport={active_alternatives:[{badge_id:'P13-BDG-A-1'},{badge_id:'P13-BDG-A-2'}]};
 const s=syncDesignReport(staleDesign,staleReport,after,{delete_badge_id:'P13-BDG-A-2',survive_badge_id:'P13-BDG-A-1',deck_sha256:'x'});
 expect(s.pass===false,'stale lists must fail');return {pass:true,codes:s.problems.map(p=>p.code)}});
// N9: image/hash/path mismatch -> SOURCE_HASH_MISMATCH
T('NEG-09','画像/hash/path不一致: designのsource_sha256不一致で非合格',()=>{
 const after={slides:[mkSlide('S1',badgeObjs('P13-BDG-A-1','B1',badgeOff,3086100))]};
 const design={alternatives:[{badge_id:'P13-BDG-A-1',status:'active',history:[]},{badge_id:'P13-BDG-A-2',status:'deleted',history:[{e:1}]}],group_state:'one_alternative_remaining',group_meaning:'deletion_only_not_user_selection',source_sha256:'deadbeef'};
 const report={active_alternatives:[{badge_id:'P13-BDG-A-1'}]};
 const s=syncDesignReport(design,report,after,{delete_badge_id:'P13-BDG-A-2',survive_badge_id:'P13-BDG-A-1',deck_sha256:'cafe'});
 expect(s.pass===false&&s.problems.some(p=>p.code==='SOURCE_HASH_MISMATCH'),'hash mismatch must fail');
 return {pass:true,codes:s.problems.map(p=>p.code)}});
// N10: missing human answer / stale pass -> aggregateAC rejects
T('NEG-10','人手回答/有効画面欠落なのに過去pass: 証跡なしは非合格',()=>{
 const r=aggregateAC({AC01:{pass:true,evidence:['e']},AC02:{pass:false,evidence:[]},AC03:{pass:true,evidence:['e']},AC04:{pass:true,evidence:['e']}});
 expect(r.pass===false,'missing human evidence must fail');return {pass:true}});
// N11: reopen verification failure must fail the trial composite (real function)
T('NEG-11a','保存再開閉じる失敗: reopen_ok=falseを注入すると複合判定は非合格',()=>{
 const c=trialCompositePass({verify_deletion:{pass:true},sync_design_report:{pass:true},reopen_ok:{pass:false},preservation:{pass:true}});
 expect(c.pass===false&&c.failed==='reopen_ok','reopen failure must fail composite');return {pass:true,failed:c.failed}});
T('NEG-11b','正常例: 全要素passなら複合判定は受理',()=>{
 const c=trialCompositePass({verify_deletion:{pass:true},sync_design_report:{pass:true},reopen_ok:{pass:true},preservation:{pass:true}});
 expect(c.pass===true,'all-pass composite must pass');return {pass:true}});
T('NEG-11c','要素欠落: preservation未供給でも非合格(fail closed)',()=>{
 const c=trialCompositePass({verify_deletion:{pass:true},sync_design_report:{pass:true},reopen_ok:{pass:true}});
 expect(c.pass===false&&c.failed==='preservation','missing part must fail');return {pass:true,failed:c.failed}});
// N12: notes parse error / missing or renamed survivor label -> not pass
T('NEG-12a','ノート解析エラー: notes.error注入でpreservationAggregateは非合格',()=>{
 const bad=preservationAggregate({theme:{identical:true},notes:{error:'parse failed'},slide_content:{pass:true}});
 expect(bad.pass===false&&bad.reason==='notes_error','notes error must fail');
 const missing=preservationAggregate(undefined);
 expect(missing.pass===false,'missing preservation must fail');
 const ok=preservationAggregate({theme:{identical:true},notes:{identical:'no_notes_parts'},slide_content:{pass:true}});
 expect(ok.pass===true,'no_notes_parts acceptable');return {pass:true}});
T('NEG-12b','残存ラベル欠落/改名: verifyDeletionが検出する',()=>{
 const before={slides:[mkSlide('S1',badgeObjs('P13-BDG-A-1','B1',badgeOff,3086100)),mkSlide('S2',badgeObjs('P13-BDG-A-2','B2',badgeOff,3086100))]};
 before.slides[0].index=1;before.slides[1].index=2;
 const exp={delete_badge_id:'P13-BDG-A-1',survive_badge_id:'P13-BDG-A-2',survive_alt:'案2'};
 const mkSurv=(labelText,dropLabel)=>{
  const objs=badgeObjs('P13-BDG-A-2','B2',badgeOff,3086100);
  if(dropLabel)return objs.filter(o=>!/_LABEL$/.test(o.name));
  objs[2].text=labelText;return objs;
 };
 // renamed label (案2 -> 案1)
 const d1=verifyDeletion(before,{slides:[mkSlide('S2',mkSurv('案1\nALT-A · P13-BDG-A-2',false))]},exp);
 expect(d1.pass===false&&d1.problems.some(p=>p.code==='SURVIVOR_RENAMED'),'rename must fail');
 // missing label child entirely
 const d2=verifyDeletion(before,{slides:[mkSlide('S2',mkSurv(null,true))]},exp);
 expect(d2.pass===false&&d2.problems.some(p=>p.code==='SURVIVOR_LABEL_MISSING'),'missing label must fail');
 return {pass:true,codes:[...d1.problems.map(p=>p.code),...d2.problems.map(p=>p.code)]}});
// N15: group_id negatives (review item 1): same badge/slide, wrong/missing group must violate
const rulesWithMap={registered_badges:[{badge_id:'P13-BDG-A-1',slide_id:'P13-SLD-A-1',group_id:'ALT-A'}],
 deck_group_map:{'P13-A':'ALT-A','P13-B':'ALT-B','P13-C':'ALT-C'}};
T('NEG-15a','同slide/別group期待: POC_DECK=P13-Bはgroup不一致で違反・除外なし',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',badgeOff,3086100)];
 const slide={...mkSlide('P13-SLD-A-1',objs),slide_tags:{POC_SLIDE:'P13-SLD-A-1',POC_DECK:'P13-B'}};
 const r=evaluateDeck({slides:[slide]},{1:slideEmuA},rulesWithMap);
 expect(r.totals.excluded===0&&r.totals.violations>=1&&r.violations.some(v=>v.outcome==='violation_group_mismatch'),'group mismatch must violate');
 return {pass:true,outcomes:r.violations.map(v=>v.outcome)}});
T('NEG-15b','POC_GROUPタグが登録と違う値: group不一致で違反',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',badgeOff,3086100)];
 objs[1].tags={...objs[1].tags,POC_GROUP:'ALT-B'}; // badge group object (objs[0]=normal, objs[1]=grpSp)
 const slide={...mkSlide('P13-SLD-A-1',objs),slide_tags:{POC_SLIDE:'P13-SLD-A-1',POC_DECK:'P13-A'}};
 const r=evaluateDeck({slides:[slide]},{1:slideEmuA},rulesWithMap);
 expect(r.totals.excluded===0&&r.violations.some(v=>v.outcome==='violation_group_mismatch'),'POC_GROUP mismatch must violate');
 return {pass:true}});
T('NEG-15c','group欠落: POC_DECK無し・POC_GROUP無しはGROUP_UNKNOWNで違反',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',badgeOff,3086100)];
 const slide={...mkSlide('P13-SLD-A-1',objs),slide_tags:{POC_SLIDE:'P13-SLD-A-1'}};
 const r=evaluateDeck({slides:[slide]},{1:slideEmuA},rulesWithMap);
 expect(r.totals.excluded===0&&r.violations.some(v=>v.outcome==='violation_group_unknown'),'missing group must violate');
 return {pass:true}});
T('NEG-15d','正常例: POC_DECK経由のgroup一致は除外受理',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',badgeOff,3086100)];
 const slide={...mkSlide('P13-SLD-A-1',objs),slide_tags:{POC_SLIDE:'P13-SLD-A-1',POC_DECK:'P13-A'}};
 const r=evaluateDeck({slides:[slide]},{1:slideEmuA},rulesWithMap);
 const j=judgeExclusionCondition('ok-excluded',r);
 expect(j.pass===true&&r.totals.excluded===1,'correct group must exclude');
 return {pass:true}});
// N16: auditCaseSet negatives (review item 3): 5-of-6, dup IDs, wrong run, hash/path mismatch
const IDS=['BD-A-1','BD-A-2','BD-B-1','BD-B-2','BD-C-1','BD-C-2'];
const mkEntries=(n=6,over={})=>IDS.slice(0,n).map(id=>({case_id:id,run_id:'RUN-PoC13-devin-003',sha256:'h'+id,path:`poc/runs/RUN-PoC13-devin-003/PoC13/x/${id}.json`,...over}));
T('NEG-16a','証跡5/6件: 1件欠落でauditCaseSet非合格',()=>{
 const r=auditCaseSet(IDS,mkEntries(5),{expectedRunId:'RUN-PoC13-devin-003'});
 expect(r.pass===false&&r.problems.some(p=>p.code==='MISSING_CASE'),'missing case must fail');
 return {pass:true,codes:r.problems.map(p=>p.code)}});
T('NEG-16b','証跡ID重複: 同一case_id 2件で非合格',()=>{
 const e=mkEntries(6);e.push({...e[0]});
 const r=auditCaseSet(IDS,e,{expectedRunId:'RUN-PoC13-devin-003'});
 expect(r.pass===false&&r.problems.some(p=>p.code==='DUPLICATE_CASE'),'dup must fail');
 return {pass:true,codes:r.problems.map(p=>p.code)}});
T('NEG-16c','証跡が別run由来: WRONG_RUNで非合格',()=>{
 const e=mkEntries(6,{run_id:'RUN-PoC13-devin-002'});
 const r=auditCaseSet(IDS,e,{expectedRunId:'RUN-PoC13-devin-003'});
 expect(r.pass===false&&r.problems.filter(p=>p.code==='WRONG_RUN').length===6,'wrong run must fail');
 return {pass:true}});
T('NEG-16d','sha256/path不一致: HASH_MISMATCHとPATH_MISSINGで非合格',()=>{
 const e=mkEntries(6);e[0].sha256='tampered';delete e[1].path;
 const r=auditCaseSet(IDS,e,{expectedRunId:'RUN-PoC13-devin-003',expectedSha:Object.fromEntries(IDS.map(id=>[id,'h'+id]))});
 expect(r.pass===false&&r.problems.some(p=>p.code==='HASH_MISMATCH')&&r.problems.some(p=>p.code==='PATH_MISSING'),'hash/path must fail');
 return {pass:true,codes:r.problems.map(p=>p.code)}});
T('NEG-16e','正常例: 6件完備・run/hash/path一致は受理',()=>{
 const r=auditCaseSet(IDS,mkEntries(6),{expectedRunId:'RUN-PoC13-devin-003',expectedSha:Object.fromEntries(IDS.map(id=>[id,'h'+id]))});
 expect(r.pass===true,'complete set must pass');return {pass:true}});
// N17: finalRunVerdict negatives (review item 4): stale pass cannot become PASS
const allPass={AC01:{pass:true,evidence:['e']},AC02:{pass:true,evidence:['e']},AC03:{pass:true,evidence:['e']},AC04:{pass:true,evidence:['e']}};
const fullHuman={edit_screen:6,show_screen:6,print_preview:6,png_visual:6,manual_delete:3,screens_valid:true};
T('NEG-17a','過去pass流用: 人手証跡0件ならverdictはINCOMPLETEでPASS不可',()=>{
 const r=finalRunVerdict({acs:allPass,human:{},preflight:{pass:true}});
 expect(r.verdict!=='PASS'&&r.pass===false&&r.missing_human.length>0,'stale pass must not pass');
 return {pass:true,verdict:r.verdict}});
T('NEG-17b','preflight未通過/未実施: pass=falseならAC01もINCOMPLETE',()=>{
 const r=finalRunVerdict({acs:allPass,human:fullHuman,preflight:{pass:false}});
 expect(r.pass===false&&r.acs.AC01.pass===false&&r.verdict!=='PASS','preflight gate must block');
 return {pass:true,verdict:r.verdict}});
T('NEG-17c','正常例: 全証跡+人手+preflight passでPASS',()=>{
 const r=finalRunVerdict({acs:allPass,human:fullHuman,preflight:{pass:true}});
 expect(r.pass===true&&r.verdict==='PASS','complete evidence must pass');
 return {pass:true}});
// N13: normal inputs accepted (control)
T('NEG-13','正常例: aggregateAC全pass+証跡ありは受理',()=>{
 const r=aggregateAC({AC01:{pass:true,evidence:['e1']},AC02:{pass:true,evidence:['e2']},AC03:{pass:true,evidence:['e3']},AC04:{pass:true,evidence:['e4']}});
 expect(r.pass===true,'normal must pass');return {pass:true}});
T('NEG-14','正常例: 限定除外の正しい除外は受理',()=>{
 const objs=[normalObj,...badgeObjs('P13-BDG-A-1','BADGE_A_1',badgeOff,3086100)];
 const slide={...mkSlide('P13-SLD-A-1',objs),slide_tags:{POC_SLIDE:'P13-SLD-A-1',POC_DECK:'P13-A'}};
 const r=evaluateDeck({slides:[slide]},{1:slideEmuA},rulesWithMap);
 const j=judgeExclusionCondition('ok-excluded',r);
 expect(j.pass===true,'ok-excluded must pass');return {pass:true,totals:r.totals}});
const pass=results.filter(r=>r.pass).length;
const sum={run_id:runId,total:results.length,pass,all_pass:pass===results.length,results};
json(path.join(outDir,'negatives-result.json'),sum);
console.log(JSON.stringify({total:sum.total,pass}));
for(const r of results)if(!r.pass)console.log('FAIL',r.id,r.error||JSON.stringify(r));
process.exit(pass===results.length?0:1);
