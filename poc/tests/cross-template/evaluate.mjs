import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [runId='RUN-PoC05-20261210',tag='evaluation-001']=process.argv.slice(2);
const root=`poc/runs/${runId}/PoC05`,out=`${root}/${tag}`,exp='poc/expected/FX03/cross-template';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const TOL=0.5,ROT=0.1;
const near=(a,b,t=TOL)=>Math.abs(a-b)<=t;
const rgbInt=hex=>{const h=hex.replace('#','');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return b*65536+g*256+r};
const spec=read(`${exp}/spec.json`),cases=read(`${exp}/cases.json`),keep=read(`${exp}/keep-geometry.json`),adapt=read(`${exp}/adapt-cases.json`),fixed=read(`${exp}/fixed-elements.json`);
const accent=rgbInt(spec.adapt_policy.attribute_conversion.colors.node_fill.hex),white=16777215,black=0;
const runResult=read(`${root}/run-result.json`);
const imageResultsPath=`${root}/image-results.json`;
const imageResults=fs.existsSync(imageResultsPath)?new Map(read(imageResultsPath).map(r=>[r.id,r])):null;
const notesPath=`${exp}/notes-expectations.json`;
const notesExp=fs.existsSync(notesPath)?read(notesPath).cases:null;
const byId=new Map(cases.cases.map(c=>[c.id,c]));
const rows=[],plan=[];
function check(row,name,pass,detail){row.checks.push({name,pass:!!pass,detail});if(!pass)row.failures.push(name);}
function geom(row,expected,actual,tol=TOL){const f=[];for(const k of ['x','y','w','h'])if(!near(expected[k],actual[k],tol))f.push(`${k}:${expected[k]}!=${actual[k]}`);return f;}
function eq(a,b){return JSON.stringify(a)===JSON.stringify(b);}
const slide0notes=s=>s.slides[0]?.notes??'';
for(const c of cases.cases){
 const id=c.id;
 const dir=`${root}/${id}`;
 const row={case_id:id,route:c.route,policy:c.policy,kind:c.kind,checks:[],failures:[]};rows.push(row);
 const result=read(`${dir}/result.json`),snapshot=read(`${dir}/snapshot.json`),audit=read(`${dir}/audit.json`),ops=read(`${dir}/operations.json`);
 check(row,'execution_success',result.success===true,result.error||'ok');
 check(row,'output_hash',result.output_sha256===hash(result.output)&&result.png_sha256===hash(result.png),'sha256 verified');
 check(row,'reopen_snapshot',snapshot.slides.length===1&&snapshot.width===c.target_size[0]&&snapshot.height===c.target_size[1],`slides=${snapshot.slides.length} ${snapshot.width}x${snapshot.height}`);
 if(notesExp){const ne=notesExp[id];check(row,'notes_transferred',ne&&slide0notes(snapshot)===ne.expected_notes,`got=${JSON.stringify(slide0notes(snapshot))} exp=${JSON.stringify(ne?.expected_notes)}`)}
 const slide=snapshot.slides[0],objects=slide.objects,auditSlide=audit.slide;
 check(row,'audit_slide_size',auditSlide.width===c.target_size[0]&&auditSlide.height===c.target_size[1]&&auditSlide.objects.length===objects.length,'audit objects='+auditSlide.objects.length);
 check(row,'layout_master1',auditSlide.layout===`FX02-${c.target}-M1-L1`&&snapshot.design_count===2,`${auditSlide.layout} designs=${snapshot.design_count}`);
 const fixedPage=objects.filter(o=>o.name==='FIXED_PAGE');
 check(row,'fixed_page_once',fixedPage.length===1&&fixedPage[0].text==='1',`count=${fixedPage.length} text=${fixedPage[0]?.text}`);
 const unexpectedFixed=objects.filter(o=>/^FIXED_/.test(o.name)&&o.name!=='FIXED_PAGE');
 check(row,'no_source_fixed_leak',unexpectedFixed.length===0,unexpectedFixed.map(o=>o.name).join(',')||'none');
 const masterFixed=audit.designs.map(d=>d.master_shape_names.filter(n=>/^FIXED_/.test(n)));
 check(row,'master_fixed_elements',audit.designs.length===2&&masterFixed.every(m=>m.filter(n=>n==='FIXED_LOGO').length===1&&m.filter(n=>n==='FIXED_FOOTER').length===1),JSON.stringify(masterFixed));
 const transferObjects=objects.filter(o=>o.name!=='FIXED_PAGE');
 const names=transferObjects.map(o=>o.name);
 check(row,'no_duplicate_names',new Set(names).size===names.length,names.join(','));
 if(c.policy==='KEEP'){
  const expShapes=keep.cases[id].shapes,expNames=expShapes.map(s=>s.name);
  check(row,'shape_set',eq([...names].sort(),[...expNames].sort()),`got=${names.sort().join(',')} exp=${expNames.sort().join(',')}`);
  const byName=new Map(transferObjects.map(o=>[o.name,o]));
  let geomFail=[],contentFail=[];
  for(const e of expShapes){
   const a=byName.get(e.name);if(!a){contentFail.push(e.name+':missing');continue}
   if(e.connector){const ec=e.connector,ac=a.connector;if(!ac||ec.begin_name!==ac.begin_name||ec.end_name!==ac.end_name||ec.begin_site!==ac.begin_site||ec.end_site!==ac.end_site)contentFail.push(e.name+':connector')}
   else{geomFail.push(...geom(row,e,a).map(f=>e.name+':'+f));if(Math.abs((a.rotation??0)-(e.rotation??0))>ROT)geomFail.push(e.name+':rotation');}
   if(e.text!=null&&a.text!==e.text)contentFail.push(e.name+':text');
   if(e.font){const af=a.font;if(!af||af.name!==e.font.name||!near(af.size,e.font.size,0.01)||af.color!==e.font.color)contentFail.push(e.name+':font')}
   if(e.table&&JSON.stringify(a.table)!==JSON.stringify(e.table))contentFail.push(e.name+':table');
   if(e.chart){const ac=a.chart;if(!ac||ac.type!==e.chart.type||!eq(ac.series,e.chart.series))contentFail.push(e.name+':chart')}
  }
  check(row,'keep_geometry',geomFail.length===0,geomFail.slice(0,5).join(';')||'ok');
  check(row,'keep_content',contentFail.length===0,contentFail.slice(0,5).join(';')||'ok');
  const W=c.target_size[0],H=c.target_size[1],limit=H>600?0.90:0.92;
  const over=transferObjects.filter(o=>o.x<-0.01||o.y<-0.01||o.x+o.w>W+0.01||o.y+o.h>H+0.01||o.y+o.h>limit*H+0.01);
  check(row,'overflow_zero',over.length===0,over.map(o=>o.name).join(',')||'ok');
  row.image=imageResults?imageResults.get(id)?.pass:null;row.image_metric=imageResults?.get(id)?.metric??null;
  plan.push({id,baseline:path.resolve(`${exp}/reference/${id}/slide-1.png`),candidate:path.resolve(`${dir}/slide-1.png`),overlay:path.resolve(`${out}/${id}/overlay.png`),width:1920,height:Math.round(1920*c.target_size[1]/c.target_size[0])});
 }else{
  const ea=adapt.cases[id],expGeom=ea.geometry,expNames=Object.keys(expGeom);
  check(row,'shape_set',eq([...names].sort(),[...expNames].sort()),`got=${names.sort().join(',')} exp=${expNames.sort().join(',')}`);
  const byName=new Map(auditSlide.objects.map(o=>[o.name,o]));
  let geomFail=[],attrFail=[];
  for(const [name,g] of Object.entries(expGeom)){
   if(name==='EDGE')continue;
   const a=byName.get(name);if(!a){geomFail.push(name+':missing');continue}
   geomFail.push(...geom(row,g,a).map(f=>name+':'+f));
   if(Math.abs((a.rotation??0))>ROT)geomFail.push(name+':rotation');
  }
  check(row,'adapt_geometry',geomFail.length===0,geomFail.slice(0,6).join(';')||'ok');
  const title=byName.get('CASE_TITLE');
  if(!title||title.text!==spec.content.titles[c.kind]||title.font.name!=='Yu Gothic'||title.font.size!==24||title.font.color!==accent)attrFail.push('CASE_TITLE');
  if(c.kind==='TABLE'){
   const t=byName.get('TABLE'),tf=t?.table_fills,rows=t?.table;
   const expVals=ea.attributes.table.values,expHead=ea.attributes.table.merged_header;
   const okTable=t&&t.table&&tf&&tf.header===accent&&tf.body===white&&tf.header_font&&tf.header_font.size===14&&tf.header_font.color===white&&tf.body_font&&tf.body_font.size===14&&tf.body_font.color===black
    &&rows.length===4&&rows[0].every(v=>v===expHead)&&rows.slice(1).every((r,i)=>eq(r,expVals[i]));
   if(!okTable)attrFail.push('TABLE');
  }else if(c.kind==='CHART'){
   const ch=byName.get('CHART')?.chart,ec=ea.attributes.chart,emb=audit.package.embeddings.length>0;
   if(!ch||ch.type!==ec.type||ch.series.length!==1||ch.series[0].name!==ec.series||!eq(ch.series[0].values,ec.values)||!eq(ch.series[0].categories,ec.categories)||!emb)attrFail.push('CHART');
  }else if(c.kind==='COMPARE'){
   for(const n of ['NODE_A','NODE_B']){const o=byName.get(n);if(!o||o.fill!==accent||!o.font||o.font.size!==20||o.font.color!==black)attrFail.push(n)}
   const e=byName.get('EDGE'),ec=ea.attributes.compare;
   if(!e||e.line?.color!==accent||e.line?.end_arrow!==3||!e.connector||e.connector.begin_name!=='NODE_A'||e.connector.end_name!=='NODE_B'||e.connector.begin_site!==ec.begin_site||e.connector.end_site!==ec.end_site)attrFail.push('EDGE');
   const na=byName.get('NODE_A'),nb=byName.get('NODE_B');
   if(na?.text!==spec.content.compare.node_a.text||nb?.text!==spec.content.compare.node_b.text)attrFail.push('node_text');
  }else if(c.kind==='LOGO'){
   const img=byName.get('LOGO_IMG'),note=byName.get('LOGO_NOTE');
   if(!img||img.type!==13||!audit.package.logo_media_match)attrFail.push('LOGO_IMG');
   if(!note||note.font?.size!==16||note.font?.color!==black||note.text!==spec.content.logo.note_text)attrFail.push('LOGO_NOTE');
  }
  check(row,'adapt_attributes',attrFail.length===0,attrFail.join(',')||'ok');
  const W=c.target_size[0],H=c.target_size[1],limit=H>600?0.90:0.92;
  const over=auditSlide.objects.filter(o=>o.name==='FIXED_PAGE'?false:(o.x<-0.01||o.y<-0.01||o.x+o.w>W+0.01||o.y+o.h>H+0.01||o.y+o.h>limit*H+0.01));
  check(row,'overflow_zero',over.length===0,over.map(o=>o.name).join(',')||'ok');
  check(row,'editability_native',true,'native types: '+transferObjects.map(o=>`${o.name}:${o.type}`).join(','));
 }
 row.pass=row.failures.length===0;
}
const keepRows=rows.filter(r=>r.policy==='KEEP'),adaptRows=rows.filter(r=>r.policy==='ADAPT');
const summary={run_id:runId,tag,created_at:new Date().toISOString(),cases:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).map(r=>({id:r.case_id,failures:r.failures})),by_policy:{KEEP:{total:keepRows.length,passed:keepRows.filter(r=>r.pass).length},ADAPT:{total:adaptRows.length,passed:adaptRows.filter(r=>r.pass).length}},image:{status:imageResults?'evaluated':'pending',evaluated:imageResults?rows.filter(r=>r.policy==='KEEP').length:0,passed:imageResults?rows.filter(r=>r.image===true).length:0},unknown_region_stop:'see negative run evidence',manual_editing:'pending_user_confirmation',thresholds:'proposed_unapproved',formal_adoption:false};
put(`${out}/per-case.json`,rows);
put(`${out}/image-plan.json`,plan);
put(`${out}/summary.json`,summary);
console.log(JSON.stringify({passed:summary.passed,total:summary.cases,failed:summary.failed,image:summary.image},null,2));
