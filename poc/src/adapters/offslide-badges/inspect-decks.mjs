import fs from 'node:fs';import path from 'node:path';
import {ROOT,json,sha,readJson} from '../../core/model.mjs';
import {inspectDeck} from '../../core/offslide-badges/pptx.mjs';
import {checkBadgeGeometry} from '../../core/offslide-badges/verify.mjs';
// usage: node inspect-decks.mjs <reviewDir> <outJson> [glob-substr]
const [dir,outPath,filter]=process.argv.slice(2);
const manifest=readJson(path.join(ROOT,'poc/expected/PoC13/case-manifest.json'));
const expected=readJson(path.join(ROOT,'poc/expected/PoC13/expected.json'));
const slideEmus={};for(const s of ['A','B','C'])slideEmus[s]=manifest.sizes[s].slide_emu;
const expByTag={};for(const [cid,e] of Object.entries(expected.per_case))expByTag[e.slide_logical_id]=e;
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.pptx')&&(!filter||f.includes(filter)));
const decks={};const geo={};
for(const f of files.sort()){
 const p=path.join(dir,f);
 const d=inspectDeck(p);
 decks[f]={sha256:sha(p),slide_count:d.slide_count,slides:d.slides.map(s=>({index:s.index,slideN:s.slideN,slide_tags:s.slide_tags,objects:s.objects.map(o=>({name:o.name,kind:o.kind,parent:o.parent,physical_id:o.physical_id,tags:o.tags,text:o.text,bounds:o.bounds,has_rotation:o.has_rotation,placeholder:o.placeholder}))}))};
 // map index->size for geometry check
 const size=f.match(/review-([ABC])/)?.[1];
 if(size&&f.includes('editable')){
  const emuMap={};d.slides.forEach((s,i)=>emuMap[i+1]=slideEmus[size]);
  const g=checkBadgeGeometry(d,emuMap,expByTag);
  geo[f]=g;
 }
}
json(outPath,{decks,geometry:geo});
console.log(JSON.stringify({files:files.length,geometry:Object.fromEntries(Object.entries(geo).map(([k,v])=>[k,{pass:v.pass,violations:v.violations.length}]))}));
