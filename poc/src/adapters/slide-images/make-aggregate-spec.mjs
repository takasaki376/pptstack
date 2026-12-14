import fs from 'node:fs';import path from 'node:path';
const root=process.cwd();
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const groups=new Map();
for(const c of sel.cases){
 const key=c.slide_size_pt.join('x');
 if(!groups.has(key))groups.set(key,{size_pt:c.slide_size_pt,file:c.review_file,items:[]});
 groups.get(key).items.push({id:c.id,source_pptx:path.resolve(root,c.source_path),slide_index:c.slide_index});
}
const runId=process.argv[2]||'RUN-PoC08-20261213';
const out={runId,outDir:path.join(root,'poc/work/PoC08',runId,'review'),groups:[...groups.values()].map(g=>({...g}))};
fs.writeFileSync(path.join(root,'poc/work/PoC08',`aggregate-spec-${runId}.json`),JSON.stringify(out,null,2));
console.log(JSON.stringify(out.groups.map(g=>({file:g.file,size:g.size_pt,n:g.items.length}))));
