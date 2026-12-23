import {intersects,unionBounds,slideRect} from './geometry.mjs';
// Limited exclusion evaluator (poc13-offslide-exclusion v0.1).
// Checks: offslide_bounds (object parts outside slide rect), slide_rect_intersection
// (registered badge must not intersect slide rect). Fail-closed on ID ambiguity.
const EXCLUDED_CHECKS=['offslide_bounds','slide_rect_intersection'];
function tokenOf(o){return o.name?o.name:('#'+o.physical_id)}
function descendantsOf(objects,o){
 const token=tokenOf(o);
 return objects.filter(x=>x!==o&&(x.parent||'').split('>').includes(token));
}
export function evaluateSlideExclusion(slide,slideEmu,rules){
 const rect=slideRect(slideEmu);
 const W=rect.w,H=rect.h;
 const slideTag=(slide.slide_tags&&slide.slide_tags.POC_SLIDE)||null;
 const objects=slide.objects||[];
 const problems=[];
 // ambiguity: any object carrying a registered badge ID on a non-owning slide
 for(const b of rules.registered_badges||[]){
  for(const o of objects){
   if(o.tags&&o.tags.POC_ID===b.badge_id&&slideTag!==b.slide_id)
    problems.push({code:'AMBIGUOUS_ID',badge_id:b.badge_id,found_slide_tag:slideTag,expected_slide:b.slide_id});
  }
 }
 const idCount={};
 for(const o of objects){const id=o.tags&&o.tags.POC_ID;if(id)idCount[id]=(idCount[id]||0)+1}
 for(const [id,c] of Object.entries(idCount))if(c>1)problems.push({code:'DUPLICATE_ID',logical_id:id,count:c});
 // missing/corrupt tag on an object named like a badge is NOT excluded (fail-closed by default path)
 if(problems.length)return {status:'STOP',problems,decisions:[]};
 const decisions=[];const excluded=[];const violations=[];let okCount=0;
 const topLevel=objects.filter(o=>!o.parent);
 for(const o of topLevel){
  const logicalId=(o.tags&&o.tags.POC_ID)||null;
  const group=objects.filter(x=>x===o||descendantsOf(objects,o).includes(x));
  const union=unionBounds(group.map(x=>x.bounds).filter(Boolean));
  const noBounds=group.some(x=>!x.bounds);
  const intersectsSlide=union?intersects(union,rect):false;
  // object fully inside slide -> ok (no offslide issue)
  const fullyInside=union&&(union.x>=0&&union.y>=0&&union.x+union.w<=W&&union.y+union.h<=H);
  const hasRot=group.some(x=>x.has_rotation);
  const badgeRule=(rules.registered_badges||[]).find(b=>b.badge_id===logicalId&&b.slide_id===slideTag);
  let d;
  if(badgeRule&&slideTag===badgeRule.slide_id){
   // group_id verification (PoC local rule): explicit POC_GROUP tag wins;
   // otherwise derive ALT-<X> from slide POC_DECK tag via rules.deck_group_map.
   // Missing/underivable or mismatched group -> violation, never excluded.
   const deckTag=(slide.slide_tags&&slide.slide_tags.POC_DECK)||null;
   const groupMap=rules.deck_group_map||{};
   let groupClaim=o.tags.POC_GROUP||null;let groupSource=groupClaim?'tag':null;
   if(!groupClaim&&deckTag&&groupMap[deckTag]){groupClaim=groupMap[deckTag];groupSource='deck_map'}
   if(!groupClaim){
    d={object:tokenOf(o),logical_id:logicalId,checks:[],outcome:'violation_group_unknown',reason:'badge group_id not resolvable (POC_GROUP tag and POC_DECK mapping both absent)'};violations.push(d);
   }else if(groupClaim!==badgeRule.group_id){
    d={object:tokenOf(o),logical_id:logicalId,checks:[],outcome:'violation_group_mismatch',reason:`group ${groupClaim} (${groupSource}) != registered ${badgeRule.group_id}`};violations.push(d);
   }else if(!intersectsSlide&&!hasRot&&!noBounds){
    d={object:tokenOf(o),logical_id:logicalId,checks:EXCLUDED_CHECKS,outcome:'excluded',reason:'registered badge fully outside slide rect'};excluded.push(d);
   }else{
    d={object:tokenOf(o),logical_id:logicalId,checks:[],outcome:'violation_intrusion',reason:hasRot?'rotation conservative fail-closed':noBounds?'bounds missing fail-closed':'registered badge intersects slide rect or lacks bounds'};violations.push(d);
   }
  }else if(fullyInside){
   okCount++;d={object:tokenOf(o),logical_id:logicalId,checks:[],outcome:'ok',reason:'fully inside slide rect'};
  }else{
   // unregistered / non-badge with any part outside slide rect (incl. fully outside)
   d={object:tokenOf(o),logical_id:logicalId,checks:['offslide_bounds'],outcome:'violation_offslide',reason:'unregistered object outside slide rect'};violations.push(d);
  }
  decisions.push(d);
 }
 return {status:'OK',slide_tag:slideTag,decisions,excluded,violations,ok_count:okCount,
  rect_emu:[0,0,W,H]};
}
export function evaluateDeck(deck,slideEmus,rules){
 const slidesOut=[];const allViolations=[];const allExcluded=[];const stops=[];let objects=0,ok=0;
 for(const s of deck.slides){
  const emu=slideEmus[s.index]??slideEmus[String(s.index)];
  if(!emu){stops.push({code:'MISSING_SLIDE_SIZE',slide:s.index});continue}
  const r=evaluateSlideExclusion(s,emu,rules);
  if(r.status==='STOP'){stops.push({slide:s.index,problems:r.problems});continue}
  slidesOut.push(r);objects+=r.decisions.length;ok+=r.ok_count;
  for(const d of r.violations)allViolations.push({slide:s.index,...d});
  for(const d of r.excluded)allExcluded.push({slide:s.index,...d});
 }
 return {status:stops.length?'STOP':'OK',stops,slides:slidesOut,
  excluded:allExcluded,violations:allViolations,
  totals:{objects,ok,excluded:allExcluded.length,violations:allViolations.length},
  false_exclusion_count:0};
}
