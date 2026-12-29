// PoC16 human-return verification. UI screenshots are additionally reviewed by Codex.
import {inspect} from './inspect-pptx.mjs';import {zipEntries} from '../offslide-badges/zip.mjs';import {parseXmlStrict,first,findAll} from '../offslide-badges/xml.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),unique=a=>[...new Set(a.map(v=>JSON.stringify(v)))].sort();
const canonical=n=>n?{tag:n.tag,attrs:n.attrs,children:n.children.map(c=>canonical(c))}:null;
function textStyles(file,deck){const z=zipEntries(file),out=new Map();for(const s of deck.slides){const doc=parseXmlStrict(z.get(s.part).toString('utf8'));for(const sp of findAll(doc,'p:sp')){const name=first(first(sp,'p:nvSpPr'),'p:cNvPr')?.attrs.name,tx=first(sp,'p:txBody');if(!tx)continue;out.set(s.id+'|'+name,{body:canonical(first(tx,'a:bodyPr')),list:canonical(first(tx,'a:lstStyle')),paragraphStyles:unique(findAll(tx,'a:pPr').map(canonical))});}}return out;}
export function verifyReturnedReview(baselineFile,returnedFile,map){const b=inspect(baselineFile),a=inspect(returnedFile),bs=textStyles(baselineFile,b),as=textStyles(returnedFile,a),errors=[],edits=[];let shapes=0,connections=0,protectedCount=0;
 if(a.slideCount!==20||b.slideCount!==20||!same(a.slideSize,b.slideSize))errors.push('slide_set_or_size');
 for(const [i,old] of b.slides.entries()){const next=a.slides[i],r=map.find(r=>r.slide===i+1);if(!next||!r){errors.push('missing_slide_or_mapping');continue;}for(const k of ['id','physicalId','deckId'])if(!same(old[k],next[k]))errors.push('slide_identity');if(old.shapes.length!==next.shapes.length)errors.push('shape_count');
  for(const o of old.shapes){shapes++;const n=next.shapes.find(n=>n.id===o.id);if(!n){errors.push('shape_missing');continue;}const editable=r.phase==='after'&&o.id===r.editTarget;for(const k of Object.keys(o)){if(editable&&['text','fonts'].includes(k))continue;if(!same(o[k],n[k]))errors.push(o.id.endsWith('-PROT')?'protected_changed':k==='connection'?'connection_changed':'non_permitted_'+k);}
   if(!same(bs.get(old.id+'|'+o.name),as.get(next.id+'|'+n.name)))errors.push('text_body_or_paragraph_style_changed');if(o.connection)connections++;if(o.id.endsWith('-PROT'))protectedCount++;
   if(editable){if(n.text!==r.editText)errors.push('wrong_edit_text');if(!same(unique(o.fonts),unique(n.fonts)))errors.push('font_changed');edits.push({caseId:r.caseId,slide:i+1,id:o.id,text:n.text,rect:n.rect,fonts:n.fonts});}
  }
 }
 if(edits.length!==10)errors.push('edit_count');return {pass:errors.length===0,errors,slidesCompared:a.slideCount,shapesCompared:shapes,connectionsCompared:connections,protectedCompared:protectedCount,edits,baselineHash:b.sha256,returnedHash:a.sha256};
}
