import fs from 'node:fs';import crypto from 'node:crypto';
import {zipEntries} from '../offslide-badges/zip.mjs';
import {parseXmlStrict,first,findAll,textOf} from '../offslide-badges/xml.mjs';
import {relsMap,tagPart} from '../offslide-badges/pptx.mjs';
import {I,T,S,R,mul,point,bounds,linePolygon} from './geometry.mjs';
export const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const E=12700;
function xf(n){const x=first(n,'a:xfrm');if(!x)return null;const pair=(name,k,l)=>{const e=first(x,'a:'+name);return e?[Number(e.attrs[k])/E,Number(e.attrs[l])/E]:null;};return {off:pair('off','x','y'),ext:pair('ext','cx','cy'),chOff:pair('chOff','x','y'),chExt:pair('chExt','cx','cy'),rotation:Number(x.attrs.rot??0)/60000,flipH:x.attrs.flipH==='1',flipV:x.attrs.flipV==='1'};}
function fill(n){if(!n)return {unknown:true};if(first(n,'a:noFill'))return {visible:false,opacity:0,rgb:null};const s=first(n,'a:solidFill'),c=s?first(s,'a:srgbClr'):null;if(c)return {visible:true,opacity:Number(first(c,'a:alpha')?.attrs.val??100000)/100000,rgb:c.attrs.val.toUpperCase()};return {unknown:true};}
export function inspect(file){const z=zipEntries(file),pres=parseXmlStrict(z.get('ppt/presentation.xml').toString('utf8')),size=first(pres,'p:sldSz'),pr=relsMap(z,'ppt/presentation.xml'),slides=[];
 for(const [i,sld] of findAll(pres,'p:sldId').entries()){
  const part=pr[sld.attrs['r:id']]?.target;if(!part)throw Error('slide relationship missing');const doc=parseXmlStrict(z.get(part).toString('utf8')),cs=first(doc,'p:cSld'),tree=first(cs,'p:spTree'),stag=first(first(cs,'p:custDataLst'),'p:tags');const tags=stag?tagPart(z,part,stag.attrs['r:id']):{};
  const slide={index:i+1,physicalId:Number(sld.attrs.id),part,id:tags?.POC_SLIDE??null,deckId:tags?.POC_DECK??null,shapes:[]};
  function visit(nodes,parent,parents,order){let index=0;for(const n of nodes){if(!['p:sp','p:cxnSp','p:grpSp','p:pic','p:graphicFrame'].includes(n.tag))continue;index++;const nv=n.children.find(c=>/^p:nv/.test(c.tag)),cnv=first(nv,'p:cNvPr'),nvp=first(nv,'p:nvPr'),tr=first(first(nvp,'p:custDataLst'),'p:tags'),tags=tr?tagPart(z,part,tr.attrs['r:id']):{},id=tags?.POC_ID??null;const x=xf(first(n,n.tag==='p:grpSp'?'p:grpSpPr':'p:spPr'));
   if(!x?.off||!x?.ext)throw Error('transform missing '+id);const [ox,oy]=x.off,[w,h]=x.ext,base=mul(parent,T(ox,oy));let m=mul(mul(mul(mul(parent,T(ox+w/2,oy+h/2)),R(x.rotation)),S(x.flipH?-1:1,x.flipV?-1:1)),T(-w/2,-h/2));const points=[[0,0],[w,0],[w,h],[0,h]].map(p=>point(m,p)),sp=first(n,'p:spPr'),ln=first(sp,'a:ln'),geom=first(sp,'a:prstGeom'),tx=first(n,'p:txBody'),paragraphs=tx?tx.children.filter(c=>c.tag==='a:p').map(p=>findAll(p,'a:t').map(textOf).join('')):[];
   const cprop=first(nv,'p:cNvCxnSpPr'),start=first(cprop,'a:stCxn'),end=first(cprop,'a:endCxn');const row={id,physicalId:Number(cnv?.attrs.id),name:cnv?.attrs.name,kind:n.tag==='p:grpSp'?'group':n.tag==='p:cxnSp'?'connector':'rect',preset:geom?.attrs.prst??null,parentIds:parents,z:[...order,index],rect:[...point(base,[0,0]),w*Math.hypot(parent[0],parent[1]),h*Math.hypot(parent[2],parent[3])],rotation:x.rotation,polygon:points,bounds:bounds(points),fill:fill(sp),line:{...fill(ln),width:Number(ln?.attrs.w??9525)/E,head:first(ln,'a:headEnd')?.attrs??null,tail:first(ln,'a:tailEnd')?.attrs??null},text:paragraphs.join('\n'),fonts:tx?findAll(tx,'a:rPr').map(r=>({size:r.attrs.sz?Number(r.attrs.sz)/100:null,bold:r.attrs.b??null,latin:first(r,'a:latin')?.attrs.typeface??null,eastAsia:first(r,'a:ea')?.attrs.typeface??null,fill:fill(r)})):[],connection:start&&end?{beginPhysicalId:Number(start.attrs.id),endPhysicalId:Number(end.attrs.id),beginIdx:Number(start.attrs.idx),endIdx:Number(end.attrs.idx)}:null};
   if(row.kind==='connector'){row.endpoints=[point(m,[0,0]),point(m,[w,h])];row.polygon=linePolygon(...row.endpoints,row.line.width);row.bounds=bounds(row.polygon);}
   slide.shapes.push(row);
   if(n.tag==='p:grpSp'){if(!x.chOff||!x.chExt||!x.chExt.every(v=>v>0))throw Error('unresolved group '+id);const child=mul(m,mul(S(w/x.chExt[0],h/x.chExt[1]),T(-x.chOff[0],-x.chOff[1])));visit(n.children,child,[...parents,id],[...order,index]);}
  }}
  visit(tree.children,I,[],[]);const ids=new Map();for(const o of slide.shapes){if(!o.id||ids.has(o.id))throw Error('missing/duplicate logical ID '+o.id);ids.set(o.id,o);}const physical=new Map(slide.shapes.map(s=>[s.physicalId,s]));for(const s of slide.shapes)if(s.connection){s.connection.begin=physical.get(s.connection.beginPhysicalId)?.id;s.connection.end=physical.get(s.connection.endPhysicalId)?.id;}
  slides.push(slide);
 }
 return {schema_version:'0.2',file,sha256:hash(file),slideSize:[Number(size.attrs.cx)/E,Number(size.attrs.cy)/E],slideCount:slides.length,slides};
}
if(process.argv[1]?.replaceAll('\\','/').endsWith('/inspect-pptx.mjs')){try{const out=process.argv[process.argv.indexOf('--out')+1];fs.writeFileSync(out,JSON.stringify(inspect(process.argv[2]),null,2)+'\n',{flag:'wx'});}catch(e){console.error(e.stack);process.exitCode=5;}}
