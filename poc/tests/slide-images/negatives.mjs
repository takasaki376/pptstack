import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';
// Evaluator negative tests: synthetic oracle+run fixtures; each defect must be detected.
const root=process.cwd();
const work=path.join(root,'poc/tests/slide-images/_work');
fs.rmSync(work,{recursive:true,force:true});
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const mkpng=(out,w,h,mode,rect)=>{execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(root,'poc/tests/slide-images/make-png.ps1'),'-Out',out,'-W',String(w),'-H',String(h),'-Mode',mode,...(rect?['-RectX',String(rect[0]),'-RectY',String(rect[1]),'-RectW',String(rect[2]),'-RectH',String(rect[3])]:[])],{stdio:'pipe'})};
// shared oracle: 1 case T1, 960x540 slide
const expDir=path.join(work,'expected');fs.mkdirSync(path.join(expDir,'reference/T1'),{recursive:true});
mkpng(path.join(expDir,'reference/T1/show.png'),1920,1080,'white',[96,270,40,40]); // ref has "logo" rect
const sel={version:'neg',cases:[{id:'T1',original_id:'NEG',source_group:'NEG',source_path:'x.pptx',source_sha256:'0'.repeat(64),slide_index:1,slide_name:'NEG',slide_id:1,layout:'L',slide_size_pt:[960,540],aspect:1.777778,reason:'neg',expected_state:{kind:'static',frame:'show_start'},review_file:'source-169.pptx',review_page:1,picture_name:'SLIDE_IMAGE_T1',fonts:['Yu Gothic'],expected:{texts:[],tables:[],charts:[],notes:'',effects:[],media:0,pictures:0,connectors:0,groups:0,smartart:0,links:0,object_count:0,elements:[]},outputs:[{tag:'main',width:1920,height:1080,reps:3}]}],sources:{}};
fs.writeFileSync(path.join(expDir,'selection.json'),JSON.stringify(sel));
fs.writeFileSync(path.join(expDir,'coverage.json'),JSON.stringify({rows:[
 {row_id:'N1',criterion_id:'PoC08-dimensions',case_id:'T1',logical_slide_id:'T1',element:{id:'png_size'},expected:{},auto_check:{},human_item_id:null,evidence_path:'',applies:'yes',reason:'',feature:[],status:'pending'},
 {row_id:'N2',criterion_id:'COMMON-changed',case_id:'T1',logical_slide_id:'T1',element:{id:'show_pixels'},expected:{},auto_check:{},human_item_id:null,evidence_path:'',applies:'yes',reason:'',feature:[],status:'pending'},
 {row_id:'N3',criterion_id:'PoC08-missing',case_id:'T1',logical_slide_id:'T1',element:{id:'logo',attribute:'picture'},expected:{name:'LOGO'},auto_check:{},human_item_id:'H-T1-logo',evidence_path:'',applies:'yes',reason:'',feature:['picture'],status:'pending'}
]}));
fs.writeFileSync(path.join(expDir,'reference-manifest.json'),JSON.stringify({cases:[{id:'T1',show_reference:{path:'poc/expected/PoC08/reference/T1/show.png',detect:{rect:[0,0,1920,1080]},status:'captured'},normal_reference:{status:'pending'},dynamic:null}]}));
// run builder
function buildRun(name,mut){
 const rd=path.join(work,'runs',name,'PoC08');
 const batches={rep1:'main1920',rep2:'main1920',rep3:'main1920',extra960:'w960',extra2560:'w2560'};
 const dims={main1920:[1920,1080],w960:[960,540],w2560:[2560,1440]};
 for(const [b,tag] of Object.entries(batches)){
  const bd=path.join(rd,'exports',b);fs.mkdirSync(bd,{recursive:true});
  const [w,h]=dims[tag];
  const png=path.join(bd,'T1__'+tag+'__r1.png');
  // default candidate = reference WITHOUT logo (small diff) unless mut overrides
  mkpng(png,w,h,mut?.mode??'white');
  const f={id:'T1',tag,rep:1,width:w,height_expected:h,path:path.relative(root,png).replace(/\\/g,'/'),sha256:hash(png),bytes:fs.statSync(png).size,ms:1,slide_index:1,source_path:'x.pptx',source_sha256:'0'.repeat(64)};
  if(mut?.after)mut.after(f,b,tag,png,bd);
  fs.writeFileSync(path.join(bd,'manifest.json'),JSON.stringify({run_id:name,batch:b,files:[f],errors:[]}));
 }
 return rd;
}
const results=[];
function runEval(name,rd){
 return execFileSync('node',[path.join(root,'poc/src/core/slide-images/evaluate.mjs'),'NEG',expDir,rd],{cwd:root,encoding:'utf8'});
}
function runFin(rd){
 return execFileSync('node',[path.join(root,'poc/src/core/slide-images/finalize-evaluate.mjs'),'NEG',expDir,rd],{cwd:root,encoding:'utf8'});
}
function runCmp(rd){
 execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(root,'poc/src/adapters/slide-images/compare-images.ps1'),'-PlanFile',path.join(rd,'image-results/compare-plan-input.json'),'-ResponseFile',path.join(rd,'image-results/compare-results.json')],{cwd:root,stdio:'pipe'});
}
// N1 missing png in rep2
{
 const rd=buildRun('n-missing',(f,b)=>{if(b==='rep2')fs.rmSync(path.join(path.dirname(f.path?path.join(root,f.path):''),''),{recursive:true,force:true})});
 // simpler: delete file after manifest written? rebuild approach: remove png then manifest references missing file
 const bd=path.join(rd,'exports/rep2');fs.rmSync(path.join(bd,'T1__main1920__r1.png'));
 const {exp}=runEval('n-missing',rd);
 const pre=JSON.parse(fs.readFileSync(path.join(rd,'image-results/pre-checks.json'),'utf8'));
 const dims=JSON.parse(fs.readFileSync(path.join(rd,'image-results/dim-results.json'),'utf8'));
 results.push({neg:'missing_png',detected:pre.missing.length>0||dims.some(d=>!d.pass)||dims.some(d=>d.reason==='file missing on disk'),missing:pre.missing.length,dimFail:dims.filter(d=>!d.pass).length});
}
// N2 duplicate id entries in manifest
{
 const rd=buildRun('n-dup');
 const mp=path.join(rd,'exports/rep1/manifest.json');const m=JSON.parse(fs.readFileSync(mp,'utf8'));
 m.files.push({...m.files[0]});fs.writeFileSync(mp,JSON.stringify(m));
 const {exp}=runEval('n-dup',rd);
 const pre=JSON.parse(fs.readFileSync(path.join(rd,'image-results/pre-checks.json'),'utf8'));
 results.push({neg:'dup_id',detected:pre.dupIds.length>0||pre.extraFiles.length>0,dup:pre.dupIds.length,extra:pre.extraFiles.length});
}
// N3 wrong dims: write 1919x1079 png for rep1 but manifest claims 1920x1080 -> dim_pass false via IHDR
{
 const rd=buildRun('n-dims');
 const p=path.join(rd,'exports/rep1/T1__main1920__r1.png');mkpng(p,1919,1079,'white');
 const {exp}=runEval('n-dims',rd);
 const dims=JSON.parse(fs.readFileSync(path.join(rd,'image-results/dim-results.json'),'utf8'));
 const d=dims.find(x=>x.batch==='rep1');
 results.push({neg:'wrong_dims',detected:d&&!d.dim_pass,dims:{w:d.width_actual,h:d.height_actual}});
}
// N4 hash mismatch: corrupt manifest sha
{
 const rd=buildRun('n-hash');
 const mp=path.join(rd,'exports/rep1/manifest.json');const m=JSON.parse(fs.readFileSync(mp,'utf8'));m.files[0].sha256='f'.repeat(64);fs.writeFileSync(mp,JSON.stringify(m));
 runEval('n-hash',rd);
 const dims=JSON.parse(fs.readFileSync(path.join(rd,'image-results/dim-results.json'),'utf8'));
 results.push({neg:'hash_mismatch',detected:dims.some(d=>d.batch==='rep1'&&!d.hash_pass)});
}
// N5 strong image diff -> compare+finalize must fail
{
 const rd=buildRun('n-diff',{mode:'black'});
 runEval('n-diff',rd);runCmp(rd);runFin(rd);
 const ir=JSON.parse(fs.readFileSync(path.join(rd,'image-results/image-results.json'),'utf8'));
 const c=ir.cases[0];
 results.push({neg:'image_diff_fail',detected:!c.verdict.diff_pass,changed_rate:c.diffs.rep1?.changed_rate});
}
// N6 tiny diff (logo missing) -> machine passes BUT human rows must not auto-pass
{
 const rd=buildRun('n-tinydiff'); // candidate=white (logo absent) vs ref with 40x40 rect
 runEval('n-tinydiff',rd);runCmp(rd);runFin(rd);
 const ir=JSON.parse(fs.readFileSync(path.join(rd,'image-results/image-results.json'),'utf8'));
 const covr=JSON.parse(fs.readFileSync(path.join(rd,'coverage-results.json'),'utf8'));
 const c=ir.cases[0];
 const missingRow=covr.rows.find(r=>r.row_id==='N3');
 results.push({neg:'tiny_diff_human_gate',machine_pass:c.verdict.diff_pass,changed_rate:c.diffs.rep1?.changed_rate,human_row_status:missingRow.status,detected:c.verdict.diff_pass===true&&missingRow.status==='pending_human'});
}
// N7 extra unexpected file in manifest
{
 const rd=buildRun('n-extra');
 const mp=path.join(rd,'exports/rep1/manifest.json');const m=JSON.parse(fs.readFileSync(mp,'utf8'));
 m.files.push({id:'T1',tag:'main1920',rep:2,width:1920,height_expected:1080,path:'poc/x.png',sha256:'0'.repeat(64),bytes:1});fs.writeFileSync(mp,JSON.stringify(m));
 runEval('n-extra',rd);
 const pre=JSON.parse(fs.readFileSync(path.join(rd,'image-results/pre-checks.json'),'utf8'));
 results.push({neg:'extra_file',detected:pre.extraFiles.length>0,extra:pre.extraFiles.length});
}
// N8 id/page swap: two-case oracle, candidates swapped -> both cases must diff-fail
{
 const exp2=path.join(work,'expected2');
 for(const [id,rx] of [['T1',96],['T2',1700]]){
  fs.mkdirSync(path.join(exp2,'reference',id),{recursive:true});
  mkpng(path.join(exp2,'reference',id,'show.png'),1920,1080,'white',[rx,270,200,200]);
 }
 const sel2={version:'neg2',cases:['T1','T2'].map(id=>({id,original_id:'NEG'+id,source_group:'NEG',source_path:'x.pptx',source_sha256:'0'.repeat(64),slide_index:1,slide_name:'NEG'+id,slide_id:1,layout:'L',slide_size_pt:[960,540],aspect:1.777778,reason:'neg',expected_state:{kind:'static',frame:'show_start'},review_file:'s.pptx',review_page:1,picture_name:'SLIDE_IMAGE_'+id,fonts:['Yu Gothic'],expected:{texts:[],tables:[],charts:[],notes:'',effects:[],media:0,pictures:0,connectors:0,groups:0,smartart:0,links:0,object_count:0,elements:[]},outputs:[{tag:'main',width:1920,height:1080,reps:3}]})),sources:{}};
 fs.writeFileSync(path.join(exp2,'selection.json'),JSON.stringify(sel2));
 fs.writeFileSync(path.join(exp2,'coverage.json'),JSON.stringify({rows:['T1','T2'].flatMap(id=>[
  {row_id:'D-'+id,criterion_id:'PoC08-dimensions',case_id:id,logical_slide_id:id,element:{id:'png_size'},expected:{},auto_check:{},human_item_id:null,evidence_path:'',applies:'yes',reason:'',feature:[],status:'pending'},
  {row_id:'C-'+id,criterion_id:'COMMON-changed',case_id:id,logical_slide_id:id,element:{id:'show_pixels'},expected:{},auto_check:{},human_item_id:null,evidence_path:'',applies:'yes',reason:'',feature:[],status:'pending'}
 ])}));
 fs.writeFileSync(path.join(exp2,'reference-manifest.json'),JSON.stringify({cases:['T1','T2'].map(id=>({id,show_reference:{path:`poc/expected/PoC08/reference/${id}/show.png`,detect:{rect:[0,0,1920,1080]},status:'captured'},normal_reference:{status:'pending'},dynamic:null}))}));
 // run dir: both cases, candidates swapped (T1 gets T2's mark at rel x=1700/1920, T2 gets T1's at 96/1920)
 const rd=path.join(work,'runs','n-swap','PoC08');
 const markX={T1:96,T2:1700};
 for(const [b,tag,dims] of [['rep1','main1920',[1920,1080]],['rep2','main1920',[1920,1080]],['rep3','main1920',[1920,1080]],['extra960','w960',[960,540]],['extra2560','w2560',[2560,1440]]]){
  const bd=path.join(rd,'exports',b);fs.mkdirSync(bd,{recursive:true});
  const files=[];
  for(const id of ['T1','T2']){
   const other=id==='T1'?'T2':'T1'; // swapped content
   const sx=dims[0]/1920,sy=dims[1]/1080;
   const png=path.join(bd,`${id}__${tag}__r1.png`);
   mkpng(png,dims[0],dims[1],'white',[Math.round(markX[other]*sx),Math.round(270*sy),Math.round(200*sx),Math.round(200*sy)]);
   files.push({id,tag,rep:1,width:dims[0],height_expected:dims[1],path:path.relative(root,png).replace(/\\/g,'/'),sha256:hash(png),bytes:fs.statSync(png).size,ms:1,slide_index:1,source_path:'x.pptx',source_sha256:'0'.repeat(64)});
  }
  fs.writeFileSync(path.join(bd,'manifest.json'),JSON.stringify({run_id:'n-swap',batch:b,files,errors:[]}));
 }
 execFileSync('node',[path.join(root,'poc/src/core/slide-images/evaluate.mjs'),'NEG',exp2,rd],{cwd:root,encoding:'utf8'});
 execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(root,'poc/src/adapters/slide-images/compare-images.ps1'),'-PlanFile',path.join(rd,'image-results/compare-plan-input.json'),'-ResponseFile',path.join(rd,'image-results/compare-results.json')],{cwd:root,stdio:'pipe'});
 execFileSync('node',[path.join(root,'poc/src/core/slide-images/finalize-evaluate.mjs'),'NEG',exp2,rd],{cwd:root,encoding:'utf8'});
 const ir=JSON.parse(fs.readFileSync(path.join(rd,'image-results/image-results.json'),'utf8'));
 results.push({neg:'id_page_swap',detected:ir.cases.every(c=>!c.verdict.diff_pass),diff_fail:ir.cases.filter(c=>!c.verdict.diff_pass).map(c=>c.id)});
}
// N9 missing text/value: tiny mark absent -> machine may pass but human row must stay gated;
// finalize-coverage WITHOUT manual-confirmation must NOT pass it (AND-gate)
{
 const rd=buildRun('n-text'); // white candidate vs ref with 40x40 mark = missing "text"
 runEval('n-text',rd);runCmp(rd);runFin(rd);
 execFileSync('node',[path.join(root,'poc/src/core/slide-images/finalize-coverage.mjs'),rd,expDir],{cwd:root,encoding:'utf8'});
 const covr=JSON.parse(fs.readFileSync(path.join(rd,'coverage-results.json'),'utf8'));
 const miss=covr.rows.filter(r=>r.criterion_id==='PoC08-missing');
 const perf=covr.rows.filter(r=>r.criterion_id==='PoC08-performance');
 const detected=miss.every(r=>r.status!=='pass')&&perf.every(r=>r.status!=='pass');
 results.push({neg:'text_missing_no_auto_pass',detected,missing_statuses:[...new Set(miss.map(r=>r.status))],perf_statuses:[...new Set(perf.map(r=>r.status))]});
}
// N10 structure broken but image diff fine -> mapping/structure must fail overall
{
 const rd=buildRun('n-structure');
 // make candidate pixel-identical-ish to ref minus nothing? use black? we need diff PASS:
 // overwrite all pngs with the reference image itself (has the mark) -> diff ~0
 const refP=path.join(expDir,'reference/T1/show.png');
 // scale ref to each dims via powershell copy? simplest: use make-png white+same rect at scaled pos is hard;
 // instead copy ref file for main1920 dims (1920x1080 matches) and for others accept dim pass only where dims match.
 // To keep dims valid for all batches, regenerate per-dims white+rect matching ref mark scaled:
 for(const [b,tag,dims] of [['rep1','main1920',[1920,1080]],['rep2','main1920',[1920,1080]],['rep3','main1920',[1920,1080]],['extra960','w960',[960,540]],['extra2560','w2560',[2560,1440]]]){
  const png=path.join(rd,'exports',b,'T1__'+tag+'__r1.png');
  const sx=dims[0]/1920,sy=dims[1]/1080;
  mkpng(png,dims[0],dims[1],'white',[Math.round(96*sx),Math.round(270*sy),Math.round(40*sx),Math.round(40*sy)]);
  // fix manifest hash/bytes for the new file
  const mp=path.join(rd,'exports',b,'manifest.json');const m=JSON.parse(fs.readFileSync(mp,'utf8'));
  m.files[0].sha256=hash(png);m.files[0].bytes=fs.statSync(png).size;fs.writeFileSync(mp,JSON.stringify(m));
 }
 // inject structural defect: duplicate id in rep1 manifest (image content still fine)
 const mp=path.join(rd,'exports/rep1/manifest.json');const m=JSON.parse(fs.readFileSync(mp,'utf8'));
 m.files.push({...m.files[0]});fs.writeFileSync(mp,JSON.stringify(m));
 runEval('n-structure',rd);runCmp(rd);runFin(rd);
 const ir=JSON.parse(fs.readFileSync(path.join(rd,'image-results/image-results.json'),'utf8'));
 const pre=JSON.parse(fs.readFileSync(path.join(rd,'image-results/pre-checks.json'),'utf8'));
 results.push({neg:'structure_fail_despite_good_image',detected:ir.cases[0].verdict.diff_pass===true&&(pre.dupIds||[]).length>0,diff_pass:ir.cases[0].verdict.diff_pass,dupIds:(pre.dupIds||[]).length});
}
// N11 evidence hash mismatch: file bytes tampered after manifest -> hash_pass must fail
{
 const rd=buildRun('n-tamper');
 const p=path.join(rd,'exports/rep1/T1__main1920__r1.png');mkpng(p,1920,1080,'black'); // same dims, different bytes
 runEval('n-tamper',rd);
 const dims=JSON.parse(fs.readFileSync(path.join(rd,'image-results/dim-results.json'),'utf8'));
 const d=dims.find(x=>x.batch==='rep1');
 results.push({neg:'evidence_hash_mismatch',detected:d&&!d.hash_pass&&d.dim_pass===true});
}
// N12 manifest path outside expected location -> badPaths must flag (evaluate.mjs hardened)
{
 const rd=buildRun('n-badpath');
 const stray=path.join(work,'stray','T1__main1920__r1.png');fs.mkdirSync(path.dirname(stray),{recursive:true});
 fs.copyFileSync(path.join(rd,'exports/rep1/T1__main1920__r1.png'),stray);
 const mp=path.join(rd,'exports/rep1/manifest.json');const m=JSON.parse(fs.readFileSync(mp,'utf8'));
 m.files[0].path=path.relative(root,stray).replace(/\\/g,'/');fs.writeFileSync(mp,JSON.stringify(m));
 runEval('n-badpath',rd);
 const pre=JSON.parse(fs.readFileSync(path.join(rd,'image-results/pre-checks.json'),'utf8'));
 results.push({neg:'evidence_path_mismatch',detected:(pre.badPaths||[]).length>0,badPaths:(pre.badPaths||[]).length});
}
// ---- transfer negatives: synthetic pptx zips + snapshots vs strengthened verify-transfer.mjs ----
{
 const crcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}return t})();
 const crc32=b=>{let c=0xFFFFFFFF;for(const x of b)c=crcTable[(c^x)&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
 const zipStore=entries=>{
  const chunks=[],centrals=[];let offset=0;
  for(const e of entries){
   const name=Buffer.from(e.name,'utf8'),data=e.data,crc=crc32(data);
   const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(0,6);lh.writeUInt16LE(0,8);lh.writeUInt16LE(0,10);lh.writeUInt16LE(0,12);lh.writeUInt32LE(crc,14);lh.writeUInt32LE(data.length,18);lh.writeUInt32LE(data.length,22);lh.writeUInt16LE(name.length,26);lh.writeUInt16LE(0,28);
   chunks.push(lh,name,data);
   const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(0,8);ch.writeUInt16LE(0,10);ch.writeUInt16LE(0,12);ch.writeUInt16LE(0,14);ch.writeUInt32LE(crc,16);ch.writeUInt32LE(data.length,20);ch.writeUInt32LE(data.length,24);ch.writeUInt16LE(name.length,28);ch.writeUInt32LE(offset,42);
   centrals.push(Buffer.concat([ch,name]));offset+=30+name.length+data.length;
  }
  const cd=Buffer.concat(centrals);const eocd=Buffer.alloc(22);eocd.writeUInt32LE(0x06054b50,0);eocd.writeUInt16LE(entries.length,8);eocd.writeUInt16LE(entries.length,10);eocd.writeUInt32LE(cd.length,12);eocd.writeUInt32LE(offset,16);
  return Buffer.concat([...chunks,cd,eocd]);
 };
 const VT='poc/src/adapters/slide-images/verify-transfer.mjs';
 // expected png: reuse any generated png
 fs.mkdirSync(path.join(work,'tv'),{recursive:true});
 const expPngPath=path.join(work,'tv','expected.png');
 if(!fs.existsSync(expPngPath))mkpng(expPngPath,1920,1080,'white');
 const expBytes=fs.readFileSync(expPngPath);
 const slideXml=(name)=>`<p:sld xmlns:p="p" xmlns:a="a" xmlns:r="r"><p:cSld><p:spTree><p:pic><p:nvPicPr><p:cNvPr name="${name}" id="2"/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/></p:blipFill></p:pic></p:spTree></p:cSld></p:sld>`;
 const relsXml=`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/></Relationships>`;
 function buildTv(name,mut){
  const dir=path.join(work,'tv',name);fs.mkdirSync(dir,{recursive:true});
  const pptx=path.join(dir,'image-editable-T1.pptx');
  const media=mut?.badImage?Buffer.from('not-the-image'):expBytes;
  fs.writeFileSync(pptx,zipStore([
   {name:'ppt/slides/slide1.xml',data:Buffer.from(slideXml(mut?.picName||'SLIDE_IMAGE_T1'))},
   {name:'ppt/slides/_rels/slide1.xml.rels',data:Buffer.from(relsXml)},
   {name:'ppt/media/image1.png',data:media}
  ]));
  const W=960,H=540;
  const mkObj=(x)=>({name:mut?.picName||'SLIDE_IMAGE_T1',type:mut?.objType??13,x,y:17,w:900,h:506,rotation:0});
  const before=[{file:'image-editable-T1.pptx',width:W,height:H,slides:[{index:1,objects:[mkObj(20)]}]}];
  const afterObjs=mut?.extraObject?[mkObj(60),{name:'EXTRA_TEXT',type:14,x:0,y:0,w:10,h:10}]:[mkObj(mut?.x??60)];
  if(mut?.zeroPics)afterObjs.length=0;
  const after=[{file:'image-editable-T1.pptx',width:W,height:H,slides:[{index:1,objects:afterObjs}]}];
  const bp=path.join(dir,'before.json'),ap=path.join(dir,'after.json'),sp=path.join(dir,'spec.json'),op=path.join(dir,'out.json');
  fs.writeFileSync(bp,JSON.stringify(before));fs.writeFileSync(ap,JSON.stringify(after));
  fs.writeFileSync(sp,JSON.stringify({groups:[{file:'image-editable-T1.pptx',items:[{page:1,png:expPngPath,picture_name:'SLIDE_IMAGE_T1'}]}]}));
  let pass=false,summary='';
  try{execFileSync('node',[VT,dir,sp,bp,ap,op],{cwd:root,encoding:'utf8',stdio:'pipe'});pass=true}catch(e){summary=String(e.stdout||e.message).slice(0,120)}
  const det=mut?.expectPass?pass===true:pass===false;
  results.push({neg:name,detected:det,verify_pass:pass,err:summary});
 }
 buildTv('tv-ok',{expectPass:true});
 buildTv('tv-notmoved',{x:20});                    // dx=0 -> must fail
 buildTv('tv-structure-extra',{extraObject:true}); // extra shape -> must fail
 buildTv('tv-nonimage',{objType:17});              // not a picture -> must fail
 buildTv('tv-badimage',{badImage:true});           // media bytes mismatch -> must fail
}
const allPass=results.every(r=>r.detected);
fs.writeFileSync(path.join(work,'negatives-results.json'),JSON.stringify({results,all_pass:allPass},null,2));
console.log(JSON.stringify({all_pass:allPass,results:results.map(r=>({neg:r.neg,detected:r.detected}))}));
if(!allPass)process.exit(1);
