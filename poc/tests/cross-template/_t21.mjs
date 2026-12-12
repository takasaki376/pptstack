import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [runId='RUN-PoC05-20261210',tag='evaluation-001']=process.argv.slice(2);
const root=`poc/runs/${runId}/PoC05`,out=`${root}/${tag}`,exp='poc/expected/FX03/cross-template';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const TOL=0.5,ROT=0.1;
const near=(a,b,t=TOL)=>Math.abs(a-b)<=t;
const rgbInt=hex=>{const h=hex.replace('#','');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return b*65536+g*256+r};
const spec=read(`${exp}/spec.json`),cases=read(`${exp}/cases.json`),keep=read(`${exp}/keep-geometry.json`),adapt=read(`${exp}/adapt-cases.json`),fixed=read(`${exp}/fixed-elements.json`);
const accent=rgbInt(spec.adapt_policy.attribute_conversion.colors.node_fill.hex),white=16777215,black=0;
const runResult=read(`${root}/run-result.json`);
const imageResultsPath=`${root}/image-results.json`;
const imageResults=fs.existsSync(imageResultsPath)?new Map(read(imageResultsPath).map(r=>[r.id,r])):null;
const byId=new Map(cases.cases.map(c=>[c.id,c]));
const rows=[],plan=[];
function check(row,name,pass,detail){row.checks.push({name,pass:!!pass,detail});if(!pass)row.failures.push(name);}
function geom(row,expected,actual,tol=TOL){const f=[];for(const k of ['x','y','w','h'])if(!near(expected[k],actual[k],tol))f.push(`${k}:${expected[k]}!=${actual[k]}`);return f;}
function eq(a,b){return JSON.stringify(a)===JSON.stringify(b);}
for(const c of cases.cases){
 const id=c.id,dir=`${root}/${id}`,row={case_id:id,route:c.route,policy:c.policy,kind=c.kind,checks:[],failures:[]};rows.push(row);