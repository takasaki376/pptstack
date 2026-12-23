#!/usr/bin/env node
// verify-smoke.mjs --expected <smoke-expected.json> --run <PoC15 run dir> --out <smoke-result.json>
// Compares REAL saved artifacts (pptx/xml/com/png) against fixed expectations.
// Never derives expectations from outputs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {isSingleLineSpacing} from './pptx-text.mjs';

const args=process.argv.slice(2);
function arg(name){const i=args.indexOf(name);return i>=0?args[i+1]:null}
const expectedPath=arg('--expected'),runDir=arg('--run'),outPath=arg('--out');
if(!expectedPath||!runDir||!outPath){console.error('usage: verify-smoke.mjs --expected <json> --run <dir> --out <json>');process.exit(2)}

const sha256=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const readJson=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return {__parse_error:String(e&&e.message||e)}}};
const norm=s=>String(s??'').replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/[\x0b\x0c]/g,'\n');
const near=(a,b,t)=>typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=t;
const num=v=>typeof v==='number'&&!Number.isNaN(v)?v:(typeof v==='string'&&v.startsWith('ERR:')?null:(v==null?null:Number(v)));

const spec=JSON.parse(fs.readFileSync(expectedPath,'utf8'));
const tol=spec.tolerances;
const result={schema_version:'0.1',kind:'smoke-result',generated_at:new Date().toISOString(),expected_file:expectedPath,run_dir:runDir,cases:{},overall:{com_xml:'unknown',image_capability:'unknown'}};

function check(caseChecks,name,pass,detail){caseChecks.push({name,pass:!!pass,detail:detail??null})}

