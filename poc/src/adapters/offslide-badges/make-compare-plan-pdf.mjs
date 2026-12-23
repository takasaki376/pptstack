import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {ROOT} from '../../core/model.mjs';
// usage: node make-compare-plan-pdf.mjs <run-id> -> writes compare plan + hash pair report
const runId=process.argv[2]||'RUN-PoC13-devin-003';
const base=path.join(ROOT,'poc/runs',runId,'PoC13','pdf','raster');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const plan=[];const pairs=[];
for(const s of ['A','B','C'])for(const pg of [1,2]){
 const e=path.join(base,`review-${s}-editable`,`page-00${pg}.png`);
 const n=path.join(base,`review-${s}-nobadge`,`page-00${pg}.png`);
 if(!fs.existsSync(e)||!fs.existsSync(n))throw new Error('missing raster '+s+' '+pg);
 plan.push({id:`BD-${s}-${pg}`,baseline:path.resolve(n),candidate:path.resolve(e),overlay:path.join(base,`review-${s}-editable`,`page-00${pg}-diff.png`),width:2560,height:1440});
 pairs.push({id:`BD-${s}-${pg}`,editable_sha256:sha(e),nobadge_sha256:sha(n),identical:sha(e)===sha(n)});
}
const work=path.join(ROOT,'poc/work/PoC13',runId);
fs.writeFileSync(path.join(work,'compare-plan-pdf.json'),JSON.stringify(plan,null,2));
fs.writeFileSync(path.join(work,'pdf-pair-hashes.json'),JSON.stringify({run_id:runId,pairs},null,2));
console.log(JSON.stringify(pairs.map(p=>({id:p.id,identical:p.identical}))));
