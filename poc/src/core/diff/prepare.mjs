import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {parse,serialize,descendants,children,child,local} from '../snapshots/xml.mjs';
const root=process.cwd(),run='poc/runs/RUN-PoC11-20261208/PoC11',base='poc/fixtures/FX05/base/B.pptx';
const pkg=JSON.parse(fs.readFileSync(run+'/B-package.json')),B=JSON.parse(fs.readFileSync('poc/fixtures/FX05/base/B.design.json'));
const write=(p,x)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');};
const id=name=>'uuid:'+Object.values(B.entities).find(e=>e.origin.name===name).origin.uuid;
const specs=[
 ['text-ja','S01-E03','text','text','利用者編集による比較条件の更新'],
 ['text-number','S02-E03','text','text','比較金額 753 → 763'],
 ['font-size','S01-E04','text_format','font','sz','2800'],
 ['font-bold','S01-E04','text_format','font','b','1'],
 ['font-italic','S01-E04','text_format','font','i','1'],
 ['font-underline','S01-E04','text_format','font','u','sng'],
 ['font-color','S01-E04','text_format','font-color','FF0000'],
 ['fill','S01-E04','fill','fill','00AA00'],
 ['line-color','S01-E04','line','line-color','FF0000'],
 ['line-width','S01-E04','line','line-width','50800'],
 ['geometry','S01-E04','geometry','geometry','ellipse'],
 ['move-x','S01-E04','x','transform','x','1800000'],
 ['move-y','S01-E04','y','transform','y','2500000'],
 ['resize-w','S01-E04','w','transform','cx','3000000'],
 ['resize-h','S01-E04','h','transform','cy','2000000'],
 ['rotation','S01-E04','rotation','transform','rot','1800000'],
 ['notes-ja','slide:256','notes','notes','継続議論：前回合意を維持する'],
 ['notes-number','slide:257','notes','notes','評価期間は5年、回収額は763'],
 ['table-text','S03-E03','table','table','比較条件更新'],
 ['table-value','S03-E03','table','table','763'],
 ['chart-value','S04-E03','chart','chart','763'],
 ['chart-label','S04-E03','chart','chart-label','更新系列'],
 ['add-shape','S01-E10','$entity','add','00000000-0000-4000-8000-000000009999'],
 ['delete-shape','S01-E10','$entity','delete'],
 ['reorder-slides','deck','slide_order','reorder-slides'],
 ['reorder-shapes','S01-E09','z_order','reorder-shapes'],
 ['paragraph-align','S01-E04','paragraph_format','paragraph','algn','r'],
 ['body-margin','S01-E04','body_format','body','lIns','254000'],
 ['rename','S01-E04','name','rename','PoC11 renamed box'],
 ['nested-group-move','S05-E04','x','transform','x','6500000']
];
const jobs=[],cases=[];
function el(n,a={},c=[]){return{n,a,c};}
function setChild(parent,name,node){const found=child(parent,name);if(found)parent.c[parent.c.indexOf(found)]=node;else parent.c.push(node);}
function edit(spec){
 const [,target,attribute,op,v1,v2]=spec;const entity=B.entities[target]??B.entities[id(target)];const part=entity.origin.part;const docs=new Map();const get=p=>{if(!docs.has(p))docs.set(p,parse(pkg.parts[p]));return docs.get(p);};
 const doc=get(part);let node;if(target.startsWith('S'))node=descendants(doc,'cNvPr').find(n=>n.a.name===target);function findOwner(n){if(children(n).some(c=>descendants(c,'cNvPr').includes(node)||c===node)){for(const c of children(n))if(['sp','grpSp','graphicFrame','pic','cxnSp'].includes(local(c))&&descendants(c,'cNvPr').includes(node)){if(descendants(c,'cNvPr')[0]===node)return c;const deep=findOwner(c);if(deep)return deep;}}for(const c of children(n)){const result=findOwner(c);if(result)return result;}}const shape=node?findOwner(doc):null;
 const props=shape?(child(shape,'spPr')??child(shape,'grpSpPr')):null;const xf=shape?(child(props,'xfrm')??child(shape,'xfrm')):null;
 let expected=[{id:entity.id,attribute}];
 if(op==='text')descendants(shape,'t')[0].c=[v1];
 else if(op==='font'){for(const p of descendants(shape,'p'))for(const r of children(p,'r')){let rpr=child(r,'rPr');if(!rpr){rpr=el('a:rPr');r.c.unshift(rpr);}rpr.a[v1]=v2;}}
 else if(op==='font-color'){for(const r of descendants(shape,'r')){let rp=child(r,'rPr');if(!rp){rp=el('a:rPr');r.c.unshift(rp)}setChild(rp,'solidFill',el('a:solidFill',{},[el('a:srgbClr',{val:v1})]));}}
 else if(op==='fill')setChild(props,'solidFill',el('a:solidFill',{},[el('a:srgbClr',{val:v1})]));
 else if(op.startsWith('line-')){let ln=child(props,'ln');if(!ln){ln=el('a:ln');props.c.push(ln);}if(op==='line-width')ln.a.w=v1;else setChild(ln,'solidFill',el('a:solidFill',{},[el('a:srgbClr',{val:v1})]));}
 else if(op==='geometry')child(props,'prstGeom').a.prst=v1;
 else if(op==='transform'){if(v1==='rot')xf.a.rot=v2;else child(xf,['x','y'].includes(v1)?'off':'ext').a[v1]=v2;}
 else if(op==='notes'){/* Native PowerPoint notes writer handles this after package preparation. */}
 else if(op==='table')descendants(shape,'tbl')[0]&& (descendants(descendants(shape,'tbl')[0],'t')[op==='table'&&spec[0]==='table-value'?3:0].c=[v1]);
 else if(op==='chart'||op==='chart-label'){const cp=Object.keys(pkg.parts).find(p=>/^ppt\/charts\/chart\d+\.xml$/.test(p));const cd=get(cp);if(op==='chart'){const values=descendants(cd,'val')[0];descendants(values,'v')[0].c=[v1];}else descendants(cd,'v')[0].c=[v1];}
 else if(op==='rename')node.a.name=v1;
 else if(op==='paragraph'){const p=descendants(shape,'p')[0];let pp=child(p,'pPr');if(!pp){pp=el('a:pPr');p.c.unshift(pp)}pp.a[v1]=v2;}
 else if(op==='body')descendants(shape,'bodyPr')[0].a[v1]=v2;
 else if(op==='delete'||op==='add'||op==='reorder-shapes'){const tree=child(child(doc,'cSld'),'spTree');if(op==='delete')tree.c.splice(tree.c.indexOf(shape),1);else if(op==='add'){const clone=structuredClone(shape);const cn=descendants(clone,'cNvPr')[0];cn.a.id='9999';cn.a.name='PoC11_ADDED';cn.a.descr='UUID='+v1;const nvpr=descendants(clone,'nvPr')[0];if(nvpr)nvpr.c=[];tree.c.push(clone);expected=[{id:'uuid:'+v1,attribute:'$entity'}];}else{const a=tree.c.indexOf(shape);const other=children(tree).filter(n=>['sp','grpSp','graphicFrame','pic','cxnSp'].includes(local(n))).at(-1);const b=tree.c.indexOf(other);[tree.c[a],tree.c[b]]=[tree.c[b],tree.c[a]];expected.push({id:id('S01-E10'),attribute:'z_order'});}}
 else if(op==='reorder-slides'){const lst=descendants(doc,'sldIdLst')[0];[lst.c[0],lst.c[1]]=[lst.c[1],lst.c[0]];}
 else throw Error('unknown op');
 return {parts:Object.fromEntries([...docs].map(([p,d])=>[p,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+serialize(d)])),expected};
}
for(const [i,spec] of specs.entries()){
 const c='change-'+String(i+1).padStart(2,'0')+'-'+spec[0],dir=run+'/'+c;fs.mkdirSync(dir,{recursive:true});const e=edit(spec),out=dir+'/P.pptx';jobs.push({action:'write',input:path.resolve(base),output:path.resolve(out),parts:e.parts});cases.push({case_id:c,group:'known_change',source:'controlled OOXML mutation; native validation pending',operation:spec,expected:e.expected,critical:['text','table','chart','notes','delete','add','reorder-slides'].includes(spec[3]),P:out});
}
for(let i=1;i<=10;i++){const c='unchanged-'+String(i).padStart(2,'0'),dir=run+'/'+c;fs.mkdirSync(dir,{recursive:true});const out=dir+'/P.pptx';if(i<=3)fs.copyFileSync(base,out);else if(i<=5)jobs.push({action:'repack',input:path.resolve(base),output:path.resolve(out)});else if(i===6){const cp='docProps/core.xml';jobs.push({action:'write',input:path.resolve(base),output:path.resolve(out),parts:{[cp]:pkg.parts[cp].replace(/(<dcterms:modified[^>]*>)[^<]*/,'$12020-01-01T00:00:00Z')}});}else fs.copyFileSync(base,out);cases.push({case_id:c,group:'unchanged',source:i<=3?'copy':i<=5?'ZIP order and timestamps':i===6?'document modified timestamp':i<=8?'PowerPoint save-only pending':'PowerPoint reopen-only pending',expected:[],P:out});}
write('poc/expected/FX05/diff/operations.json',{version:'0.1',authorship:'Fixed operation ledger before executing comparison; not generated from comparator output',counting:'30 independent changed input packages; attribute observations count separately (shape reorder=2); no-change packages=10; conflicts and ambiguities are separate populations',baseline_sha256:crypto.createHash('sha256').update(fs.readFileSync(base)).digest('hex'),cases});
write(run+'/mutation-requests-001.json',jobs);
write('poc/fixtures/FX05/three-way/lineage.json',{baseline:base,baseline_sha256:crypto.createHash('sha256').update(fs.readFileSync(base)).digest('hex'),lineage:'All controlled P copies originate from fixed B. No imported unknown deck accepted.',design:'B.design.json copied and explicitly patched; no PPTX write-back performed',identity:'UUID uniqueness mandatory; missing/duplicate/contradictory identity stops classification. No name/position similarity matching.'});
console.log('Prepared',cases.length,'independent cases;',jobs.length,'package write jobs');
