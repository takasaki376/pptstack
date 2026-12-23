import fs from 'node:fs';
import crypto from 'node:crypto';
const base='poc/runs/RUN-PoC15-20261220-001/PoC15/W02';
const changed=[];
for(const name of ['generate','prototype']){
 const p=`${base}/input/${name}.json`,archive=`${base}/input/${name}-v001.json`;
 if(fs.existsSync(archive))throw Error('revision already exists');
 fs.copyFileSync(p,archive,fs.constants.COPYFILE_EXCL);
 const spec=JSON.parse(fs.readFileSync(p,'utf8'));spec.authoring_revision='0.2';
 for(const c of spec.cases)if(c.family==='vertical'&&c.defect_intent){c.rect.left+=320;changed.push({input:name,region_id:c.region_id,left:c.rect.left});}
 fs.writeFileSync(p,JSON.stringify(spec,null,2)+'\n');
 if(name==='generate'){
  fs.copyFileSync('poc/fixtures/FX08/text-cases.json',`${base}/input/text-cases-v001.json`,fs.constants.COPYFILE_EXCL);
  fs.writeFileSync('poc/fixtures/FX08/text-cases.json',JSON.stringify(spec,null,2)+'\n');
 }
}
const intentPath='poc/expected/FX08/expected-intent.json';
fs.copyFileSync(intentPath,`${base}/input/expected-intent-v001.json`,fs.constants.COPYFILE_EXCL);
const intent=JSON.parse(fs.readFileSync(intentPath,'utf8'));
intent.input_sha256=crypto.createHash('sha256').update(fs.readFileSync('poc/fixtures/FX08/text-cases.json')).digest('hex');
fs.writeFileSync(intentPath,JSON.stringify(intent,null,2)+'\n');
fs.writeFileSync(`${base}/input-revision-001.json`,JSON.stringify({at:new Date().toISOString(),reason:'Prototype showed vertical frame overflow reaching outside the slide. Move defective vertical frames rightward within their panels to isolate frame overflow from slide-boundary clipping; labels/text/metrics unchanged.',changed},null,2)+'\n',{flag:'wx'});
console.log(changed);
