import {threeWay} from '../diff/compare.mjs';
export const POLICY_VERSION='PoC12-protection-0.1';
export const CONTENT=['text','text_format','paragraph_format','body_format','table','chart','media','notes'];
export const LAYOUT=['x','y','w','h','rotation','z_order','parent','slide','geometry'];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function protectedBy(map,entity,attribute,id){
 return map.some(rule=>{
  const matches=rule.scope==='slide'?id===rule.target||entity?.attrs.slide===rule.target:rule.target===id;
  if(!matches)return false;
  return attribute==='$entity'||['all','slide'].includes(rule.scope)||(rule.scope==='content'?CONTENT:rule.scope==='layout'?LAYOUT:[]).includes(attribute);
 });
}
export function planPatch(B,P,D,map){
 if(!Array.isArray(map)||map.some(r=>!['content','layout','all','slide'].includes(r.scope)||!P.entities[r.target]))return {version:POLICY_VERSION,exit_code:2,reasons:[{kind:'invalid_protection_map'}],allowed:[]};
 const three_way=threeWay(B,P,D),reasons=[],allowed=[];
 if(three_way.blocked)reasons.push({kind:'identity_or_unsupported',issues:[...three_way.P.issues,...three_way.D.issues],unsupported:[...three_way.P.unsupported,...three_way.D.unsupported]});
 for(const conflict of three_way.conflicts)reasons.push({kind:'three_way_conflict',conflict});
 for(const row of three_way.D.changes){
  const current=P.entities[row.id];
  if(row.kind==='update'&&current&&same(current.attrs[row.attribute],row.after))continue;
  if(row.kind==='delete'&&!current)continue;
  if(protectedBy(map,current??B.entities[row.id],row.attribute,row.id)){reasons.push({kind:'protected_attribute',id:row.id,attribute:row.attribute});continue;}
  if(row.kind!=='update'||!['text','x','y','w','h','rotation','name'].includes(row.attribute)){reasons.push({kind:'unsupported_patch',id:row.id,attribute:row.attribute});continue;}
  if(!current){reasons.push({kind:'missing_current_entity',id:row.id});continue;}
  allowed.push({...row,before:current.attrs[row.attribute],origin:current.origin});
 }
 return {version:POLICY_VERSION,exit_code:reasons.length?4:0,reasons,allowed,three_way,transaction:'all_or_reject',note:'Local PoC mapping, not a production protection contract. No conflict is auto-resolved.'};
}
