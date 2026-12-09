import {isDeepStrictEqual as same} from 'node:util';
export function logicalLink(link,deck){if(!link)return null;const {subaddress,...rest}=link;if(!subaddress)return {...rest,internal_target:null};const [id]=subaddress.split(',');const target=deck.slides.find(s=>String(s.slide_id)===id);return {...rest,internal_target:target?(target.index??target.name):'UNRESOLVED:'+subaddress};}
export function compareSlide(before,after,bdeck,adeck){
 const changes=[];for(const field of ['name','design','layout','follow_background','display_master','notes','effects'])if(!same(before[field],after[field]))changes.push({scope:'slide',field,before:before[field],after:after[field]});
 const a=new Map(before.objects.map(o=>[o.name,o])),b=new Map(after.objects.map(o=>[o.name,o]));
 for(const name of new Set([...a.keys(),...b.keys()])){const x=a.get(name),y=b.get(name);if(!x||!y){changes.push({scope:'object',name,field:'$object',before:x??null,after:y??null});continue;}
  for(const field of Object.keys(x)){if(field==='links'){const old=logicalLink(x.links,bdeck),now=logicalLink(y.links,adeck);if(!same(old,now))changes.push({scope:'object',name,field,before:old,after:now});}
   else if(['x','y','w','h','rotation'].includes(field)){if(Math.abs(x[field]-y[field])>(field==='rotation'?0.1:0.5))changes.push({scope:'object',name,field,before:x[field],after:y[field]});}
   else if(!same(x[field],y[field]))changes.push({scope:'object',name,field,before:x[field],after:y[field]});
  }
 }
 return {pass:changes.length===0,changes,source_objects:before.objects.length,target_objects:after.objects.length};
}