for(const c of spec.cases){
 const dir=path.join(runDir,c.run_dir);
 const checks=[];
 const gen=readJson(path.join(dir,'generate-result.json'));
 const lease=readJson(path.join(dir,'process-lease.json'));
 const cleanup=readJson(path.join(dir,'cleanup-result.json'));
 const snap=readJson(path.join(dir,'reopen-snapshot.json'));
 const com=readJson(path.join(dir,'com-observations.json'));
 const xml=readJson(path.join(dir,'xml-observations.json'));
 const pngInfo=readJson(path.join(dir,'png-info.json'));
 const finalProcess=readJson(path.join(dir,'process-final.json'));
 const pptxPath=path.join(dir,c.pptx_file);
 const pngPath=path.join(dir,c.png_file);

 // --- file existence / hashes ---
 check(checks,'file.pptx_exists',fs.existsSync(pptxPath),pptxPath);
 check(checks,'file.png_exists',fs.existsSync(pngPath),pngPath);
 check(checks,'gen.success',gen.success===true,gen.error||null);
 check(checks,'gen.reopen_succeeded',gen.reopen_succeeded===true,null);
 check(checks,'gen.slide_count',gen.slide_count===1,gen.slide_count);
 if(fs.existsSync(pptxPath)&&gen.output_sha256){
  const h=sha256(pptxPath);
  check(checks,'file.pptx_sha256_matches_generate',h===gen.output_sha256,{actual:h,expected:gen.output_sha256});
  check(checks,'com.input_hash_matches_pptx',com.input_sha256===h,{actual:com.input_sha256,expected:h});
  check(checks,'xml.input_hash_matches_pptx',xml.input_sha256===h,{actual:xml.input_sha256,expected:h});
 }
 const baselineAbs=path.resolve(process.cwd(),spec.baseline.path);
 if(fs.existsSync(baselineAbs)){
  check(checks,'baseline.hash_unchanged',sha256(baselineAbs)===spec.baseline.sha256,spec.baseline.sha256);
 }else{check(checks,'baseline.hash_unchanged',false,'baseline_missing')}

 // --- process ownership / cleanup ---
 check(checks,'process.before_empty',Array.isArray(gen.before_powerpoint_pids)&&gen.before_powerpoint_pids.length===0,gen.before_powerpoint_pids);
 check(checks,'process.lease_owned_single',lease.owned===true&&Array.isArray(lease.created_pids)&&lease.created_pids.length===1,{owned:lease.owned,created:lease.created_pids});
 check(checks,'process.after_empty',finalProcess.after_generate?.length===0&&finalProcess.after_inspect?.length===0,finalProcess);
 check(checks,'process.cleanup_quit',gen.cleanup==='quit_owned_empty_application'&&cleanup.cleanup==='quit_owned_empty_application',{gen:gen.cleanup,cleanup:cleanup.cleanup});
 check(checks,'gen.display_alerts_readback_1',num(gen.display_alerts_readback)===1,gen.display_alerts_readback);

 // --- snapshot context ---
 const slide0=snap.slides&&snap.slides[0];
 check(checks,'snap.slide_count',snap.slide_count===1&&slide0&&slide0.shape_count===c.context_expect.shape_count,{slide_count:snap.slide_count,shape_count:slide0&&slide0.shape_count});
 const snapTexts=(slide0?.shapes||[]).map(s=>norm(s.text)).filter(Boolean);
 for(const t of c.context_expect.placeholder_texts){
  check(checks,'snap.context_text:'+t,snapTexts.includes(norm(t)),null);
 }

 // --- xml observations ---
 const xmlSlide=xml.slides&&xml.slides[0];
 check(checks,'xml.slide_size',xml.slide_size_emu&&near(xml.slide_size_emu.cx_pt,spec.slide_size_pt.width,0.01)&&near(xml.slide_size_emu.cy_pt,spec.slide_size_pt.height,0.01),xml.slide_size_emu);
 const xmlRegionResults=[];
 for(const region of c.regions){
  const shape=(xmlSlide?.objects||[]).find(o=>o.name===region.shape_name);
  const rchecks=[];
  check(rchecks,'xml.shape_found',!!shape,region.shape_name);
  if(shape){
   const tb=(shape.text_bodies||[])[0];
   check(rchecks,'xml.text_exact',tb?norm(tb.text)===norm(region.creation.text):false,{actual:tb?tb.text:null,expected:region.creation.text});
   const bp=shape.bounds_pt;
   check(rchecks,'xml.bounds_pt_match',bp&&near(bp.x,region.creation.left,tol.geometry_pt)&&near(bp.y,region.creation.top,tol.geometry_pt)&&near(bp.w,region.creation.width,tol.geometry_pt)&&near(bp.h,region.creation.height,tol.geometry_pt),bp);
   if(tb){
    check(rchecks,'xml.wrap_ok',tb.wrap==null||tb.wrap==='square',tb.wrap);
    check(rchecks,'xml.anchor_ok',tb.anchor==null||tb.anchor==='t',tb.anchor);
    check(rchecks,'xml.vert_ok',tb.vert==null||tb.vert==='horz',tb.vert);
    const ins=tb.insets_pt||{};
    const m=region.creation.margins_pt;
    check(rchecks,'xml.insets_match',near(ins.left,m.left,tol.geometry_pt)&&near(ins.top,m.top,tol.geometry_pt)&&near(ins.right,m.right,tol.geometry_pt)&&near(ins.bottom,m.bottom,tol.geometry_pt),ins);
    // font: every text-bearing run effective size == expected, typeface Yu Gothic present
    const expSize=spec.font.size_pt;const badSizes=[];const faces=new Set();let runs=0;
    for(const p of tb.paragraphs||[]){
     for(const run of p.runs||[]){
      if(run.break)continue;
      if(!String(run.text||'').trim())continue;
      runs++;
      const eff=run.effective_size_pt??run.size_pt??tb.default_size_pt;
      if(eff!==expSize)badSizes.push({text:run.text,size:eff});
      const tf=run.typefaces||{};for(const v of [tf.latin,tf.ea,tf.cs])if(v)faces.add(v);
     }
    }
    check(rchecks,'xml.font_size_all_18',runs>0&&badSizes.length===0,{runs,badSizes:badSizes.slice(0,3)});
    check(rchecks,'xml.font_yugothic_present',[...faces].some(f=>String(f).includes('Yu Gothic')),[...faces]);
    check(rchecks,'xml.line_spacing_one',tb.paragraphs?.every(isSingleLineSpacing),tb.paragraphs?.map(p=>p.effective_line_spacing??p.line_spacing));
    check(rchecks,'xml.autofit_recorded',tb.autofit===null||typeof tb.autofit==='string',tb.autofit);
   }
  }
  xmlRegionResults.push({region_id:region.region_id,checks:rchecks});
  for(const rc of rchecks)check(checks,'xml.'+region.shape_name+'.'+rc.name,rc.pass,rc.detail);
 }

 // --- com observations ---
 const comSlide=com.slides&&com.slides[0];
 check(checks,'com.slide_count',com.slide_count===1,com.slide_count);
 check(checks,'com.slide_size',near(num(comSlide&&comSlide.slide_width),spec.slide_size_pt.width,0.5)&&near(num(comSlide&&comSlide.slide_height),spec.slide_size_pt.height,0.5),{w:comSlide&&comSlide.slide_width,h:comSlide&&comSlide.slide_height});
 for(const region of c.regions){
  const shape=(comSlide?.shapes||[]).find(s=>s.name===region.shape_name);
  const rchecks=[];
  check(rchecks,'com.shape_found',!!shape,region.shape_name);
  if(shape){
   check(rchecks,'com.text_exact',norm(shape.text)===norm(region.creation.text),{actual:shape.text});
   const b=shape.bound||{};
   const bl=num(b.BoundLeft),bt=num(b.BoundTop),bw=num(b.BoundWidth),bh=num(b.BoundHeight);
   check(rchecks,'com.bound_numeric',bl!=null&&bt!=null&&bw!=null&&bh!=null,b);
   const fi=region.expect.frame_inner_pt;
   const insideSlide=bl!=null&&bt!=null&&bw!=null&&bh!=null&&bl>=-tol.bounds_pt&&bt>=-tol.bounds_pt&&(bl+bw)<=spec.slide_size_pt.width+tol.bounds_pt&&(bt+bh)<=spec.slide_size_pt.height+tol.bounds_pt;
   const insideFrame=bl!=null&&bt!=null&&bw!=null&&bh!=null&&bl>=fi.left-tol.bounds_pt&&bt>=fi.top-tol.bounds_pt&&(bl+bw)<=fi.right+tol.bounds_pt&&(bt+bh)<=fi.bottom+tol.bounds_pt;
   if(region.expect.bound_rule==='inside_frame_inner_and_slide'){
    check(rchecks,'com.bound_inside_frame_inner',insideFrame,{bound:{bl,bt,bw,bh},frame_inner:fi});
    check(rchecks,'com.bound_inside_slide',insideSlide,null);
   }else if(region.expect.bound_rule==='frame_inner_bottom_overflow_and_inside_slide'){
    const overflow=bt!=null&&bh!=null?(bt+bh)-fi.bottom:null;
    check(rchecks,'com.frame_inner_bottom_overflow',overflow!=null&&overflow>region.expect.overflow_min_pt,{overflow_pt:overflow,bound:{bl,bt,bw,bh},frame_inner_bottom:fi.bottom});
    check(rchecks,'com.bound_inside_slide',insideSlide,null);
   }else{check(rchecks,'com.bound_rule_known',false,region.expect.bound_rule)}
   const f=shape.font||{};
   check(rchecks,'com.font_size_18',num(f.Size)===spec.font.size_pt,f);
   const names=[f.Name,f.NameAscii,f.NameFarEast,f.NameOther,f.NameComplexScript].filter(v=>typeof v==='string'&&!v.startsWith('ERR:'));
   check(rchecks,'com.font_yugothic_present',names.some(n=>n.includes('Yu Gothic')),{names});
   const fr=shape.frame||{};
   check(rchecks,'com.wordwrap_-1',num(fr.WordWrap)===-1,fr.WordWrap);
   check(rchecks,'com.autosize_0',num(fr.AutoSize)===0,fr.AutoSize);
   check(rchecks,'com.orientation_1',num(fr.Orientation)===1,fr.Orientation);
   check(rchecks,'com.vertical_anchor_1',num(fr.VerticalAnchor)===1,fr.VerticalAnchor);
   check(rchecks,'com.margins_4',near(num(fr.MarginLeft),4,0.001)&&near(num(fr.MarginRight),4,0.001)&&near(num(fr.MarginTop),4,0.001)&&near(num(fr.MarginBottom),4,0.001),{l:fr.MarginLeft,r:fr.MarginRight,t:fr.MarginTop,b:fr.MarginBottom});
   const p=shape.paragraph||{};
   check(rchecks,'com.paragraph_fields',num(p.Alignment)===1&&near(num(p.SpaceWithin),1.0,0.0001)&&num(p.LineRuleWithin)===-1&&num(p.SpaceBefore)===0&&num(p.SpaceAfter)===0,p);
  }
  for(const rc of rchecks)check(checks,'com.'+region.shape_name+'.'+rc.name,rc.pass,rc.detail);
 }

 // --- png ---
 if(fs.existsSync(pngPath)&&pngInfo&&pngInfo.stats){
  const st=pngInfo.stats;
  check(checks,'png.dimensions',st.width===spec.png.width&&st.height===spec.png.height,st);
  check(checks,'png.sha256_matches_info',pngInfo.sha256===gen.png_sha256,{info:pngInfo.sha256,gen:gen.png_sha256});
  const bytes=fs.readFileSync(pngPath);
  check(checks,'png.actual_bytes_hash',sha256(pngPath)===pngInfo.sha256,null);
  check(checks,'png.actual_dimensions',bytes.length>24&&bytes.readUInt32BE(16)===spec.png.width&&bytes.readUInt32BE(20)===spec.png.height,null);
  check(checks,'png.nonblank',st.dark_pixels_total>0,st.dark_pixels_total);
  for(const region of c.regions){
   const rs=st.regions&&st.regions[region.shape_name];
   check(checks,'png.region_ink_'+region.shape_name,rs&&rs.dark_pixels>=region.expect.min_region_dark_px,rs||null);
  }
 }else{check(checks,'png.info_present',false,'png-info.json missing or stats absent')}

 const fails=checks.filter(x=>!x.pass);
 const comXmlPass=fails.length===0;
 result.cases[c.case_id]={dir:c.run_dir,pptx:pptxPath,png:pngPath,com_xml:{verdict:comXmlPass?'pass':'fail',fail_count:fails.length,checks}};
 // image capability (separate judgment, S001 only per policy)
 const icPath=path.join(dir,'image-capability.json');
 if(fs.existsSync(icPath)){
  const ic=readJson(icPath);
  result.cases[c.case_id].image_capability={status:ic.status,normal:ic.normal,mutants:ic.mutants,error:ic.error||null};
 }else{result.cases[c.case_id].image_capability={status:'not_run'}}
}

const allComXml=Object.values(result.cases).every(x=>x.com_xml.verdict==='pass');
result.overall.com_xml=allComXml?'pass':'fail';
const icStatuses=Object.entries(result.cases).filter(([id])=>id==='S001').map(([,x])=>x.image_capability.status);
result.overall.image_capability=icStatuses.every(s=>s==='ok')?'pass':(icStatuses.every(s=>s==='not_run')?'not_run':'unsupported_or_failed');
fs.mkdirSync(path.dirname(path.resolve(outPath)),{recursive:true});
fs.writeFileSync(outPath,JSON.stringify(result,null,2));
console.log(`smoke-result: com_xml=${result.overall.com_xml} image=${result.overall.image_capability} -> ${outPath}`);
process.exit(allComXml?0:5);
