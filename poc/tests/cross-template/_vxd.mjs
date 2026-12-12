import fs from 'node:fs';import path from 'node:path';
const [runId='RUN-PoC05-20261210',tag='edit-verification-001']=process.argv.slice(2);
const root=`poc/runs/${runId}/PoC05`,out=`${root}/${tag}`,exp='poc/expected/FX03/cross-template';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const cases=read(`${exp}/cases.json`).cases;
const TOL=0.5;
const rows=[];
function diffShape(a,b){const d=[];for(const k of ['x','y','w','h'])if(Math.abs((a[k]??0)-(b[k]??0))>TOL)d.push(k);if((a.text??'')!==(b.text??''))d.push('text');if((a.rotation??0)!==(b.rotation??0))d.push('rotation');return d;}
function tableDiff(a,b){if(JSON.stringify(a?.table)!==JSON.stringify(b?.table))return true;return false;}
function chartDiff(a,b){return JSON.stringify(a?.chart)!==JSON.stringify(b?.chart);}
for(const c of cases){
 const id=c.id,dir=`${root}/${id}`;
 const before=read(`${dir}/snapshot.json`),after=read(`${dir}/edited-snapshot.json`);
 const row={case_id:id,kind=c.kind,policy:c.policy,reopen_ok:after.slides.length===1,checks:[],failures:[],changes:{}};