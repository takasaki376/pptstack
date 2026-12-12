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
 const row={case_id:id,kind:c.kind,policy:c.policy,reopen_ok:after.slides.length===1,checks:[],failures:[],changes:{}};
 const bs=before.slides[0].objects,as=after.slides[0].objects;
 const bNames=bs.map(o=>o.name),aNames=as.map(o=>o.name);
 const sameSet=bNames.length===aNames.length&&bNames.every(n=>aNames.includes(n));
 row.checks.push({name:'shape_set_preserved',pass:sameSet,detail:`before=${bNames.length} after=${aNames.length}`});if(!sameSet)row.failures.push('shape_set_preserved');
 const amap=new Map(as.map(o=>[o.name,o])),bmap=new Map(bs.map(o=>[o.name,o]));
 const changes=[];
 for(const n of bNames){const b=bmap.get(n),a=amap.get(n);if(!a)continue;const d=diffShape(b,a);const td=tableDiff(b,a),cd=chartDiff(b,a);if(d.length||td||cd)changes.push({name:n,fields:[...d,...(td?['table']:[]),...(cd?['chart']:[])],before:{x:b.x,y:b.y,w:b.w,h:b.h,text:b.text,table:b.table,chart:b.chart},after:{x:a.x,y:a.y,w:a.w,h:a.h,text:a.text,table:a.table,chart:a.chart}})}
 row.changes.count=changes.length;row.changes.detail=changes.map(x=>x.name+':'+x.fields.join('+'));
 const fp=as.find(o=>o.name==='FIXED_PAGE');
 row.checks.push({name:'fixed_page_intact',pass:!!fp&&fp.text==='1',detail:fp?`text=${fp.text}`:'missing'});if(!fp||fp.text!=='1')row.failures.push('fixed_page_intact');
 let editPass=false,editDetail='';
 if(c.kind==='COMPARE'){
  const na=changes.find(x=>x.name==='NODE_A'),nb=changes.find(x=>x.name==='NODE_B'),edgeOk=as.find(o=>o.name==='EDGE')?.connector?.begin_name==='NODE_A'&&as.find(o=>o.name==='EDGE')?.connector?.end_name==='NODE_B';
  editPass=!!na&&!!nb&&edgeOk;editDetail=`NODE_A moved=${!!na} NODE_B moved=${!!nb} EDGE connected=${edgeOk}`;
 }else if(c.kind==='CHART'){
  const ch=changes.find(x=>x.name==='CHART');const vals=as.find(o=>o.name==='CHART')?.chart?.series?.[0]?.values;
  editPass=!!ch&&Array.isArray(vals);editDetail=`CHART changed=${!!ch} values=${JSON.stringify(vals)}`;
 }else if(c.kind==='TABLE'){
  const t=changes.find(x=>x.name==='TABLE');editPass=!!t;editDetail=`TABLE changed=${!!t}`;
 }else{
  const note=changes.find(x=>x.name==='LOGO_NOTE'),img=changes.find(x=>x.name==='LOGO_IMG');
  editPass=!!(note||img);editDetail=`LOGO_NOTE changed=${!!note} LOGO_IMG moved=${!!img}`;
 }
 row.checks.push({name:'expected_edit_applied',pass:editPass,detail:editDetail});if(!editPass)row.failures.push('expected_edit_applied');
 const unexpected=changes.filter(x=>!['NODE_A','NODE_B','EDGE','CHART','TABLE','LOGO_NOTE','LOGO_IMG','CASE_TITLE'].includes(x.name));
 row.checks.push({name:'no_unexpected_shape_changes',pass:unexpected.length===0,detail:unexpected.map(x=>x.name).join(',')||'none'});if(unexpected.length)row.failures.push('no_unexpected_shape_changes');
 row.manual_editing='user_confirmed_via_file_change';
 row.pass=row.failures.length===0;
 rows.push(row);
}
const summary={run_id:runId,tag,created_at:new Date().toISOString(),cases:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).map(r=>({id:r.case_id,failures:r.failures,changes:r.changes.detail})),method:'user normal editing in PowerPoint; Ctrl+S overwrite; reopened read-only snapshot diff vs pre-edit snapshot',note:'edit content is user-chosen; verification checks target edit applied, shape set preserved, fixed page intact, no unexpected shape changes'};
put(`${out}/per-case.json`,rows);
put(`${out}/summary.json`,summary);
console.log(JSON.stringify({passed:summary.passed,total:summary.cases,failed:summary.failed},null,2));
