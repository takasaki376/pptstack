import fs from 'node:fs';import path from 'node:path';
const [runId='RUN-PoC05-20261210',tag='edit-verification-001']=process.argv.slice(2);
const root=`poc/runs/${runId}/PoC05`,out=`${root}/${tag}`,exp='poc/expected/FX03/cross-template';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const cases=read(`${exp}/cases.json`).cases;
const notesExpPath=`${exp}/notes-expectations.json`;
const notesExp=fs.existsSync(notesExpPath)?read(notesExpPath).cases:null;
const TOL=0.5;
const GEOM=['x','y','w','h'];
const rows=[];
function diffShape(a,b){const d=[];for(const k of [...GEOM,'text','rotation'])if(k==='text'?((a.text??'')!==(b.text??'')):Math.abs((a[k]??0)-(b[k]??0))>TOL)d.push(k);return d;}
function tableDiff(a,b){return JSON.stringify(a?.table)!==JSON.stringify(b?.table);}
function chartDiff(a,b){return JSON.stringify(a?.chart)!==JSON.stringify(b?.chart);}
const moved=f=>f.some(k=>GEOM.includes(k));
const hasText=f=>f.includes('text');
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
 const byName=n=>changes.find(x=>x.name===n);
 const title=byName('CASE_TITLE');
 const titleOk=!!title&&hasText(title.fields);
 let editDetail='',editPass=false;
 if(c.kind==='COMPARE'){
  const na=byName('NODE_A'),nb=byName('NODE_B'),edge=byName('EDGE');
  const edgeObj=as.find(o=>o.name==='EDGE');
  const edgeOk=edgeObj?.connector?.begin_name==='NODE_A'&&edgeObj?.connector?.end_name==='NODE_B'&&!!edge&&moved(edge.fields);
  editPass=titleOk&&!!na&&moved(na.fields)&&!!nb&&moved(nb.fields)&&edgeOk;
  editDetail=`CASE_TITLE text=${!!titleOk} NODE_A moved=${!!(na&&moved(na.fields))} NODE_B moved=${!!(nb&&moved(nb.fields))} EDGE follow=${edgeOk}`;
 }else if(c.kind==='CHART'){
  const ch=byName('CHART');
  const chartOk=!!ch&&ch.fields.includes('chart')&&moved(ch.fields);
  editPass=titleOk&&chartOk;
  editDetail=`CASE_TITLE text=${!!titleOk} CHART data+moved=${chartOk}`;
 }else if(c.kind==='TABLE'){
  const t=byName('TABLE');
  const tableOk=!!t&&t.fields.includes('table')&&moved(t.fields);
  editPass=titleOk&&tableOk;
  editDetail=`CASE_TITLE text=${!!titleOk} TABLE cell+moved=${tableOk}`;
 }else{
  const note=byName('LOGO_NOTE'),img=byName('LOGO_IMG');
  const noteOk=!!note&&hasText(note.fields),imgOk=!!img&&moved(img.fields);
  editPass=titleOk&&noteOk&&imgOk;
  editDetail=`CASE_TITLE text=${!!titleOk} LOGO_NOTE text=${noteOk} LOGO_IMG moved=${imgOk}`;
 }
 row.checks.push({name:'expected_edit_applied',pass:editPass,detail:editDetail});if(!editPass)row.failures.push('expected_edit_applied');
 const allowed=new Set(['CASE_TITLE','NODE_A','NODE_B','EDGE','CHART','TABLE','LOGO_NOTE','LOGO_IMG']);
 const unexpected=changes.filter(x=>!allowed.has(x.name));
 row.checks.push({name:'no_unexpected_shape_changes',pass:unexpected.length===0,detail:unexpected.map(x=>x.name).join(',')||'none'});if(unexpected.length)row.failures.push('no_unexpected_shape_changes');
 if(notesExp){const ne=notesExp[id];const notesOk=after.slides[0].notes===ne.expected_notes;row.checks.push({name:'notes_preserved',pass:notesOk,detail:`got=${JSON.stringify(after.slides[0].notes)} exp=${JSON.stringify(ne.expected_notes)}`});if(!notesOk)row.failures.push('notes_preserved')}
 row.manual_editing='user_confirmed_via_file_change';
 row.pass=row.failures.length===0;
 rows.push(row);
}
const summary={run_id:runId,tag,created_at:new Date().toISOString(),cases:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).map(r=>({id:r.case_id,failures:r.failures,changes:r.changes.detail})),method:'user normal editing in PowerPoint; Ctrl+S overwrite; reopened read-only snapshot diff vs pre-edit snapshot',required_ops:'all cases: CASE_TITLE text edit + target shape move; COMPARE: NODE_A/NODE_B move + EDGE follow; CHART: chart data edit; TABLE: cell edit; LOGO: LOGO_NOTE text + LOGO_IMG move (instruction section 4-3)',note:'edit content is user-chosen; verification checks each required op applied per kind, shape set preserved, fixed page intact, notes preserved, no changes outside allowed shape names'};
put(`${out}/per-case.json`,rows);
put(`${out}/summary.json`,summary);
console.log(JSON.stringify({passed:summary.passed,total:summary.cases,failed:summary.failed},null,2));
