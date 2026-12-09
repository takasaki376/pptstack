import path from 'node:path';
import {parse,local,children,child,descendants,text,canonical} from './xml.mjs';
export const RULES_VERSION='PoC11-normalization-0.1';
const stable=v=>JSON.stringify(v);
const texts=n=>descendants(n,'p').map(p=>children(p).map(c=>local(c)==='br'?'\n':local(c)==='r'||local(c)==='fld'?text(child(c,'t')):'').join('')).join('\n');
function rels(pkg,part){const name=path.posix.join(path.posix.dirname(part),'_rels',path.posix.basename(part)+'.rels');const xml=pkg.parts[name];if(!xml)return {};return Object.fromEntries(children(parse(xml),'Relationship').map(r=>[r.a.Id,{type:r.a.Type.split('/').at(-1),external:r.a.TargetMode==='External',target:r.a.TargetMode==='External'?r.a.Target:path.posix.normalize(path.posix.join(path.posix.dirname(part),r.a.Target))}]));}
export function normalize(pkg,{source='unknown',verifiedLineage=false}={}){
 const entities={},issues=[],unsupported=[],pr='ppt/presentation.xml',pres=parse(pkg.parts[pr]),prRel=rels(pkg,pr),order=[];
 function entity(id,attrs,origin){if(entities[id])issues.push({id,reason:'duplicate_identity'});else entities[id]={id,attrs,origin};}
 for(const sl of descendants(pres,'sldId')){
  const sid='slide:'+sl.a.id,part=prRel[sl.a['r:id']]?.target;if(!part||!pkg.parts[part])throw Error('Missing slide relationship');order.push(sid);const doc=parse(pkg.parts[part]),links=rels(pkg,part);const tree=child(child(doc,'cSld'),'spTree');let z=0;
  function walk(container,parent){for(const n of children(container).filter(n=>['sp','grpSp','graphicFrame','pic','cxnSp'].includes(local(n)))){
   const nv=descendants(n,'cNvPr')[0];if(!nv){issues.push({reason:'missing_shape_identity',part});continue;}
   const uuid=(nv.a.descr??'').match(/^UUID=([\da-f-]{36})$/i)?.[1]?.toLowerCase();const id=uuid?'uuid:'+uuid:`${sid}:shape:${nv.a.id}`;
   const props=child(n,'spPr')??child(n,'grpSpPr');const xf=child(props,'xfrm')??child(n,'xfrm');const off=child(xf,'off'),ext=child(xf,'ext');const tx=child(n,'txBody');const attrs={kind:local(n),slide:sid,parent,z_order:z++,name:nv.a.name??'',x:off?.a.x??null,y:off?.a.y??null,w:ext?.a.cx??null,h:ext?.a.cy??null,rotation:xf?.a.rot??'0',geometry:canonical(child(props,'prstGeom')??child(props,'custGeom')),fill:canonical(children(props).find(c=>/^(solidFill|gradFill|pattFill|blipFill|noFill|grpFill)$/.test(local(c)))),line:canonical(child(props,'ln')),text:tx?texts(tx):null,text_format:tx?[...new Set(descendants(tx,'rPr').map(r=>stable(canonical(r))))].sort():null,body_format:tx?canonical(child(tx,'bodyPr')):null,paragraph_format:tx?descendants(tx,'pPr').map(canonical):null,table:null,chart:null,media:null};
   const table=descendants(n,'tbl')[0];if(table)attrs.table=canonical(table);
   const chart=descendants(n,'chart').find(c=>c.a['r:id']);if(chart){const cp=links[chart.a['r:id']]?.target;if(cp&&pkg.parts[cp]){const cd=parse(pkg.parts[cp]);attrs.chart=canonical(child(cd,'chart'));}else unsupported.push({id,reason:'chart_part_unavailable'});}
   const image=descendants(n,'blip')[0];if(image){const r=links[image.a['r:embed']??image.a['r:link']];attrs.media=r?{external:r.external,value:r.external?r.target:pkg.binary[r.target]??null}:null;}
   if(descendants(n,'oleObj').length)unsupported.push({id,reason:'OLE_payload_not_semantically_parsed'});
   entity(id,attrs,{source,part,physical_id:nv.a.id,name:nv.a.name,uuid,coordinate_system:'OOXML parent-space EMU'});if(local(n)==='grpSp')walk(n,id);
  }}walk(tree,null);
  const note=Object.values(links).find(r=>r.type==='notesSlide');let noteText='';if(note&&pkg.parts[note.target]){const nd=parse(pkg.parts[note.target]);for(const sp of descendants(nd,'sp')){const ph=descendants(sp,'ph')[0];if(ph?.a.type==='body')noteText=texts(child(sp,'txBody'));}}
  entity(sid,{notes:noteText,background:canonical(child(child(doc,'cSld'),'bg')),show:doc.a.show??'1'},{source,part});
 }
 entity('deck',{slide_order:order,page_size:child(pres,'sldSz')?.a??null},{source,part:pr});
 if(!verifiedLineage)issues.push({reason:'lineage_not_verified'});
 return {rules_version:RULES_VERSION,source,verified_lineage:verifiedLineage,entities,issues,unsupported};
}
