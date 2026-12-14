import fs from 'node:fs';import path from 'node:path';
const root=process.cwd();
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const runId=process.argv[2]||'RUN-PoC08-20261213';
const groups=new Map();
for(const c of sel.cases){
 const key=c.review_file;
 if(!groups.has(key))groups.set(key,{file:key.replace('source','image-editable'),size_pt:c.slide_size_pt,items:[]});
 const png=path.join(root,'poc/runs',runId,'PoC08/exports/rep1',`${c.id}__main1920__r1.png`);
 groups.get(key).items.push({id:c.id,page:c.review_page,png,picture_name:c.picture_name});
}
const out={runId,reviewDir:path.join(root,'poc/work/PoC08',runId,'review'),groups:[...groups.values()].map(g=>({...g}))};
fs.writeFileSync(path.join(root,'poc/work/PoC08',`transfer-spec-${runId}.json`),JSON.stringify(out,null,2));
console.log(JSON.stringify(out.groups.map(g=>({file:g.file,n:g.items.length}))));
