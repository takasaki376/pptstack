import fs from 'node:fs';
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const decks={};
for(const c of sel.cases){
 (decks[c.source_path]=decks[c.source_path]||{pptx:c.source_path,slides:[]}).slides.push({id:c.id,index:c.slide_index,aspect:+c.aspect});
}
const out=Object.entries(decks).map(([k,v])=>({key:k.split('/').pop().replace('.pptx',''),pptx:k,slides:v.slides}));
fs.writeFileSync('poc/work/PoC08/survey/capture-decks.json',JSON.stringify(out,null,2));
console.log(out.map(d=>d.key+':'+d.slides.length).join(' '));
