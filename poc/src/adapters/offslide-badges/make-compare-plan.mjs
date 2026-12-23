import fs from 'node:fs';import path from 'node:path';
import {ROOT} from '../../core/model.mjs';
// usage: node make-compare-plan.mjs <run-id> <pngSubdir> <outPlan.json> <outResult.json>
const [runId,pngSub,planPath,resPath]=process.argv.slice(2);
const dir=path.join(ROOT,'poc/runs',runId,'PoC13',pngSub,'main1920');
const man=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const byId={};for(const f of man.files)byId[f.id]=f;
const plan=[];
for(const id of ['BD-A-1','BD-A-2','BD-B-1','BD-B-2','BD-C-1','BD-C-2']){
 const e=byId[id],n=byId[id+'-NB'];
 if(!e||!n)throw new Error('missing pair for '+id);
 plan.push({id,baseline:path.resolve(dir,n.id+'__w1920__r1.png'),candidate:path.resolve(dir,e.id+'__w1920__r1.png'),overlay:path.resolve(dir,id+'__diff-overlay.png'),width:e.width,height:e.height_expected});
}
fs.writeFileSync(planPath,JSON.stringify(plan,null,2));
fs.writeFileSync(resPath.replace(/\.json$/,'.plan.json'),JSON.stringify({plan_path:path.resolve(planPath),result_path:path.resolve(resPath),pairs:plan.map(p=>({id:p.id,baseline:p.baseline,candidate:p.candidate}))},null,2));
console.log(JSON.stringify({pairs:plan.length,plan:planPath}));
