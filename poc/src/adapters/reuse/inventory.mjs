import path from 'node:path';import {parse,children,descendants,child,local,text,canonical} from '../../core/snapshots/xml.mjs';
import {read,put,hash,run} from './prepare.mjs';
export function relationships(pkg,part){const rel=path.posix.join(path.posix.dirname(part),'_rels',path.posix.basename(part)+'.rels');return pkg.parts[rel]?children(parse(pkg.parts[rel]),'Relationship').map(r=>({id:r.a.Id,type:r.a.Type.split('/').at(-1),external:r.a.TargetMode==='External',target:r.a.TargetMode==='External'?r.a.Target:path.posix.normalize(path.posix.join(path.posix.dirname(part),r.a.Target))})):[];}
export function inventory(pkg){
 const pr='ppt/presentation.xml',rels=relationships(pkg,pr),doc=parse(pkg.parts[pr]);
 return descendants(doc,'sldId').map((s,index)=>{
  const part=rels.find(r=>r.id===s.a['r:id'])?.target,slide=parse(pkg.parts[part]);const shapes=[];
  const walk=(n,parent)=>{for(const e of children(n).filter(e=>['sp','grpSp','graphicFrame','pic','cxnSp'].includes(local(e)))){const nv=descendants(e,'cNvPr')[0];shapes.push({name:nv?.a.name,id:nv?.a.id,kind:local(e),parent,text:descendants(e,'t').map(text).join('|'),xml:canonical(e)});if(local(e)==='grpSp')walk(e,nv?.a.name);}};walk(child(child(slide,'cSld'),'spTree'),null);
  const dependencies=[],seen=new Set([part]),queue=[part];while(queue.length){const p=queue.shift();for(const r of relationships(pkg,p)){dependencies.push({from:p,...r,exists:r.external||Object.hasOwn(pkg.parts,r.target)||Object.hasOwn(pkg.binary,r.target),binary_sha256:pkg.binary[r.target]??null});if(!r.external&&!seen.has(r.target)&&Object.hasOwn(pkg.parts,r.target)){seen.add(r.target);queue.push(r.target);}}}
  return {index:index+1,slide_id:s.a.id,part,shapes,dependencies,missing:dependencies.filter(r=>!r.exists)};
 });
}
if(process.argv[1]?.endsWith('inventory.mjs')){const p=run+'/source-package.json',pkg=read(p);put('poc/expected/FX03/source-part-inventory.json',{source:'native-generated source, independent literal spec remains separate',package_sha256:hash(p),slides:inventory(pkg)});}
