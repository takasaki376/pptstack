import fs from 'node:fs';import path from 'node:path';
import {ROOT,inside,readJson,json,sha} from '../../core/model.mjs';
// Generate build spec for build-review.ps1 from poc/expected/PoC13/case-manifest.json + expected.json
const runId=process.argv[2]||'RUN-PoC13-devin-001';
const manifest=readJson(path.join(ROOT,'poc/expected/PoC13/case-manifest.json'));
const expected=readJson(path.join(ROOT,'poc/expected/PoC13/expected.json'));
const reviewDir=path.join(ROOT,'poc/work/PoC13',runId,'review');
fs.mkdirSync(reviewDir,{recursive:true});
const sizes={};
for(const s of ['A','B','C']){
 const m=manifest.sizes[s];
 sizes[s]={src:path.basename(m.source),file:`review-${s}-editable.pptx`,nobadge:`review-${s}-nobadge.pptx`,w_pt:m.slide_pt[0],h_pt:m.slide_pt[1]};
}
const cases=manifest.cases.map(c=>{
 const e=expected.per_case[c.case_id];
 const vals=manifest.alternatives_text.values[c.size][String(c.alternative_no)];
 return {size:c.size,alt_no:c.alternative_no,case_id:c.case_id,slide_logical_id:c.slide_logical_id,badge_logical_id:c.badge_logical_id,badge_uuid:c.badge_uuid,group_id:c.group_id,badge_text:c.badge_text,title_text:e.title_text,body_lines:e.body_text};
});
const spec={fixtureDir:path.join(ROOT,'poc/fixtures/FX02'),reviewDir,sizes,cases,runId};
const specPath=path.join(reviewDir,'build-spec.json');
fs.writeFileSync(specPath,JSON.stringify(spec,null,2));
console.log(JSON.stringify({spec:specPath,cases:cases.length,sizes:Object.keys(sizes)}));
