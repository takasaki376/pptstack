import fs from 'node:fs';
import crypto from 'node:crypto';
import {inspectTextDeck} from './pptx-text.mjs';
const phase=process.argv[2];if(!['prototype','generate'].includes(phase))throw Error('phase required');
const base='poc/runs/RUN-PoC15-20261220-001/PoC15/W02';
const attempt=process.argv.includes('--attempt')?process.argv[process.argv.indexOf('--attempt')+1]:'001';
if(!/^\d{3}$/.test(attempt))throw Error('invalid attempt');
const label=attempt==='001'?phase:`${phase}-${attempt}`;
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const spec=read(`${base}/input/${phase}.json`),result=read(`${base}/${label}/generation.json`);
const processResult=read(`${base}/${label}-process.json`);
const deck=inspectTextDeck(`${base}/${label}/source.pptx`);
const rows=spec.cases.map(c=>{
 const obs=result.observations?.find(o=>o.region_id===c.region_id);
 const slide=deck.slides.find(s=>s.index===c.slide);
 const obj=slide?.objects.find(o=>o.name===c.region_id+(c.kind==='table'?'-table':'-target'));
 const xmlText=c.kind==='table'?obj?.table?.rows[0]?.cells[0]?.txBody?.text:obj?.text_bodies[0]?.text;
 const failures=[];
 if(!obs)failures.push('observation_missing');
 else{
  if(obs.text!==c.creation_text)failures.push('COM_text_mismatch');
  if(obs.font_size!==18)failures.push('font_size');
  if(obs.space_within!==1||obs.line_rule_within!==-1)failures.push('line_spacing');
  if(obs.orientation!==c.orientation)failures.push('orientation');
  if(obs.wordwrap!==c.wordwrap)failures.push('wordwrap');
  if(c.kind!=='table'&&(Math.abs(obs.width-c.rect.width)>.02||Math.abs(obs.height-c.rect.height)>.02))failures.push('frame_size');
  if(c.kind!=='group'&&Math.abs(obs.rotation-c.rotation)>.1)failures.push('rotation');
  if(!Number.isFinite(obs.shape_id)||!Number.isFinite(obs.slide_id))failures.push('physical_ID');
 }
 if(xmlText!==c.creation_text)failures.push('XML_text_mismatch');
 return {region_id:c.region_id,case_id:c.case_id,pass:failures.length===0,failures,observed:obs,xml_text:xmlText};
});
const count=phase==='generate'?100:12;
const failures=[];
if(!result.success||!result.reopened)failures.push('generation_or_reopen_failed');
if(rows.length!==count||new Set(rows.map(r=>r.region_id)).size!==count)failures.push('region_set');
if(result.input_sha256!==hash(`${base}/input/${phase}.json`))failures.push('input_hash');
if(result.source_sha256!==hash(`${base}/${label}/source.pptx`))failures.push('saved_PPTX_hash');
if(result.baseline_sha256_after!==spec.baseline_sha256)failures.push('baseline_changed');
if(processResult.afterPids?.length!==0)failures.push('PowerPoint_process_remaining');
const pngs=[];
for(let i=1;i<=deck.slide_count;i++){
 const path=`${base}/${label}/png/slide-${String(i).padStart(3,'0')}.png`;
 const b=fs.readFileSync(path);const width=b.readUInt32BE(16),height=b.readUInt32BE(20);
 pngs.push({path,sha256:hash(path),width,height});if(width!==1920||height!==1080)failures.push('PNG_dimensions:'+i);
}
const audit={at:new Date().toISOString(),phase,count:rows.length,passed:rows.filter(r=>r.pass).length,failures,rows,pngs,slide_count:deck.slide_count,groundTruth:'not_collected',pass:failures.length===0&&rows.every(r=>r.pass)};
fs.writeFileSync(`${base}/${label}-audit.json`,JSON.stringify(audit,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({...audit,rows:rows.filter(r=>!r.pass),pngs:pngs.length},null,2));if(!audit.pass)process.exitCode=5;
