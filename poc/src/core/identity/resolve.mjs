export function normalizeUuid(value){
 const match=String(value??'').trim().match(/^(?:uuid=)?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);
 return match?match[1].toLowerCase():null;
}
export const observationKey=o=>`${o.slide_id}:${o.physical_id}`;
export const normalizeLogicalTag=value=>String(value??'').trim().toUpperCase();
export const partKey=o=>o.part_uri?`${o.part_uri}:${o.physical_id}`:null;
export function uuidOf(o){return normalizeUuid(o.uuid_tag)||normalizeUuid(o.custom_uuid);}
function index(rows,key){const m=new Map();for(const row of rows){const k=key(row);if(k===null||k===undefined||k==='')continue;if(!m.has(k))m.set(k,[]);m.get(k).push(row);}return m;}
const idOf=o=>o.logical_id??o.name;
export function compareCandidate(before,after,method){
 const keys={slide_id:o=>String(o.slide_id),shape_id:o=>o.com_shape_id==null?null:String(o.com_shape_id),native_pair:o=>o.com_shape_id==null?null:observationKey(o),name:o=>o.name,
  tags:o=>normalizeLogicalTag(o.logical_tag)||null,com_name:o=>o.com_name??null,uuid_tag:o=>normalizeUuid(o.uuid_tag),custom_uuid:o=>normalizeUuid(o.custom_uuid),part:o=>partKey(o)};
 if(!keys[method])throw Error('unknown candidate');const key=keys[method],a=index(before.objects,key),b=index(after.objects,key);
 const matches=[],ambiguous=[],unmatched=[];
 for(const o of after.objects){const k=key(o),old=a.get(k)??[],current=b.get(k)??[];if(old.length===1&&current.length===1)matches.push({observation:observationKey(o),before_id:idOf(old[0])});else if(old.length||current.length>1)ambiguous.push({observation:observationKey(o),reason:'missing_unique_key',candidate_count:old.length});else unmatched.push(observationKey(o));}
 return {method,matches,ambiguous,unmatched,duplicate_groups:[...b].filter(([k,v])=>v.length>1).map(([key,v])=>({key,observations:v.map(observationKey)})),scope_warning:'Standalone field is compared for diagnosis, not considered safe authorization'};
}
export function resolveIdentity(before,after,{verifiedLineage=false}={}){
 const oldUuid=index(before.objects,uuidOf),postUuid=index(after.objects,uuidOf),oldNative=index(before.objects.filter(o=>o.com_shape_id!=null),observationKey),oldParts=index(before.objects,partKey);
 const matches=[],ambiguous=[],newObjects=[],assigned=new Set(),unknown=[];
 const collisions=[...postUuid].filter(([uuid,rows])=>rows.length>1).map(([uuid,rows])=>({kind:'uuid',uuid,observations:rows.map(observationKey)}));
 for(const [tag,rows] of index(after.objects,o=>normalizeLogicalTag(o.logical_tag)||null))if(rows.length>1)collisions.push({kind:'logical_tag',tag,observations:rows.map(observationKey)});
 const slideGroups=index(after.slides??[],o=>o.tag||null);for(const [tag,rows]of slideGroups)if(rows.length>1)collisions.push({kind:'slide_tag',tag,slide_ids:rows.map(s=>s.id)});
 const pushAmbiguous=(o,reason,candidates=[])=>ambiguous.push({observation:observationKey(o),reason,candidates:[...new Set(candidates)]});
 for(const o of after.objects){
  const u=uuidOf(o),tag=normalizeUuid(o.uuid_tag),custom=normalizeUuid(o.custom_uuid),native=verifiedLineage&&o.com_shape_id!=null?(oldNative.get(observationKey(o))??[]):[];
  const part=verifiedLineage?(oldParts.get(partKey(o))??[]):[];
  if(tag&&custom&&tag!==custom){pushAmbiguous(o,'tag_custom_uuid_conflict');continue;}
  if(!verifiedLineage){pushAmbiguous(o,'document_lineage_not_verified',(oldUuid.get(u)??[]).map(idOf));continue;}
  const anchors=native.length===1?native:part.length===1?part:[];
  if(anchors.length===1){
   const prior=anchors[0],priorUuid=uuidOf(prior);
   if(u&&priorUuid&&u!==priorUuid){pushAmbiguous(o,'physical_uuid_conflict',[idOf(prior),...(oldUuid.get(u)??[]).map(idOf)]);continue;}
   if(o.logical_tag&&prior.logical_tag&&normalizeLogicalTag(o.logical_tag)!==normalizeLogicalTag(prior.logical_tag)){pushAmbiguous(o,'physical_logical_tag_conflict',[idOf(prior)]);continue;}
   if(assigned.has(idOf(prior))){pushAmbiguous(o,'repeated_native_anchor',[idOf(prior)]);continue;}
   matches.push({observation:observationKey(o),before_id:idOf(prior),basis:native.length?'native_and_uuid_or_external_ledger':'package_part_and_external_ledger',uuid:u});assigned.add(idOf(prior));continue;
  }
  const candidates=oldUuid.get(u)??[];
  if(u&&candidates.length===1&&(postUuid.get(u)??[]).length===1&&!assigned.has(idOf(candidates[0]))){
   matches.push({observation:observationKey(o),before_id:idOf(candidates[0]),basis:'unique_uuid_after_native_change',uuid:u});assigned.add(idOf(candidates[0]));
  }else if(u&&candidates.length){pushAmbiguous(o,'copy_or_uuid_collision',candidates.map(idOf));}
  else unknown.push(o);
 }
 const unmatchedBefore=before.objects.filter(o=>!assigned.has(idOf(o)));
 for(const o of unknown){if(unmatchedBefore.length===0)newObjects.push({observation:observationKey(o),reason:'complete_verified_baseline_accounted_for',uuid:uuidOf(o),requires_initial_identity:!uuidOf(o)});else pushAmbiguous(o,'unidentified_with_unmatched_predecessors',unmatchedBefore.map(idOf));}
 const possiblyAmbiguous=new Set(ambiguous.flatMap(a=>a.candidates));
 const removed=verifiedLineage?unmatchedBefore.filter(o=>!possiblyAmbiguous.has(idOf(o))).map(idOf):[];
 const withheld=unmatchedBefore.filter(o=>!verifiedLineage||possiblyAmbiguous.has(idOf(o))).map(idOf);
 return {method:'uuid_tags_parts_external_ledger',verified_lineage:verifiedLineage,matches,new_objects:newObjects,removed,ambiguous,withheld_predecessors:withheld,duplicate_groups:collisions,
  write_allowed:ambiguous.length===0&&collisions.length===0&&newObjects.every(o=>!o.requires_initial_identity),stop_exit_code:ambiguous.length||collisions.length||newObjects.some(o=>o.requires_initial_identity)?4:0,
  note:'No name or position matching. Ambiguous objects remain in reported population; no patch is applied.'};
}
export function requireWritable(result){if(!result.write_allowed){const e=new Error('Identity uncertainty/collision/uninitialized element: write stopped');e.code=4;throw e;}return true;}
