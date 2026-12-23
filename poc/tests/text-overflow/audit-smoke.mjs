import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {zipEntries,zipWrite} from '../../src/core/offslide-badges/zip.mjs';
const base='poc/runs/RUN-PoC15-20261220-001/PoC15/trials/004';
const out='poc/runs/RUN-PoC15-20261220-001/PoC15/W01-acceptance-001';
if(fs.existsSync(out))throw Error('audit output exists');fs.mkdirSync(out,{recursive:true});
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const expected=`${base}/input/smoke-expected.json`;
const rows=[];
for(const mode of ['normal','missing_com','frame_wrong','pptx_changed','png_wrong_case']){
 const dir=`${out}/${mode}`;fs.mkdirSync(dir);
 for(const id of ['S001','S002'])fs.cpSync(`${base}/${id}`,`${dir}/${id}`,{recursive:true,errorOnExist:true,force:false});
 const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
 if(mode==='missing_com')fs.renameSync(`${dir}/S002/com-observations.json`,`${dir}/S002/com-observations.removed.json`);
 if(mode==='frame_wrong'){
  const p=`${dir}/S001/com-observations.json`,j=json(p);j.slides[0].shapes.find(s=>s.name==='SMOKE-S001-R1').frame.WordWrap=0;fs.writeFileSync(p,JSON.stringify(j));
 }
 if(mode==='pptx_changed'){
  const p=`${dir}/S001/S001-normal.pptx`,z=zipEntries(p);
  const entries=z.names.map(name=>({name,data:name==='ppt/slides/slide1.xml'?z.get(name).toString('utf8').replace('スモーク正常領域です。','正常領域です。'):z.get(name)}));
  fs.writeFileSync(p,zipWrite(entries));
  const genP=`${dir}/S001/generate-result.json`,gen=json(genP);gen.output_sha256=hash(p);fs.writeFileSync(genP,JSON.stringify(gen));
  const obsP=`${dir}/S001/xml-observations.json`;
  const r=spawnSync(process.execPath,['poc/src/core/text-overflow/inspect-pptx.mjs',p,'--out',obsP],{encoding:'utf8'});
  if(r.status!==0)throw Error(r.stderr);
 }
 if(mode==='png_wrong_case')fs.copyFileSync(`${dir}/S002/slide-1.png`,`${dir}/S001/slide-1.png`);
 const result=`${dir}/result.json`;
 const r=spawnSync(process.execPath,['poc/src/core/text-overflow/verify-smoke.mjs','--expected',expected,'--run',dir,'--out',result],{encoding:'utf8'});
 const value=json(result);
 const failures=Object.values(value.cases).flatMap(c=>c.com_xml.checks.filter(x=>!x.pass).map(x=>x.name));
 const required={missing_com:'com.input_hash_matches_pptx',frame_wrong:'com.SMOKE-S001-R1.com.wordwrap_-1',pptx_changed:'com.input_hash_matches_pptx',png_wrong_case:'png.actual_bytes_hash'}[mode];
 const pass=mode==='normal'?r.status===0&&value.overall.com_xml==='pass':r.status===5&&failures.includes(required);
 rows.push({mode,exitCode:r.status,expectedRejection:required??null,failures,pass,result});
}
const source=JSON.parse(fs.readFileSync(`${base}/smoke-result.json`,'utf8'));
const observed={run:base,core:source.overall.com_xml,image:source.overall.image_capability,cases:Object.fromEntries(Object.entries(source.cases).map(([id,v])=>[id,{core:v.com_xml.verdict,image:v.image_capability}]))};
const result={at:new Date().toISOString(),rows,observed,pass:rows.every(r=>r.pass),limitations:['Image candidate is separately evaluated and may be unsupported; no 100-case detector accuracy is claimed.']};
fs.writeFileSync(`${out}/audit.json`,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));if(!result.pass)process.exitCode=1;
