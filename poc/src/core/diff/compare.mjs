const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function diff(before,after){
 const identityIssues=[];
 const anchors=new Map(Object.values(before.entities).filter(e=>e.origin.physical_id).map(e=>[e.origin.part+':'+e.origin.physical_id,e]));
 for(const e of Object.values(after.entities).filter(e=>e.origin.physical_id)){
  const prior=anchors.get(e.origin.part+':'+e.origin.physical_id);
  if(prior&&prior.id!==e.id)identityIssues.push({reason:'physical_identity_changed_or_metadata_missing',before_id:prior.id,after_id:e.id});
 }
 const rows=[];for(const id of new Set([...Object.keys(before.entities),...Object.keys(after.entities)])){
  const a=before.entities[id],b=after.entities[id];const origin={before:a?.origin??{source:before.source},after:b?.origin??{source:after.source}};
  if(!a||!b){rows.push({id,attribute:'$entity',kind:a?'delete':'add',before:a?.attrs??null,after:b?.attrs??null,origin});continue;}
  for(const attribute of new Set([...Object.keys(a.attrs),...Object.keys(b.attrs)]))if(!same(a.attrs[attribute],b.attrs[attribute]))rows.push({id,attribute,kind:'update',before:a.attrs[attribute]??null,after:b.attrs[attribute]??null,origin});
 }
 const issues=[...before.issues,...after.issues,...identityIssues];
 return {changes:rows,issues,unsupported:[...before.unsupported,...after.unsupported],safe_to_classify:issues.length===0};
}
export function threeWay(B,P,D){
 const p=diff(B,P),d=diff(B,D),conflicts=[],candidates=[],keys=new Set();
 for(const row of [...p.changes,...d.changes]){
  const key=row.id+'|'+row.attribute;if(keys.has(key))continue;keys.add(key);
  const ps=p.changes.filter(r=>r.id===row.id),ds=d.changes.filter(r=>r.id===row.id),pa=ps.find(r=>r.attribute===row.attribute),da=ds.find(r=>r.attribute===row.attribute);
  if(ps.length&&ds.length&&(ps.some(r=>r.kind==='delete')||ds.some(r=>r.kind==='delete'))){if(!conflicts.some(r=>r.id===row.id))conflicts.push({id:row.id,kind:'delete_vs_change',P:ps,D:ds});}
  else if(pa&&da&&!same(pa.after,da.after))conflicts.push({id:row.id,attribute:row.attribute,kind:'same_attribute',P:pa,D:da});
  else candidates.push({id:row.id,attribute:row.attribute,classification:pa&&da?'same_result':pa?'P_only':'D_only',change:pa??da});
 }
 const blocked=!p.safe_to_classify||!d.safe_to_classify||p.unsupported.length>0||d.unsupported.length>0;
 return {P:p,D:d,conflicts,candidates,blocked,exit_code:blocked||conflicts.length?4:0,applied:false,note:'Classification only. No PPTX patch or protection implementation.'};
}
