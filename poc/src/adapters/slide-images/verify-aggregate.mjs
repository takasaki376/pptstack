import fs from 'node:fs';
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^﻿/,''));
const sel=rd('poc/expected/PoC08/selection.json');
const agg=rd('poc/work/PoC08/RUN-PoC08-20261213/review/aggregate-snapshot.json');
const results=[];
for(const g of agg){
 const file=g.file;
 g.slides.forEach((s,idx)=>{
  const page=idx+1;
  const cs=sel.cases.find(c=>c.review_file===file&&c.review_page===page);
  if(!cs){results.push({file,page,id:null,pass:false,reason:'no selection mapping'});return}
  const exp=cs.expected;
  const objs=s.objects||[];
  const names=objs.map(o=>o.name).sort();
  const expNames=exp.elements.map(e=>e.name).sort();
  const texts=objs.filter(o=>o.text).map(o=>o.text);
  const expTexts=exp.texts.map(t=>t.text);
  const issues=[];
  if(s.notes!==(cs.expected.notes||''))issues.push('notes mismatch: '+JSON.stringify(s.notes)+' vs '+JSON.stringify(cs.expected.notes));
  if(names.join('|')!==expNames.join('|'))issues.push('object names differ: '+names.length+' vs '+expNames.length);
  const missing=expTexts.filter(t=>!texts.includes(t));
  if(missing.length)issues.push('missing texts: '+missing.length);
  if((s.effects||[]).length!==(cs.expected.effects||[]).length)issues.push(`effects ${ (s.effects||[]).length } vs ${ (cs.expected.effects||[]).length }`);
  results.push({file,page,id:cs.id,pass:issues.length===0,issues,objects:names.length,notes:(s.notes||'').slice(0,30)});
 });
}
const bad=results.filter(r=>!r.pass);
console.log(JSON.stringify({total:results.length,pass:results.length-bad.length,fail:bad.length,bad:bad.slice(0,10)},null,1));
fs.writeFileSync('poc/work/PoC08/RUN-PoC08-20261213/review/aggregate-verify.json',JSON.stringify(results,null,2));
