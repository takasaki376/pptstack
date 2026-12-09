import assert from 'node:assert/strict';import {isDeepStrictEqual as same} from 'node:util';import {parse,descendants,local,children,child} from '../../core/snapshots/xml.mjs';import {read,put,run,hash} from './prepare.mjs';import {relationships} from './inventory.mjs';
const revision=process.argv[2]??'001',spec=read('poc/expected/FX03/spec.json'),source=read(run+'/alternative-002/source-snapshot.json'),parts=read('poc/expected/FX03/source-part-inventory.json').slides;
const literal=[];
for(const [i,c]of spec.cases.entries()){
 const s=source.slides[i],get=name=>s.objects.find(o=>o.name===name);assert.equal(get('CASE_TITLE').text,c.title);assert.equal(s.notes,c.notes);for(const target of c.expected_edit_targets)if(target!=='notes')assert.ok(parts[i].shapes.some(o=>o.name===target));
 literal.push({id:c.id,title:true,notes:true,required_edit_names:true});
}
const table=source.slides[3].objects.find(o=>o.table).table;assert.deepEqual(table.slice(1),spec.expected.table);
const chart=source.slides[4].objects.find(o=>o.chart).chart;assert.deepEqual(chart.series[0].values,spec.expected.chart.values);assert.deepEqual(chart.series[0].categories,spec.expected.chart.categories);assert.equal(chart.series[0].name,spec.expected.chart.series);
const group=parts[5].shapes;for(const [parent,names]of [['OUTER',spec.expected.group.outer],['INNER',spec.expected.group.inner]])for(const name of names)assert.ok(group.some(n=>n.name===name&&n.parent===parent));
const conn=source.slides[6].objects.find(o=>o.connector).connector;assert.equal(conn.begin_name,'NODE_A');assert.equal(conn.end_name,'NODE_B');assert.equal(conn.begin_site,4);assert.equal(conn.end_site,2);
assert.deepEqual(source.slides[9].objects.find(o=>o.smartart).smartart.map(n=>n.text),spec.expected.smartart.node_texts);
assert.deepEqual(source.slides[10].effects,spec.expected.animation.targets.map(target=>({target,effect:10,trigger:1,duration:0.5})));
assert.ok(parts[2].dependencies.some(d=>d.type==='image'&&d.target.endsWith('.svg')));assert.ok(parts[4].dependencies.some(d=>d.type==='package'&&d.target.endsWith('.xlsx')));assert.ok(parts[11].dependencies.some(d=>d.type==='audio'&&d.binary_sha256===hash('poc/fixtures/FX03/assets/tone.wav')));
if(revision==='001')put(run+'/source-literal-audit.json',{literal,table:true,chart:true,group:true,connector:true,smartart:true,animation:true,SVG:true,embedded_book:true,audio:true,source_confirmation:'poc/expected/FX03/source-confirmation.json',expected_edit_targets_per_route:spec.cases.reduce((n,c)=>n+c.expected_edit_targets.length,0)});
const src=read(run+'/source-package.json');
function shapeSignatures(pkg,slide){
 const doc=parse(pkg.parts[slide.part]),rels=relationships(pkg,slide.part),names=new Map(descendants(doc,'cNvPr').map(n=>[n.a.id,n.a.name]));
 const canon=n=>{
  if(typeof n==='string')return n;
  if(['creationId','modId'].includes(local(n)))return null;
  const a={};for(const [key,value]of Object.entries(n.a).sort(([a],[b])=>a.localeCompare(b))){if(key.startsWith('xmlns'))continue;let v=value;
   if(key==='id'&&local(n)==='cNvPr')v=n.a.name;
   if(key==='id'&&['stCxn','endCxn'].includes(local(n)))v=names.get(value)??value;
   if(/^r:(id|embed|link|dm|lo|qs|cs)$/.test(key)){const r=rels.find(r=>r.id===value);v=r?{type:r.type,external:r.external,value:r.external?r.target:pkg.binary[r.target]??'XML_role_checked_by_native_and_dependency_inventory'}:value;}
   a[key]=v;
  }const c=n.c.filter(c=>typeof c!=='string'||local(n)==='t'||c.trim()).map(canon).filter(c=>c!==null);
  if(revision!=='001'&&['ext','extLst'].includes(local(n))&&n.c.length&&c.length===0)return null;
  return {n:local(n),a,c};
 };
 const list=children(child(child(doc,'cSld'),'spTree')).filter(n=>['sp','grpSp','graphicFrame','pic','cxnSp'].includes(local(n)));return list.map(n=>({name:descendants(n,'cNvPr')[0].a.name,signature:canon(n)}));
}
const result=[];for(const route of ['single','batch']){
 const target=read(run+'/alternative-002/'+route+'/package.json'),inventory=read(run+'/alternative-002/evaluation-001/'+route+'/S01/metrics.json');
 for(let i=0;i<12;i++){
  const after=read(run+'/alternative-002/evaluation-001/'+route+'/S'+String(i+1).padStart(2,'0')+'/metrics.json').parts.target;
  const a=shapeSignatures(src,parts[i]),b=shapeSignatures(target,after),differences=[];
  function compare(x,y,p=[]){if(same(x,y))return;if(!x||!y||typeof x!=='object'||typeof y!=='object'){const attr=p.at(-1),geometry=['x','y','cx','cy'].includes(attr)&&typeof x==='string'&&typeof y==='string'&&/^[-\d]+$/.test(x)&&/^[-\d]+$/.test(y);differences.push({path:p.join('/'),before:x,after:y,geometry_delta_pt:geometry?Math.abs(Number(x)-Number(y))/12700:null,within_existing_geometry_tolerance:geometry&&Math.abs(Number(x)-Number(y))/12700<=0.5});return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))compare(x[k],y[k],[...p,k]);}
  compare(a,b);const r={route,slide:i+1,source_top_objects:a.length,target_top_objects:b.length,exact_shape_properties:same(a,b),differences,within_declared_semantic_and_geometry_rules:differences.every(d=>d.within_existing_geometry_tolerance),before:a,after:b};result.push(r);
 }
}
put(run+'/shape-property-audit'+(revision==='001'?'':'-'+revision)+'.json',{normalization:'namespace prefixes/physical cNvPr and connector anchors mapped by explicit source shape names; relationship IDs to roles+binary digest; only creationId/modId excluded; revision002 also removes their now-empty extension wrappers, retains raw001. Geometry differences use existing 0.5pt threshold, never applied to text/value/style.',cases:result});
console.log(JSON.stringify(result.map(({before,after,...r})=>r),null,2));
