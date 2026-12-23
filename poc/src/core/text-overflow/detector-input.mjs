// Label-free detector input builder for text-overflow candidates.
// Candidates may ONLY consume this structure. Forbidden keys are rejected.
import crypto from 'node:crypto';

export const FORBIDDEN_KEYS=new Set([
 'case_id','design_intent','defect','defect_class','verdict','ground_truth',
 'major_body_missing','role','features','label','expected_class','intent'
 ]);

export function sha256Text(s){return crypto.createHash('sha256').update(s,'utf8').digest('hex')}
export function sha256Json(o){return crypto.createHash('sha256').update(JSON.stringify(o),'utf8').digest('hex')}

export function assertLabelFree(value,path='$'){
 if(value==null||typeof value!=='object')return;
 if(Array.isArray(value)){value.forEach((v,i)=>assertLabelFree(v,path+'['+i+']'));return}
 for(const k of Object.keys(value)){
  if(FORBIDDEN_KEYS.has(k))throw new Error(`label_key_forbidden:${path}.${k}`);
  assertLabelFree(value[k],path+'.'+k);
 }
}

// region: {region_id, shape_name, slide_index, creation:{...}, expect:{...}}
// xmlShape/comShape: matching observation records (may be null -> unknown markers).
export function buildDetectorRegion(region,slideIndex){
 const c=region.creation||{};
 const entry={
  region_id:region.region_id,
  slide_index:slideIndex,
  shape_address:{kind:c.kind||'textbox',name:region.shape_name||region.region_id},
  content:{
   source_text:c.text!=null?String(c.text):'',
   source_format:{
    font_name:c.font_name||null,font_size_pt:c.font_size_pt||null,
    bold:c.bold??null,italic:c.italic??null,
    paragraph:c.paragraph||null
   },
   frame_pt:c.left!=null?{left:c.left,top:c.top,width:c.width,height:c.height}:null,
   cell_address:null,
   wrap:c.wordwrap===-1?'square':(c.wordwrap===0?'none':null),
   anchor:c.anchor||null,
   orientation:c.orientation===1?'horizontal':(c.orientation===5?'vertical':null),
   reference:{spec_path:'poc/fixtures/FX08/text-cases.json',spec_entry_sha256:null}
  },
  text_roles:{
   source_text:'要求元が期待する全文（生成仕様）',
   xml_text_observed:null,
   render_text_expected:null
  },
  xml_observation_ref:null,
  com_observation_ref:null,
  png_ref:null
 };
 entry.content.source_text_sha256=sha256Text(entry.content.source_text);
 entry.content.reference.spec_entry_sha256=sha256Json({creation:c,expect:region.expect||null});
 entry.text_roles.render_text_expected=entry.content.source_text;
 return entry;
}

export function buildDetectorInput({runId,specFileHash,slideSizePt,regions}){
 const input={
  schema_version:'0.2',run_id:runId,
  input_hash:null,
  slide_size_pt:slideSizePt,
  regions:regions.map(r=>buildDetectorRegion(r.region,r.slide_index))
 };
 input.input_hash=sha256Json({run_id:runId,spec:specFileHash,regions:input.regions.map(r=>r.content.reference.spec_entry_sha256)});
 assertLabelFree(input);
 return input;
}
