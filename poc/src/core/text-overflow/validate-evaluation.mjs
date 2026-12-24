import fs from 'node:fs';import crypto from 'node:crypto';import {inspectTextDeck} from './pptx-text.mjs';import {assertLabelFree} from './detector-input.mjs';import {confusion} from './candidates.mjs';
export const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const fail=m=>{throw Error(m)};const read=(p,reason)=>{if(!fs.existsSync(p))fail(reason);try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch{fail('parse_exception')}};
function set100(rows,ids,reason){if(!Array.isArray(rows)||rows.length!==100)fail(reason+'_count');const s=new Set(rows.map(r=>r.region_id));if(s.size!==100)fail(reason+'_duplicate');if([...s].some(id=>!ids.has(id)))fail(reason+'_unknown_ID')}
export function validateEvaluation(bundle){
 const input=read(bundle.input,'input_missing');assertLabelFree(input);const ids=new Set(input.regions.map(r=>r.region_id));if(ids.size!==100)fail('input_ID_set');
 if(!fs.existsSync(bundle.source)||hash(bundle.source)!==input.source_sha256)fail('source_hash_or_path');const proof=read(bundle.sourceProof,'source_proof_missing');if(!proof.success||!proof.reopened)fail('save_reopen_failed');if(proof.saved_sha256!==input.source_sha256)fail('source_proof_hash');
 let deck;try{deck=inspectTextDeck(bundle.source)}catch{fail('PPTX_parse_exception')}
 for(const r of input.regions){const s=deck.slides.find(s=>Number(s.slide_id)===Number(r.slide_id));const o=s?.objects.find(o=>o.name===(r.kind==='table'?r.parent_name:r.target_name));if(o?.physical_id!==r.physical_id)fail('source_target_ID');const text=r.kind==='table'?o?.table?.rows[0]?.cells[0]?.txBody?.text:o?.text_bodies[0]?.text;if(text!==r.xml_text)fail('source_text_mismatch')}
 const gt=read(bundle.truth,'human_truth_missing');set100(gt.rows,ids,'truth');if(gt.source_sha256!==input.source_sha256)fail('truth_wrong_source');if(gt.rows.some(r=>!['normal','defective'].includes(r.verdict)||typeof r.major_body_missing!=='boolean'))fail('human_truth_unconfirmed');if(gt.rows.filter(r=>r.verdict==='defective').length!==50||gt.rows.filter(r=>r.verdict==='normal').length!==50)fail('truth_50_50');
 const generation=read(bundle.imageGeneration,'image_generation_missing');if(!generation.success||!generation.reopened)fail('image_save_reopen_failed');if(generation.source_sha256_before!==input.source_sha256||generation.source_sha256_after!==input.source_sha256)fail('image_wrong_source');
 for(const row of generation.rows){if(!fs.existsSync(row.png))fail('required_image_missing');if(hash(row.png)!==row.png_sha256)fail('image_hash');const b=fs.readFileSync(row.png);if(b.readUInt32BE(16)!==1920||b.readUInt32BE(20)!==1080)fail('image_dimensions')}
 if(generation.rows.length!==200||new Set(generation.rows.map(r=>r.region_id+'/'+r.variant)).size!==200)fail('image_pair_ID_set');
 const summaries={};for(const p of bundle.results){const v=read(p,'result_missing');set100(v.rows,ids,'result');if(v.run_id!==input.run_id)fail('wrong_run');if(v.source_sha256!==input.source_sha256||v.input_sha256!==hash(bundle.input))fail('stale_pass_or_input_hash');if(v.code_sha256!==hash('poc/src/core/text-overflow/candidates.mjs'))fail('code_version');
  for(const row of v.rows){const r=input.regions.find(r=>r.region_id===row.region_id);if(row.observations?.text_equal!==undefined&&row.observations.text_equal!==(r.source_text===r.xml_text))fail('result_case_mixup');if(row.actual_png){const a=generation.rows.find(x=>x.region_id===r.region_id&&x.variant==='actual'),b=generation.rows.find(x=>x.region_id===r.region_id&&x.variant==='reference');if(row.actual_png!==a?.png||row.reference_png!==b?.png)fail('result_case_mixup')}}
  summaries[v.candidate]=confusion(v.rows,gt.rows);
 }
 if(new Set(Object.keys(summaries)).size!==3)fail('three_candidates_required');return {pass:true,count:100,summaries};
}
