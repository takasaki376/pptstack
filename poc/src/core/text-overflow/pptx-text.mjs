// Detailed PPTX text/geometry extraction for text-overflow smoke.
// Reuses offslide-badges zip/xml/pptx primitives; adds full text-body detail
// (paragraphs, runs, fonts, spacing, bodyPr, table cells) in EMU + pt.
import {zipEntries} from '../offslide-badges/zip.mjs';
import {parseXmlStrict,kids,first,descendants,findAll,walk,parseEmu} from '../offslide-badges/xml.mjs';
import {deckSlides,relsMap,tagPart} from '../offslide-badges/pptx.mjs';

export const EMU_PER_PT=12700;
export function isSingleLineSpacing(paragraph){
 const sp=paragraph.effective_line_spacing??paragraph.line_spacing;
 return !!sp&&((sp.kind==='pct'&&sp.value===100000)||(sp.kind==='font_metrics'&&sp.source==='omitted_in_local_list_master_presentation'));
}
const SHAPE_TAGS=['p:sp','p:pic','p:graphicFrame','p:grpSp','p:cxnSp'];

function emuToPt(v){return v==null?null:Math.round((v/EMU_PER_PT)*10000)/10000}
function attr(node,name){return node&&node.attrs?node.attrs[name]:undefined}
function numAttr(node,name){const v=attr(node,name);return v==null?null:Number(v)}

function xfrmOf(node){
 const xf=findAll(node,'a:xfrm')[0];if(!xf)return null;
 const num=(name,a)=>{const e=first(xf,'a:'+name);return e?parseEmu(e.attrs[a]):null};
 return {off:[num('off','x'),num('off','y')],ext:[num('ext','cx'),num('ext','cy')],chOff:[num('chOff','x'),num('chOff','y')],chExt:[num('chExt','cx'),num('chExt','cy')],rot:numAttr(xf,'rot')};
}
function nvInfo(shapeNode){
 const nv=shapeNode.children.find(c=>/^p:nv/.test(c.tag));if(!nv)return {id:null,name:'',placeholder:null,tagRef:null};
 const cnv=first(nv,'p:cNvPr')||{};const attrs=cnv.attrs||{};
 const nvp=first(nv,'p:nvPr');
 const cust=(nvp?first(nvp,'p:custDataLst'):null)||first(nv,'p:custDataLst');
 let tagRef=null;
 if(cust){const tg=first(cust,'p:tags');if(tg)tagRef=tg.attrs['r:id']||tg.attrs.id||null}
 let ph=null;
 if(nvp){const p=first(nvp,'p:ph');if(p)ph={type:p.attrs.type||null,idx:p.attrs.idx||null}}
 return {id:attrs.id!=null?Number(attrs.id):null,name:attrs.name||'',placeholder:ph,tagRef};
}

