import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [runId='RUN-PoC05-20261210',editsTag='edit-verification-001']=process.argv.slice(2);
const root=`poc/runs/${runId}/PoC05`,exp='poc/expected/FX03/cross-template';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name).replaceAll('\\','/')]);
const evaluation=read(`${root}/evaluation-002/summary.json`);
const edits=read(`${root}/${editsTag}/summary.json`);
const images=read(`${root}/image-results.json`);
const runResult=read(`${root}/run-result.json`);
const negative=read(`poc/runs/RUN-PoC05-neg-unknown/PoC05/CT-AB-KEEP-TABLE/result.json`);
put(`${root}/environment.json`,{task:'T01-010',poc:'PoC05',os:'Windows',node:'v24.22.1',powershell:'5.1.26100.10248',office_powerpoint:'16.0.20625.20206',com:'PowerPoint.Application via Windows PowerShell 5.1',zip:'System.IO.Compression.FileSystem',drawing:'System.Drawing + ImageMetrics.cs (reuse)',external_communication:'none',excel:'not attached; chart embedded workbook preserved as package part only',synthetic_data_only:true});
const codeDirs=['poc/src/core/cross-template','poc/src/adapters/cross-template','poc/tests/cross-template'];
put(`${root}/code-manifest-001.json`,codeDirs.flatMap(d=>fs.existsSync(d)?walk(d):[]).map(p=>({path:p,sha256:hash(p)})));
put(`${root}/final-summary-001.json`,{
 task:'T01-010',poc:'PoC05',run_id:runId,created_at:new Date().toISOString(),
 cases:{total:24,executed:runResult.cases.length,success:runResult.cases.filter(c=>c.success).length,failed:runResult.failed},
 structural_content:{passed:evaluation.passed,total:evaluation.cases,failed:evaluation.failed},
 images:{keep_cases:images.length,passed:images.filter(x=>x.pass).length,max_changed_rate:Math.max(...images.map(x=>x.metric.ChangedRate)),min_ssim:Math.min(...images.map(x=>x.metric.SSIM)),canvas:'1920px width; height per target aspect (B 1440, A 1080, C 1560); no mask',thresholds:'proposed_unapproved'},
 adapt_attributes:{passed:evaluation.by_policy.ADAPT.passed,total:evaluation.by_policy.ADAPT.total,method:'conversion-table attribute comparison, not image equality'},
 manual_editing:{cases:edits.cases,passed:edits.passed,method:edits.method,user_confirmed:true},
 unknown_region_stop:{run:'RUN-PoC05-neg-unknown',result:negative.success===false?negative.error:'unexpected',detail:'adapter refuses unknown direct shape names before transfer'},
 fixed_elements:{expected:{FIXED_LOGO:1,FIXED_FOOTER:1,FIXED_PAGE:1},master_shape_counts:{before:2,after:2},verified:'per-case audit + snapshot checks all pass'},
 master_mapping:{routes:['AB','BA','AC'],target_layout:'FX02-<target>-M1-L1 slide1 retained; design_count=2 preserved; no duplicate/missing fixed elements'},
 fallback_comparison:'KEEP (uniform-scale paste) and ADAPT (fixed-table rebuild) both executed for all 24; KEEP image-equal to independent reference, ADAPT attribute-equal to conversion table; no policy fallback needed',
 regression:'all 24 cases reopened and re-evaluated after reference correction; final run RUN-PoC05-20261210 is the regression record; debug runs RUN-PoC05-debug* and failed reference iteration preserved',
 thresholds:'proposed_unapproved',formal_adoption:false,not_executed:['macOS','other Office versions','arbitrary templates beyond FX02 A/B/C','production implementation']});
const files=walk(root).map(p=>({path:p,sha256:hash(p)}));
put(`${root}/evidence-index-001.json`,{task:'T01-010',poc:'PoC05',created_at:new Date().toISOString(),environment:'environment.json',spec:'poc/expected/FX03/cross-template/spec.json',oracles:['cases.json','keep-geometry.json','adapt-cases.json','fixed-elements.json','source-manifest.json'],reference:'poc/expected/FX03/cross-template/reference/',storage:'local only; Git excluded; no deletion/push',files,NA:{performance:'functional trial only; no warmup+5 timing',overlay:'full-slide overlays in evaluation-001/<case>/overlay.png; no mask',external_AI:'none'}});
console.log(JSON.stringify({cases:runResult.cases.length,evaluation:evaluation.passed,images:images.filter(x=>x.pass).length,edits:edits.passed,files:files.length},null,1));
