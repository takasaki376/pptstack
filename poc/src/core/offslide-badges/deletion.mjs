import {unionBounds} from './geometry.mjs';
// Deletion trial verification: before/after deck inspections, design JSON/MD,
// completion report. Identity by logical IDs, not page numbers.
export function badgeIdsOf(deck){
 const ids=[];
 for(const s of deck.slides)for(const o of s.objects)
  if(!o.parent&&o.tags&&o.tags.POC_ID&&o.tags.POC_ID.startsWith('P13-BDG-'))ids.push(o.tags.POC_ID);
 return ids.sort();
}
export function slideTagsOf(deck){return deck.slides.map(s=>s.slide_tags.POC_SLIDE||null)}
// expected: {delete_badge_id, survive_badge_id, group_id}
export function verifyDeletion(beforeDeck,afterDeck,expected){
 const problems=[];
 const bSlides=beforeDeck.slides.length,aSlides=afterDeck.slides.length;
 if(bSlides!==2||aSlides!==1)problems.push({code:'SLIDE_COUNT',before:bSlides,after:aSlides,expected:'2->1'});
 const bIds=badgeIdsOf(beforeDeck),aIds=badgeIdsOf(afterDeck);
 const wantBefore=[expected.delete_badge_id,expected.survive_badge_id].sort();
 if(JSON.stringify(bIds)!==JSON.stringify(wantBefore))problems.push({code:'BEFORE_IDS',actual:bIds});
 if(JSON.stringify(aIds)!==JSON.stringify([expected.survive_badge_id]))problems.push({code:'AFTER_IDS',actual:aIds,expected:[expected.survive_badge_id]});
 if(aIds.includes(expected.delete_badge_id))problems.push({code:'DELETED_STILL_PRESENT',id:expected.delete_badge_id});
 // surviving badge must keep its own text/id; no rename to 案1
 const survSlide=afterDeck.slides[0];
 const badgeObj=survSlide.objects.find(o=>!o.parent&&o.tags&&o.tags.POC_ID===expected.survive_badge_id);
 if(!badgeObj)problems.push({code:'SURVIVOR_BADGE_MISSING'});
 else{
  const labelObj=survSlide.objects.find(x=>x.parent&&(x.parent||'').includes(badgeObj.name||('#'+badgeObj.physical_id))&&/LABEL/.test(x.name||''));
  const label=labelObj?(labelObj.text||''):null;
  if(expected.survive_alt){
   if(label===null||label==='')problems.push({code:'SURVIVOR_LABEL_MISSING',badge_id:expected.survive_badge_id});
   else if(!label.includes(expected.survive_alt))problems.push({code:'SURVIVOR_RENAMED',label});
  }
 }
 // group state in design/report checked separately by syncDesignReport
 return {pass:problems.length===0,problems,before_ids:bIds,after_ids:aIds,slides:{before:bSlides,after:aSlides}};
}
// design JSON shape: {deck, group_id, alternatives:[{badge_id,slide_tag,alt_no,status:'active'|'deleted',history:[...]}], group_state}
export function syncDesignReport(design,report,deckAfter,expected){
 const problems=[];
 const activeDesign=(design.alternatives||[]).filter(a=>a.status==='active').map(a=>a.badge_id).sort();
 const activeDeck=badgeIdsOf(deckAfter);
 const activeReport=(report.active_alternatives||[]).map(a=>a.badge_id??a).sort();
 const want=[expected.survive_badge_id];
 if(JSON.stringify(activeDesign)!==JSON.stringify(want))problems.push({code:'DESIGN_ACTIVE_MISMATCH',design:activeDesign,want});
 if(JSON.stringify(activeDeck)!==JSON.stringify(want))problems.push({code:'DECK_ACTIVE_MISMATCH',deck:activeDeck,want});
 if(JSON.stringify(activeReport)!==JSON.stringify(want))problems.push({code:'REPORT_ACTIVE_MISMATCH',report:activeReport,want});
 const del=(design.alternatives||[]).find(a=>a.badge_id===expected.delete_badge_id);
 if(!del||del.status!=='deleted')problems.push({code:'DELETED_NOT_RECORDED',id:expected.delete_badge_id});
 else if(!(del.history||[]).length)problems.push({code:'DELETED_HISTORY_EMPTY',id:expected.delete_badge_id});
 if(design.group_state!=='one_alternative_remaining')problems.push({code:'GROUP_STATE',actual:design.group_state});
 if(design.group_meaning&&design.group_meaning!=='deletion_only_not_user_selection')problems.push({code:'GROUP_MEANING'});
 // stale run mixing: design must reference this deck file hash
 if(expected.deck_sha256&&design.source_sha256!==expected.deck_sha256)problems.push({code:'SOURCE_HASH_MISMATCH',design:design.source_sha256,want:expected.deck_sha256});
 return {pass:problems.length===0,problems};
}