// spacing element: a:lnSpc/a:spcBef/a:spcAft -> {kind:'pct'|'pts'|null,value}
function spacingOf(parent,name){
 const e=first(parent,'a:'+name);if(!e)return {kind:null,value:null};
 const pct=first(e,'a:spcPct'),pts=first(e,'a:spcPts');
 if(pct)return {kind:'pct',value:Number(pct.attrs.val)};
 if(pts)return {kind:'pts',value:Number(pts.attrs.val)/100}; // hundredths of a point -> pt
 return {kind:null,value:null};
}
function typefacesOf(rPr){
 if(!rPr)return {latin:null,ea:null,cs:null};
 return {latin:attr(first(rPr,'a:latin'),'typeface')||null,ea:attr(first(rPr,'a:ea'),'typeface')||null,cs:attr(first(rPr,'a:cs'),'typeface')||null};
}
// Extract one a:p paragraph.
function paragraphOf(pNode){
 const pPr=first(pNode,'a:pPr')||{attrs:{},children:[]};
 const lnSpc=spacingOf(pPr,'lnSpc');
 const spcBef=spacingOf(pPr,'spcBef');
 const spcAft=spacingOf(pPr,'spcAft');
 const para={
  alignment:attr(pPr,'algn')||null,level:numAttr(pPr,'lvl'),
  marL_emu:numAttr(pPr,'marL'),marR_emu:numAttr(pPr,'marR'),indent_emu:numAttr(pPr,'indent'),
  line_spacing:lnSpc,space_before:spcBef,space_after:spcAft,
  runs:[],text:''
 };
 for(const c of pNode.children){
  if(c.tag==='a:r'||c.tag==='a:fld'){
   const rPr=first(c,'a:rPr');
   const sz=numAttr(rPr,'sz');
   let text='';
   for(const t of findAll(c,'a:t'))text+=t.text||'';
   const run={text,size_pt:sz==null?null:sz/100,bold:attr(rPr,'b'),italic:attr(rPr,'i'),typefaces:typefacesOf(rPr)};
   para.runs.push(run);para.text+=text;
  }else if(c.tag==='a:br'){
   para.text+='\n';para.runs.push({text:'\n',break:true});
  }else if(c.tag==='a:endParaRPr'){
   para.endParaRPr={size_pt:numAttr(c,'sz')==null?null:numAttr(c,'sz')/100,typefaces:typefacesOf(c)};
  }
 }
 return para;
}
// Extract a:txBody detail.
export function txBodyOf(txBody, inheritedFont=null){
 if(!txBody)return null;
 const bodyPr=first(txBody,'a:bodyPr')||{attrs:{},children:[]};
 const autofit=findAll(bodyPr,'a:noAutofit').length?'noAutofit':(findAll(bodyPr,'a:normAutofit').length?'normAutofit':(findAll(bodyPr,'a:spAutoFit').length?'spAutoFit':null));
 // default sizes from lstStyle defRPr chain
 const defSizes=[];
 for(const d of findAll(txBody,'a:defRPr')){const s=numAttr(d,'sz');if(s!=null)defSizes.push(s/100)}
 const paragraphs=kids(txBody,'a:p').map(paragraphOf);
 const text=paragraphs.map(p=>p.text).join('\n');
 for(const para of paragraphs){
  const localP=kids(txBody,'a:p')[paragraphs.indexOf(para)];
  const def=first(first(localP,'a:pPr'),'a:defRPr');
  const pSize=numAttr(def,'sz');
  const level=para.level??0;
  const list=first(txBody,'a:lstStyle');
  const listSpacing=spacingOf(first(list,`a:lvl${level+1}pPr`),'lnSpc');
  const inheritedSpacing=inheritedFont?.line_spacing;
  para.effective_line_spacing=para.line_spacing.kind?{...para.line_spacing,source:'paragraph.lnSpc'}:
   listSpacing.kind?{...listSpacing,source:'textBody.lstStyle'}:
   inheritedSpacing?.kind?inheritedSpacing:{kind:'font_metrics',value:null,source:'omitted_in_local_list_master_presentation'};
  for(const run of para.runs){
   run.effective_size_pt=run.size_pt??(pSize==null?null:pSize/100)??defSizes[0]??inheritedFont?.size_pt??null;
   run.size_source=run.size_pt!=null?'run.rPr':pSize!=null?'paragraph.defRPr':defSizes.length?'textBody.defRPr':inheritedFont?.source??'unresolved';
  }
 }
 return {
  wrap:attr(bodyPr,'wrap')||null,anchor:attr(bodyPr,'anchor')||null,vert:attr(bodyPr,'vert')||null,
  anchor_ctr:attr(bodyPr,'anchorCtr')||null,rtl_col:attr(bodyPr,'rtlCol')||null,
  insets_emu:{left:numAttr(bodyPr,'lIns'),top:numAttr(bodyPr,'tIns'),right:numAttr(bodyPr,'rIns'),bottom:numAttr(bodyPr,'bIns')},
  insets_pt:{left:emuToPt(numAttr(bodyPr,'lIns')),top:emuToPt(numAttr(bodyPr,'tIns')),right:emuToPt(numAttr(bodyPr,'rIns')),bottom:emuToPt(numAttr(bodyPr,'bIns'))},
  autofit,
  default_size_pt:defSizes.length?defSizes[0]:inheritedFont?.size_pt??null,
  inherited_font:inheritedFont,
  text,paragraphs
 };
}
// Extract table detail from a:tbl node (inside graphicFrame). Cell bounds are
// computed from tblGrid column widths and tr heights in slide EMU space.
function tableOf(tblNode,frameX,frameY){
 const gridNode=first(tblNode,'a:tblGrid');
 const grid=gridNode?kids(gridNode,'a:gridCol').map(g=>parseEmu(g.attrs.w)||0):[];
 const colX=[];let acc=frameX;for(const w of grid){colX.push(acc);acc+=w}
 const rows=[];
 let y=frameY;
 for(const tr of kids(tblNode,'a:tr')){
  const trH=parseEmu(tr.attrs.h)||0;
  let col=0;const cells=[];
  for(const tc of kids(tr,'a:tc')){
   const span=numAttr(tc,'gridSpan')||1;
   const hMerge=attr(tc,'hMerge'),vMerge=attr(tc,'vMerge');
   const tcPr=first(tc,'a:tcPr')||{attrs:{},children:[]};
   const tx=txBodyOf(first(tc,'a:txBody'));
   let w=0;for(let i=0;i<span;i++)w+=(grid[col+i]||0);
   const cx=colX[col]!=null?colX[col]:null;
   cells.push({
    col:col+1,row:rows.length+1,grid_span:span,h_merge:hMerge,v_merge:vMerge,
    bounds_emu:(cx==null||frameX==null)?null:{x:cx,y,w,h:trH},
    bounds_pt:(cx==null||frameX==null)?null:{x:emuToPt(cx),y:emuToPt(y),w:emuToPt(w),h:emuToPt(trH)},
    margins_emu:{left:numAttr(tcPr,'marL'),right:numAttr(tcPr,'marR'),top:numAttr(tcPr,'marT'),bottom:numAttr(tcPr,'marB')},
    margins_pt:{left:emuToPt(numAttr(tcPr,'marL')),right:emuToPt(numAttr(tcPr,'marR')),top:emuToPt(numAttr(tcPr,'marT')),bottom:emuToPt(numAttr(tcPr,'marB'))},
    anchor:attr(tcPr,'anchor')||null,vert:attr(tcPr,'vert')||null,
    txBody:tx
   });
   col+=span;
  }
  rows.push({height_emu:trH,cells});
  y+=trH;
 }
 return {grid_col_widths_emu:grid,rows};
}
// Full slide extraction with group transform resolution.
export function slideTextRecords(zip,slideIndex){
 const slidePath=`ppt/slides/slide${slideIndex}.xml`;
 const raw=zip.get(slidePath);if(!raw)return null;
 const doc=parseXmlStrict(raw.toString('utf8'));
 const cSld=first(doc,'p:cSld');const spTree=cSld?first(cSld,'p:spTree'):null;
 if(!spTree)return null;
 const records=[];
 const slideRels=Object.values(relsMap(zip,slidePath));
 const layout=slideRels.find(r=>r.type.endsWith('/slideLayout'))?.target;
 const master=layout?Object.values(relsMap(zip,layout)).find(r=>r.type.endsWith('/slideMaster'))?.target:null;
 const masterDoc=master&&zip.get(master)?parseXmlStrict(zip.get(master).toString('utf8')):null;
 const masterOther=first(first(masterDoc,'p:txStyles'),'p:otherStyle');
 const presDoc=parseXmlStrict(zip.get('ppt/presentation.xml').toString('utf8'));
 const presDefault=first(presDoc,'p:defaultTextStyle');
 function fontDefaultForNonPlaceholder(){
  let font=null;let lineSpacing=null;
  for(const [node,source] of [[masterOther,`${master}:otherStyle/lvl1pPr`],[presDefault,'ppt/presentation.xml:defaultTextStyle/lvl1pPr']]){
   const ppr=first(node,'a:lvl1pPr');const dr=first(ppr,'a:defRPr');const sz=numAttr(dr,'sz');
   if(sz!=null&&!font)font={size_pt:sz/100,source};
   const sp=spacingOf(ppr,'lnSpc');if(sp.kind&&!lineSpacing)lineSpacing={...sp,source};
  }
  return font?{...font,line_spacing:lineSpacing}:null;
 }
 function slideBounds(xf,parentXf){
  if(!xf||!xf.off||!xf.ext||xf.off[0]==null||xf.off[1]==null||xf.ext[0]==null||xf.ext[1]==null)return null;
  if(parentXf&&parentXf.isGroup){
   const sx=parentXf.ext[0]/(parentXf.chExt[0]||1),sy=parentXf.ext[1]/(parentXf.chExt[1]||1);
   return {x:Math.round(parentXf.off[0]+(xf.off[0]-parentXf.chOff[0])*sx),y:Math.round(parentXf.off[1]+(xf.off[1]-parentXf.chOff[1])*sy),w:Math.round(xf.ext[0]*sx),h:Math.round(xf.ext[1]*sy),space:'slide_emu',rotated:!!(xf.rot||parentXf.rot)};
  }
  return {x:xf.off[0],y:xf.off[1],w:xf.ext[0],h:xf.ext[1],space:'slide_emu',rotated:!!xf.rot};
 }
 function frameXf(shapeNode,tag){
  if(tag==='p:grpSp'){const gp=first(shapeNode,'p:grpSpPr');return gp?xfrmOf(gp):null}
  if(tag==='p:graphicFrame'){const x=first(shapeNode,'p:xfrm');if(!x)return null;const off=first(x,'a:off'),ext=first(x,'a:ext');if(!off||!ext)return null;
   return {off:[parseEmu(off.attrs.x),parseEmu(off.attrs.y)],ext:[parseEmu(ext.attrs.cx),parseEmu(ext.attrs.cy)],chOff:[null,null],chExt:[null,null],rot:0}}
  const sp=first(shapeNode,'p:spPr');return sp?xfrmOf(sp):null;
 }
 function emit(shapeNode,parentPath,parentXf){
  const tag=shapeNode.tag;if(!SHAPE_TAGS.includes(tag))return;
  const nv=nvInfo(shapeNode);
  const tags=nv.tagRef?tagPart(zip,slidePath,nv.tagRef)||{}:{};
  const xf=frameXf(shapeNode,tag);
  const rec={kind:tag.slice(2),name:nv.name,physical_id:nv.id,placeholder:nv.placeholder,parent:parentPath.join('>')||null,tags,
   xfrm:xf?{off_emu:xf.off,ext_emu:xf.ext,chOff_emu:xf.chOff,chExt_emu:xf.chExt,rot_60000ths:xf.rot}:null,
   bounds_emu:slideBounds(xf,parentXf),bounds_pt:null,text_bodies:[],table:null,graphic_uri:null};
  if(rec.bounds_emu)rec.bounds_pt={x:emuToPt(rec.bounds_emu.x),y:emuToPt(rec.bounds_emu.y),w:emuToPt(rec.bounds_emu.w),h:emuToPt(rec.bounds_emu.h)};
  if(tag==='p:sp'||tag==='p:cxnSp'){
   const tx=first(shapeNode,'p:txBody');const tb=txBodyOf(tx,nv.placeholder?null:fontDefaultForNonPlaceholder());if(tb)rec.text_bodies.push(tb);
  }
  if(tag==='p:graphicFrame'){
   const gd=first(shapeNode,'a:graphicData');
   rec.graphic_uri=gd?attr(gd,'uri'):null;
   const tbl=findAll(shapeNode,'a:tbl')[0];
   if(tbl&&xf){rec.table=tableOf(tbl,xf.off[0],xf.off[1])}
  }
  records.push(rec);
  if(tag==='p:grpSp'){
   const gp=first(shapeNode,'p:grpSpPr');const gxf=gp?xfrmOf(gp):null;
   const pxf=gxf?{isGroup:true,off:gxf.off,ext:gxf.ext,chOff:gxf.chOff,chExt:gxf.chExt,rot:gxf.rot}:null;
   for(const c of shapeNode.children)if(SHAPE_TAGS.includes(c.tag))emit(c,[...parentPath,nv.name||('#'+nv.id)],pxf);
  }
 }
 for(const c of spTree.children)if(SHAPE_TAGS.includes(c.tag))emit(c,[],null);
 return {slide_index:slideIndex,slide_path:slidePath,records};
}
export function inspectTextDeck(pptxPath){
 const zip=zipEntries(pptxPath);
 const presRaw=zip.get('ppt/presentation.xml');
 let slideSize=null;
 if(presRaw){const doc=parseXmlStrict(presRaw.toString('utf8'));const sz=first(doc,'p:sldSz');if(sz)slideSize={cx:parseEmu(sz.attrs.cx),cy:parseEmu(sz.attrs.cy),cx_pt:emuToPt(parseEmu(sz.attrs.cx)),cy_pt:emuToPt(parseEmu(sz.attrs.cy))}}
 const slides=deckSlides(zip).map(s=>{
  const rec=slideTextRecords(zip,s.slideN);
  return {index:s.index,slideN:s.slideN,slide_id:s.slide_id,objects:rec?rec.records:[]};
 });
 return {file:pptxPath,slide_size_emu:slideSize,slide_count:slides.length,slides};
}
