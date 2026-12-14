import fs from 'node:fs';import path from 'node:path';
// Build per-source subset spec: each review file keeps only selected slides -> theme/master preserved.
const root=process.cwd();
const runId=process.argv[2]||'RUN-PoC08-20261213';
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const nameOf=p=>{
 const dir=path.basename(path.dirname(p));
 const base=path.basename(p,'.pptx');
 if(base==='source')return 'FX03';
 if(base==='updated-review-editable')return 'FX07';
 if(base==='A'||base==='B'||base==='C')return 'FX02-'+base;
 if(dir==='review-editable-001')return 'FX06-'+base.replace(/-editable.*$/,'');
 return base;
};
const bySrc=new Map();
for(const c of sel.cases){
 if(!bySrc.has(c.source_path))bySrc.set(c.source_path,[]);
 bySrc.get(c.source_path).push(c);
}
const decks=[];
for(const [src,cases] of bySrc){
 const sorted=[...cases].sort((a,b)=>a.slide_index-b.slide_index);
 const name=nameOf(src);
 decks.push({src:path.resolve(root,src),keep:sorted.map(c=>c.slide_index),out:`source-${name}.pptx`,cases:sorted.map(c=>({id:c.id,src_index:c.slide_index}))});
}
const out={runId,outDir:path.join(root,'poc/work/PoC08',runId,'review'),decks};
fs.writeFileSync(path.join(root,'poc/work/PoC08',`subset-spec-${runId}.json`),JSON.stringify(out,null,2));
console.log(JSON.stringify(decks.map(d=>({out:d.out,keep:d.keep}))));
