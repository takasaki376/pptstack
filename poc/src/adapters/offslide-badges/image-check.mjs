import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {ROOT,json} from '../../core/model.mjs';
// usage: node image-check.mjs <run-id>
// Scans exported PNGs for badge signature color (7030A0) and runs image-level
// negatives: injected small badge-colored region must be detected; blank output
// must fail the image-diff judgment. Evidence -> poc/runs/<run>/PoC13/image-check/
const runId=process.argv[2];
if(!runId)throw new Error('usage: node image-check.mjs <run-id>');
const pngDir=path.join(ROOT,'poc/runs',runId,'PoC13','png-002','main1920');
const outDir=path.join(ROOT,'poc/runs',runId,'PoC13','image-check');
fs.mkdirSync(outDir,{recursive:true});
const scanPs1=path.join(ROOT,'poc/src/adapters/offslide-badges/scan-badge.ps1');
const variantPs1=path.join(ROOT,'poc/src/adapters/offslide-badges/make-image-variant.ps1');
const comparePs1=path.join(ROOT,'poc/src/adapters/slide-images/compare-images.ps1');
const cases=['BD-A-1','BD-A-2','BD-B-1','BD-B-2','BD-C-1','BD-C-2'];
const dims={A:[1920,1080],B:[1920,1440],C:[1920,1560]};
function ps(file,args){return execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',file,...args],{encoding:'utf8'})}
const scans=[];
for(const id of cases){
 const f=path.join(pngDir,`${id}__w1920__r1.png`);
 const out=ps(scanPs1,['-Png',f]);
 const j=JSON.parse(out.trim().split('\n').pop());
 scans.push({case_id:id,file:path.basename(f),badge_px:j.badge_px,total_px:j.total_px,ratio:j.ratio,pass:j.badge_px===0});
 console.log(JSON.stringify({id,badge_px:j.badge_px,pass:j.badge_px===0}));
}
// negative 1: small badge-colored injection must be detected by color scan
const base=path.join(pngDir,'BD-A-1__w1920__r1.png');
const inj=path.join(outDir,'neg-injected-badge.png');
ps(variantPs1,['-Base',base,'-Out',inj,'-RectX','900','-RectY','500','-RectW','60','-RectH','45','-Mode','badge']);
const injScan=JSON.parse(ps(scanPs1,['-Png',inj]).trim().split('\n').pop());
const injComparePlan=[{id:'NEG-INJ',baseline:path.join(pngDir,'BD-A-1-NB__w1920__r1.png'),candidate:inj,overlay:path.join(outDir,'neg-injected-overlay.png'),width:1920,height:1080}];
const injPlanPath=path.join(outDir,'neg-compare-plan.json');
fs.writeFileSync(injPlanPath,JSON.stringify(injComparePlan));
ps(comparePs1,['-PlanFile',injPlanPath,'-ResponseFile',path.join(outDir,'neg-compare-result.json')]);
const injRaw=JSON.parse(fs.readFileSync(path.join(outDir,'neg-compare-result.json'),'utf8'));
const injMetric=Array.isArray(injRaw)?injRaw[0]:injRaw;
// negative 2: blank output must fail image-diff judgment
const blank=path.join(outDir,'neg-blank.png');
ps(variantPs1,['-Base',base,'-Out',blank,'-Blank']);
const blankPlan=[{id:'NEG-BLANK',baseline:path.join(pngDir,'BD-A-1-NB__w1920__r1.png'),candidate:blank,overlay:path.join(outDir,'neg-blank-overlay.png'),width:1920,height:1080}];
fs.writeFileSync(path.join(outDir,'neg-blank-plan.json'),JSON.stringify(blankPlan));
ps(comparePs1,['-PlanFile',path.join(outDir,'neg-blank-plan.json'),'-ResponseFile',path.join(outDir,'neg-blank-result.json')]);
const blankRaw=JSON.parse(fs.readFileSync(path.join(outDir,'neg-blank-result.json'),'utf8'));
const blankMetric=Array.isArray(blankRaw)?blankRaw[0]:blankRaw;
const negatives=[
 {id:'IMG-NEG-01',desc:'小さいbadge色差分(60x45px)の注入',badge_px:injScan.badge_px,exposure_detected:injScan.badge_px>0,
  numeric_compare_pass:injMetric.pass,note:'数値差分が閾値内でも特徴色検出で露出を検出すること',pass:injScan.badge_px>0},
 {id:'IMG-NEG-02',desc:'blank出力(全面白)をnobadge基準と比較',changed_rate:blankMetric.metric.ChangedRate,ssim:blankMetric.metric.SSIM,
  compare_pass:blankMetric.pass,note:'blankは画像差判定で非合格になること',pass:blankMetric.pass===false},
 {id:'IMG-POS-01',desc:'正常PNG6件のbadge色スキャン',scans_pass:scans.every(s=>s.pass),pass:scans.every(s=>s.pass)}
];
const sum={run_id:runId,scans,negatives,all_pass:scans.every(s=>s.pass)&&negatives.every(n=>n.pass)};
json(path.join(outDir,'image-check-result.json'),sum);
console.log(JSON.stringify({scans_pass:scans.every(s=>s.pass),negatives:negatives.map(n=>({id:n.id,pass:n.pass}))}));
process.exit(sum.all_pass?0:1);
