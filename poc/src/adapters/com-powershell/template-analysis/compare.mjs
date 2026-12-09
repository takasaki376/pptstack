import assert from 'node:assert/strict';
export function detectMappings(snapshot){
 return snapshot.slides.slice(0,6).map(slide=>({layout:slide.layout,title:slide.shapes.find(s=>s.placeholder===1)?.name??null,body:slide.shapes.find(s=>s.placeholder===2||s.name==='BODY_REGION')?.name??null,candidates:slide.shapes.filter(s=>s.name.startsWith('TITLE_')).map(s=>s.name),requires_confirmation:!slide.shapes.some(s=>s.placeholder===1)}));
}
export function compareTemplate(result,spec,template,mapping){
 const failures=[];const check=(condition,metric,expected,actual)=>{if(!condition)failures.push({metric,expected,actual});};
 const before=result.before,after=result.after;
 check(before.width===template.width&&after.width===template.width,'width',template.width,after.width);
 check(before.height===template.height&&after.height===template.height,'height',template.height,after.height);
 check(before.masters.length===2&&after.masters.length===2,'masters',2,after.masters.length);
 check(before.masters.every(m=>m.layouts.length===3),'layouts_per_master',3,before.masters.map(m=>m.layouts.length));
 for(let m=0;m<2;m++){
  const master=before.masters[m];
  check(['FIXED_LOGO','FIXED_FOOTER'].every(n=>master.shapes.some(s=>s.name===n)),'independent_fixed_elements',true,master.shapes.map(s=>s.name));
  const rgb=spec.masters[m].accent1.match(/../g).map(x=>parseInt(x,16));
  check(master.colors[4]===rgb[0]+256*rgb[1]+65536*rgb[2],'independent_theme_accent',spec.masters[m].accent1,master.colors[4]);
  check(master.fonts.every(f=>f.major===spec.font&&f.minor===spec.font),'independent_theme_fonts',spec.font,master.fonts);
 }
 check(JSON.stringify(before.masters)===JSON.stringify(after.masters),'master_theme_layout_fixed_exact',before.masters,after.masters);
 check(after.slides.length===12,'slide_count',12,after.slides.length);
 check(JSON.stringify(before.slides)===JSON.stringify(after.slides.slice(0,6)),'original_slides_preserved',true,false);
 const cases=[];
 for(let i=0;i<6;i++){
  const old=before.slides[i],out=after.slides[i+6],errors=[];
  const demand=(c,metric,expected,actual)=>{if(!c)errors.push({metric,expected,actual});};
  demand(out.layout===old.layout&&out.design===old.design,'layout_master_relation',old.layout,out.layout);
  const titleName=old.shapes.find(s=>s.placeholder===1)?.name??(i===2?mapping.master1_title:mapping.master2_title);
  const bodyName=old.shapes.find(s=>s.placeholder===2||s.name==='BODY_REGION')?.name;
  demand(out.shapes.find(s=>s.name===titleName)?.text===spec.title,'title_content',spec.title,out.shapes.find(s=>s.name===titleName)?.text);
  demand(out.shapes.find(s=>s.name===bodyName)?.text===spec.body,'body_content',spec.body,out.shapes.find(s=>s.name===bodyName)?.text);
  let maxGeometry=0;
  for(const s of old.shapes){
   const actual=out.shapes.find(x=>x.name===s.name);demand(!!actual,'shape_preserved:'+s.name,true,!!actual);if(!actual)continue;
   for(const key of ['x','y','w','h']){const delta=Math.abs(actual[key]-s[key]);maxGeometry=Math.max(maxGeometry,delta);demand(delta<=spec.criteria.geometry_pt,'geometry:'+s.name+'.'+key,0.5,delta);}
   demand(Math.abs(actual.rotation-s.rotation)<=spec.criteria.rotation_degrees,'rotation:'+s.name,0.1,Math.abs(actual.rotation-s.rotation));
   if(![titleName,bodyName].includes(s.name))demand(JSON.stringify(s)===JSON.stringify(actual),'untouched_shape:'+s.name,s,actual);
  }
  const nodes=out.shapes.filter(s=>s.name.startsWith('CONTENT_NODE_')),arrows=out.shapes.filter(s=>s.name.startsWith('CONTENT_ARROW_'));
  demand(nodes.length===3&&arrows.length===2,'native_diagram',5,nodes.length+arrows.length);
  for(let n=0;n<3;n++){demand(nodes[n]?.text===spec.diagram_labels[n],'diagram_text',spec.diagram_labels[n],nodes[n]?.text);demand(nodes[n]?.fill_theme===5,'diagram_theme_reference',5,nodes[n]?.fill_theme);}
  cases.push({layout:old.layout,pass:errors.length===0&&failures.length===0,max_geometry_delta_pt:maxGeometry,failures:errors});
 }
 return {pass:!failures.length&&cases.every(c=>c.pass),failures,cases,unintended_master_growth:after.masters.length-before.masters.length};
}
