import {intersects,slideRect,unionBounds} from './geometry.mjs';
// Verify badge geometry vs slide rect and body preservation on a saved PPTX.
// deck = inspectDeck() result; slideEmus = {index:[w,h]}; expected = expected.json per_case entry.
export function checkBadgeGeometry(deck,slideEmus,expectedPerCase){
 const rows=[];const violations=[];
 for(const s of deck.slides){
  const emu=slideEmus[s.index]??slideEmus[String(s.index)];if(!emu){violations.push({slide:s.index,code:'MISSING_SLIDE_SIZE'});continue}
  const rect=slideRect(emu);
  const slideTag=s.slide_tags.POC_SLIDE||null;
  const exp=expectedPerCase[slideTag];
  // find badge group: object whose POC_ID is a registered badge id
  const badge=s.objects.find(o=>!o.parent&&o.tags&&o.tags.POC_ID&&o.tags.POC_ID.startsWith('P13-BDG-'));
  if(!badge){rows.push({slide:s.index,slide_tag:slideTag,code:'BADGE_MISSING'});violations.push({slide:s.index,code:'BADGE_MISSING'});continue}
  const kids=s.objects.filter(x=>x.parent&&(x.parent||'').includes(badge.name||('#'+badge.physical_id)));
  const all=[badge,...kids];
  const union=unionBounds(all.map(x=>x.bounds).filter(Boolean));
  const hasAllBounds=all.every(x=>x.bounds);
  const inter=hasAllBounds?intersects(union,rect):null;
  const rightGap=union?union.x-rect.w:null; // EMU; badge left edge - slide right edge
  const rec={slide:s.index,slide_tag:slideTag,badge_id:badge.tags.POC_ID,badge_name:badge.name,kids:kids.length,
   union_emu:union,intersects_slide:inter,right_gap_pt:rightGap!==null?rightGap/12700:null,
   expected_badge_id:exp?exp.badge_logical_id:null,expected_slide_id:slideTag===exp?.slide_logical_id};
  rows.push(rec);
  if(badge.tags.POC_ID!==exp?.badge_logical_id)violations.push({slide:s.index,code:'BADGE_ID_MISMATCH',expected:exp?.badge_logical_id,actual:badge.tags.POC_ID});
  if(!hasAllBounds)violations.push({slide:s.index,code:'BADGE_BOUNDS_MISSING'});
  if(inter!==false)violations.push({slide:s.index,code:'BADGE_INTERSECTS_SLIDE'});
  if(!(rightGap>=12*12700))violations.push({slide:s.index,code:'BADGE_GAP_LT_12PT',gap_pt:rightGap/12700});
 }
 return {rows,violations,pass:violations.length===0};
}
// Compare two deck inspections for content preservation (text/placeholders/fixed elements), ignoring badge objects.
export function contentDiff(beforeDeck,afterDeck){
 const strip=d=>d.slides.map(s=>({slide_tag:s.slide_tags.POC_SLIDE,objects:s.objects.filter(o=>!(o.tags&&o.tags.POC_ID&&o.tags.POC_ID.startsWith('P13-BDG-'))).map(o=>({name:o.name,kind:o.kind,text:o.text,placeholder:o.placeholder,bounds:o.bounds}))}));
 const a=strip(beforeDeck),b=strip(afterDeck);
 const diffs=[];
 if(a.length!==b.length)diffs.push({code:'SLIDE_COUNT',before:a.length,after:b.length});
 for(let i=0;i<Math.min(a.length,b.length);i++){
  const sa=a[i],sb=b[i];
  if(sa.slide_tag!==sb.slide_tag)diffs.push({code:'SLIDE_TAG_MISMATCH',index:i,before:sa.slide_tag,after:sb.slide_tag});
  if(sa.objects.length!==sb.objects.length)diffs.push({code:'OBJECT_COUNT',slide:sa.slide_tag,before:sa.objects.length,after:sb.objects.length});
  for(let j=0;j<Math.min(sa.objects.length,sb.objects.length);j++){
   const x=sa.objects[j],y=sb.objects[j];
   for(const k of ['name','text'])if(x[k]!==y[k])diffs.push({code:'CONTENT_'+k.toUpperCase(),slide:sa.slide_tag,object:x.name,before:x[k],after:y[k]});
  }
 }
 return {pass:diffs.length===0,diffs};
}
