import fs from 'node:fs';import path from 'node:path';
// Update selection.json review_file/review_page to per-source subset packaging (theme-faithful).
// Records old->new mapping in review-mapping.json. Oracle content (expected/outputs) unchanged.
const root=process.cwd();
const selPath='poc/expected/PoC08/selection.json';
const sel=JSON.parse(fs.readFileSync(selPath,'utf8'));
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
for(const c of sel.cases){if(!bySrc.has(c.source_path))bySrc.set(c.source_path,[]);bySrc.get(c.source_path).push(c)}
const mapping=[];
for(const [src,cases] of bySrc){
 const sorted=[...cases].sort((a,b)=>a.slide_index-b.slide_index);
 const file=`source-${nameOf(src)}.pptx`;
 sorted.forEach((c,i)=>{
  mapping.push({id:c.id,old_file:c.review_file,old_page:c.review_page,new_file:file,new_page:i+1,src_index:c.slide_index});
  c.review_file=file;c.review_page=i+1;
 });
}
sel.review_packaging={version:'0.3',note:'v0.2 grouped by slide size into 3 decks via Slides.Paste; destination Office theme accent1=156082 overwrote source accent1=1769AA for FX02/FX03/FX06 slides (user-reported color diff on IMG09). v0.3 uses per-source subset copies preserving each deck theme/master. Oracle content unchanged.'};
fs.writeFileSync(selPath,JSON.stringify(sel,null,2));
fs.writeFileSync('poc/expected/PoC08/review-mapping.json',JSON.stringify({reason:'theme-faithful per-source subset packaging; see selection.json review_packaging',mapping},null,2));
console.log(JSON.stringify(mapping.map(m=>`${m.id}:${m.old_file}p${m.old_page}->${m.new_file}p${m.new_page}`)));
