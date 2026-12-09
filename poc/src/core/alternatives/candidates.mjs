import {normalize as legacy} from '../snapshots/normalize.mjs';
import {parse,children,child,descendants,canonical,local,text} from '../snapshots/xml.mjs';
import {resolveIdentity} from '../identity/resolve.mjs';
// External lineage is operator-maintained, not inferred from a copied UUID or name.
export function identityB(before,after,context={}){
 const verified=context.verifiedLineage===true&&context.beforeDocument===context.afterDocument&&!!context.beforeDocument;
 return resolveIdentity(before,after,{verifiedLineage:verified});
}
export function normalizeB(pkg,options){
 const snapshot=legacy(pkg,options);
 for(const e of Object.values(snapshot.entities)){
  if(!e.origin.physical_id||e.attrs.text===null)continue;
  const doc=parse(pkg.parts[e.origin.part]);
  const node=['sp','grpSp','graphicFrame','pic','cxnSp'].flatMap(type=>descendants(doc,type)).find(n=>descendants(n,'cNvPr')[0]?.a.id===e.origin.physical_id);
  const body=child(node,'txBody');
  // Paragraph/run order, empty runs, field identity, line breaks and explicit/default
  // properties survive. Inherited appearance is deliberately unresolved, never guessed.
  e.attrs.text_format={representation:'ordered-ranges-v1',appearance:'unresolved_inheritance',paragraphs:children(body,'p').map(p=>{
   let offset=0;return {default:canonical(child(child(p,'pPr'),'defRPr')),end:canonical(child(p,'endParaRPr')),runs:children(p).filter(n=>['r','br','fld'].includes(local(n))).map(n=>{
    const value=local(n)==='br'?'\n':text(child(n,'t')),start=offset;offset+=value.length;
    return {kind:local(n),start,end:offset,text:value,field:local(n)==='fld'?n.a:null,properties:canonical(child(n,'rPr'))};
   })};
  })};
 }
 snapshot.rules_version='T01-023-ordered-ranges-0.1';return snapshot;
}
