import {zipEntries} from './zip.mjs';
import {parseXmlStrict,kids,first,descendants,findAll,walk,textOf,parseEmu} from './xml.mjs';
// Extract slide-level records from a PPTX: per slide -> slide tags + shape tree
// with EMU geometry in slide space, logical tags resolved via slide rels -> tag parts.
export function relsMap(zip,partPath){
 const relsPath=partPath.replace(/([^/]+)$/,'_rels/$1.rels');
 const raw=zip.get(relsPath);if(!raw)return {};
 const xml=raw.toString('utf8');const map={};
 for(const m of xml.matchAll(/<Relationship\b[^>]*>/g)){
  const tag=m[0];const id=(tag.match(/\bId="([^"]+)"/)||[])[1];
  const type=(tag.match(/\bType="([^"]+)"/)||[])[1]||'';
  let target=(tag.match(/\bTarget="([^"]+)"/)||[])[1]||'';
  if(!id)continue;
  // resolve relative to part dir
  const dir=partPath.includes('/')?partPath.slice(0,partPath.lastIndexOf('/')+1):'';
  let resolved=target.replace(/\\/g,'/');
  if(resolved.startsWith('/'))resolved=resolved.slice(1);
  else{
   const parts=(dir+resolved).split('/');const out=[];
   for(const p of parts){if(p==='..')out.pop();else if(p!=='.'&&p!=='')out.push(p)}
   resolved=out.join('/');
  }
  map[id]={type,target:resolved,raw_target:target};
 }
 return map;
}
export function tagPart(zip,slidePath,rId){
 const rels=relsMap(zip,slidePath);const rel=rels[rId];if(!rel||!rel.type.endsWith('/tags'))return null;
 const raw=zip.get(rel.target);if(!raw)return null;
 const xml=parseXmlStrict(raw.toString('utf8'));
 const tags={};
 for(const t of findAll(xml,'p:tag')){const n=t.attrs.name,v=t.attrs.val;if(n!==undefined)tags[n]=v??''}
 return tags;
}
function xfrmOf(node){
 // find a:xfrm under node (spPr/grpSpPr), return {off:[x,y],ext:[cx,cy],chOff,chExt,rot}
 const xf=findAll(node,'a:xfrm')[0];if(!xf)return null;
 const num=(name,attr)=>{const e=first(xf,'a:'+name);return e?parseEmu(e.attrs[attr]):null};
 return {off:[num('off','x'),num('off','y')],ext:[num('ext','cx'),num('ext','cy')],chOff:[num('chOff','x'),num('chOff','y')],chExt:[num('chExt','cx'),num('chExt','cy')],rot:xf.attrs.rot?Number(xf.attrs.rot):0};
}
function nvInfo(shapeNode){
 // nvSpPr|nvGrpSpPr|nvPicPr|nvGraphicFramePr|nvCxnSpPr -> cNvPr + nvPr tags ref
 const nv=shapeNode.children.find(c=>/^p:nv/.test(c.tag));if(!nv)return {id:null,name:'',descr:'',tagRef:null,placeholder:null};
 const cnv=first(nv,'p:cNvPr')||{};const attrs=cnv.attrs||{};
 const nvp=first(nv,'p:nvPr');
 // custDataLst lives under p:nvPr for Office-generated shapes (p:nvPr/p:custDataLst/p:tags); keep nv-level fallback
 const cust=(nvp?first(nvp,'p:custDataLst'):null)||first(nv,'p:custDataLst');
 let tagRef=null;
 if(cust){const tg=first(cust,'p:tags');if(tg)tagRef=tg.attrs['r:id']||tg.attrs.id||null}
 let ph=null;
 if(nvp){const p=first(nvp,'p:ph');if(p)ph={type:p.attrs.type||null,idx:p.attrs.idx||null}}
 return {id:attrs.id?Number(attrs.id):null,name:attrs.name||'',descr:attrs.descr||'',tagRef,placeholder:ph};
}
const SHAPE_TAGS=['p:sp','p:pic','p:graphicFrame','p:grpSp','p:cxnSp'];
// Collect placeholder geometries from a layout/master spTree.
// Returns list of {type,idx,bounds:{x,y,w,h}} in slide EMU space.
function placeholderEntries(zip,partPath){
 const raw=zip.get(partPath);if(!raw)return [];
 const doc=parseXmlStrict(raw.toString('utf8'));
 const cSld=first(doc,'p:cSld');const spTree=cSld?first(cSld,'p:spTree'):null;
 if(!spTree)return [];
 const out=[];
 for(const c of spTree.children){
  if(c.tag!=='p:sp')continue;
  const nv=c.children.find(x=>/^p:nv/.test(x.tag));if(!nv)continue;
  const nvp=first(nv,'p:nvPr');const ph=nvp?first(nvp,'p:ph'):null;
  if(!ph)continue;
  const sp=first(c,'p:spPr');const xf=sp?xfrmOf(sp):null;
  let bounds=null;
  if(xf&&xf.off&&xf.ext&&xf.off[0]!==null)bounds={x:xf.off[0],y:xf.off[1],w:xf.ext[0],h:xf.ext[1]};
  out.push({type:ph.attrs.type||null,idx:ph.attrs.idx||null,bounds});
 }
 return out;
}
// Resolve slide placeholder bounds via slideLayout then slideMaster.
// Ambiguous or missing -> null (fail closed upstream; never assumed inside).
function placeholderBoundsFor(zip,slidePath,ph){
 if(!ph)return null;
 const rels=relsMap(zip,slidePath);
 const layRel=Object.values(rels).find(r=>r.type.endsWith('/slideLayout'));
 if(!layRel)return null;
 const layers=[placeholderEntries(zip,layRel.target)];
 const layRels=relsMap(zip,layRel.target);
 const mstRel=Object.values(layRels).find(r=>r.type.endsWith('/slideMaster'));
 if(mstRel)layers.push(placeholderEntries(zip,mstRel.target));
 const key=e=>`${e.type??''}|${e.idx??''}`;
 const q=key(ph);
 // cascade: exact type+idx -> idx-only -> type-only. Each stage must yield a
 // single unique bounds or we keep looking; >1 distinct -> ambiguous -> null.
 const stages=[
  e=>key(e)===q,
  e=>ph.idx!==null&&e.idx===ph.idx,
  e=>ph.type!==null&&e.type===ph.type&&e.idx===null
 ];
 for(const pred of stages){
  for(const list of layers){
   const cands=list.filter(e=>pred(e)&&e.bounds);
   const uniq=[...new Map(cands.map(e=>[JSON.stringify(e.bounds),e.bounds])).values()];
   if(uniq.length===1)return uniq[0];
   if(uniq.length>1)return null; // ambiguous -> fail closed
  }
 }
 return null;
}
export function slideShapeRecords(zip,slideIndex){
 const slidePath=`ppt/slides/slide${slideIndex}.xml`;
 const raw=zip.get(slidePath);if(!raw)return null;
 const doc=parseXmlStrict(raw.toString('utf8'));
 const cSld=first(doc,'p:cSld');const spTree=cSld?first(cSld,'p:spTree'):null;
 if(!spTree)return null;
 // slide-level tags
 let slideTags={};const sCust=cSld?first(cSld,'p:custDataLst'):null;
 if(sCust){const tg=first(sCust,'p:tags');if(tg&&tg.attrs['r:id'])slideTags=tagPart(zip,slidePath,tg.attrs['r:id'])||{}}
 const records=[];
 function emit(shapeNode,parentPath,parentXf,depth){
  const tag=shapeNode.tag;if(!SHAPE_TAGS.includes(tag))return;
  const nv=nvInfo(shapeNode);
  const tags=nv.tagRef?tagPart(zip,slidePath,nv.tagRef)||{}:{};
  // locate xfrm: grpSp -> grpSpPr/a:xfrm; graphicFrame -> p:xfrm/a:off+ext; others -> spPr/a:xfrm
  let xf=null;
  if(tag==='p:grpSp'){const gp=first(shapeNode,'p:grpSpPr');xf=gp?xfrmOf(gp):null}
  else if(tag==='p:graphicFrame'){
   const x=first(shapeNode,'p:xfrm');
   if(x){const off=first(x,'a:off'),ext=first(x,'a:ext');
    xf=off&&ext?{off:[parseEmu(off.attrs.x),parseEmu(off.attrs.y)],ext:[parseEmu(ext.attrs.cx),parseEmu(ext.attrs.cy)],chOff:[null,null],chExt:[null,null],rot:0}:null}
  }else{const sp=first(shapeNode,'p:spPr');xf=sp?xfrmOf(sp):null}
  const rec={kind:tag.slice(2),depth,name:nv.name,physical_id:nv.id,descr:nv.descr,tags,placeholder:nv.placeholder,parent:parentPath.join('>')||null,
   xfrm:xf,has_rotation:!!(xf&&xf.rot),text:textOf(shapeNode).replace(/\s+/g,' ').trim().slice(0,400)};
  // resolve slide-space bounds
  if(xf&&xf.off&&xf.ext&&xf.off[0]!==null){
   if(parentXf&&parentXf.isGroup){
    // child space -> slide space: slide = group.off + (child - chOff)*scale
    const sx=parentXf.ext[0]/(parentXf.chExt[0]||1),sy=parentXf.ext[1]/(parentXf.chExt[1]||1);
    rec.bounds={x:Math.round(parentXf.off[0]+(xf.off[0]-parentXf.chOff[0])*sx),y:Math.round(parentXf.off[1]+(xf.off[1]-parentXf.chOff[1])*sy),w:Math.round(xf.ext[0]*sx),h:Math.round(xf.ext[1]*sy),space:'slide_emu'};
   }else{rec.bounds={x:xf.off[0],y:xf.off[1],w:xf.ext[0],h:xf.ext[1],space:'slide_emu'}}
  }
  // placeholder without own xfrm inherits layout/master geometry; unresolved stays bounds-less (fail closed)
  if(!rec.bounds&&nv.placeholder){
   const pb=placeholderBoundsFor(zip,slidePath,nv.placeholder);
   if(pb)rec.bounds={x:pb.x,y:pb.y,w:pb.w,h:pb.h,space:'slide_emu',inherited:true};
  }
  records.push(rec);
  if(tag==='p:grpSp'){
   const gp=first(shapeNode,'p:grpSpPr');const gxf=gp?xfrmOf(gp):null;
   const pxf=gxf?{isGroup:true,off:gxf.off,ext:gxf.ext,chOff:gxf.chOff,chExt:gxf.chExt}:null;
   for(const c of shapeNode.children)if(SHAPE_TAGS.includes(c.tag))emit(c,[...parentPath,nv.name||('#'+nv.id)],pxf,depth+1);
  }
 }
 for(const c of spTree.children)if(SHAPE_TAGS.includes(c.tag))emit(c,[],null,0);
 return {slide_index:slideIndex,slide_path:slidePath,slide_tags:slideTags,records};
}
export function deckSlides(zip){
 const pres=zip.get('ppt/presentation.xml');if(!pres)return [];
 const doc=parseXmlStrict(pres.toString('utf8'));
 const lst=first(doc,'p:sldIdLst');if(!lst)return [];
 const rels=relsMap(zip,'ppt/presentation.xml');
 const out=[];let idx=0;
 for(const s of kids(lst,'p:sldId')){
  idx++;const rid=s.attrs['r:id'];const rel=rels[rid];
  const m=rel&&rel.target.match(/slides\/(slide(\d+))\.xml$/);
  out.push({index:idx,slide_id:s.attrs.id?Number(s.attrs.id):null,part:rel?rel.target:null,slideN:m?Number(m[2]):idx});
 }
 return out;
}
export function inspectDeck(pptxPath){
 const zip=zipEntries(pptxPath);
 const slides=deckSlides(zip);
 const result={file:pptxPath,slide_count:slides.length,slides:[]};
 for(const s of slides){
  const rec=slideShapeRecords(zip,s.slideN);
  result.slides.push({index:s.index,slideN:s.slideN,slide_id:s.slide_id,slide_tags:rec.slide_tags,objects:rec.records});
 }
 return result;
}
