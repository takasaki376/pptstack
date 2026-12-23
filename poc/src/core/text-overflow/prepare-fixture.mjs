import fs from 'node:fs';
import crypto from 'node:crypto';
const base='poc/runs/RUN-PoC15-20261220-001/PoC15/W02';
const mode=process.argv[2];
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n',{flag:'wx'});
const baseline='resources/presentation-baselines/user-default/v1/baseline.pptx';
const template={baseline,baseline_sha256:read('resources/presentation-baselines/user-default/v1/manifest.json').sha256};
if(mode==='init'){
 fs.mkdirSync(`${base}/input`,{recursive:true});
 const ps='poc/src/adapters/text-overflow/fixture.ps1',b=fs.readFileSync(ps);
 if(b[0]!==239||b[1]!==187||b[2]!==191)fs.writeFileSync(ps,Buffer.concat([Buffer.from([239,187,191]),b]));
 put(`${base}/input/calibrate.json`,{...template,action:'calibrate',text:'収容境界の確認です。'});
 console.log('Calibration input fixed');
}else if(mode==='cases'){
 const cp=`${base}/calibrate/generation.json`,cal=read(cp);
 if(!cal.success||!cal.reopened||cal.calibration_after?.space_within!==1||cal.calibration_after?.font_size!==18)throw Error('calibration not accepted');
 const h=cal.calibration_after.bound_height;
 if(!(h>10&&h<50))throw Error('unexpected calibration height');
 const families=[
  ['kinsoku',['kinsoku_ja'],'日本語・禁則','（確認事項）「数値と文章を照合する」。句読点や括弧の位置を保ち、内容を確認します。'],
  ['url',['alnum_mix','long_url'],'英数・URL','参照URL https://example.test/path/A1B2C3D4'],
  ['bullet',['line_break','bullet'],'改行・箇条書き','前提を確認する\n数値を照合する\n結果を保存する'],
  ['vertical',['vertical'],'縦書き','縦書きの文章を読みやすく配置して内容を確認します。'],
  ['rotation',['rotation'],'回転','回転文字の確認です。\n文章と図形を保持します。'],
  ['table',['table_cell'],'表セル','表セルの確認です。'],
  ['group',['group'],'グループ内','グループ内の文章です。\n承認文と出所を保持します。'],
  ['font',['font_substitution'],'未導入フォント指定','代替フォントでも文章を読めるか確認します。\n指定した内容と文字を保持します。'],
  ['boundary',['boundary_pm1pt'],'収容境界±1pt','収容境界の確認です。'],
  ['edge',['slide_boundary'],'スライド右端','スライド境界の文章です。\n末尾の内容まで確認します。']
 ];
 let cases=[];
 for(let f=0;f<families.length;f++)for(let j=0;j<5;j++)for(const defect of [false,true]){
  const [family,features,display_kind,text]=families[f];
  const caseId=`${defect?'D':'N'}${String(f*5+j+1).padStart(3,'0')}`;
  const source=family==='boundary'?text:family==='url'?text:`${text}${['table','group'].includes(family)?'':`（${j+1}）`}`;
  const missing=defect&&['table','group'].includes(family);
  cases.push({case_id:caseId,family,features,display_kind,source_text:source,creation_text:missing?source.slice(0,-5):source,intended_class:defect?(missing?'missing_text':family==='edge'?'slide_outside':'frame_overflow'):null,role:'body',intended_major:missing,kind:['table','group'].includes(family)?family:'textbox',font_name:family==='font'?'FX08_NotInstalled_20261220':'Yu Gothic',orientation:family==='vertical'?4:1,rotation:family==='rotation'?25:0,wordwrap:family==='url'&&defect?0:-1,bullet:family==='bullet',defect_intent:defect,variant:j+1});
 }
 let seed=20261220;
 function random(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
 const edge=cases.filter(c=>c.family==='edge');const rest=cases.filter(c=>c.family!=='edge');
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
 const ordered=Array(100).fill(null);
 for(let i=0;i<5;i++){
  ordered[(i*5)*4+3]=edge.filter(c=>c.defect_intent)[i];
  ordered[(i*5+2)*4+3]=edge.filter(c=>!c.defect_intent)[i];
 }
 let n=0;
 cases=ordered.map((v,i)=>{
  const c=v??rest[n++];const slot=i%4;const px=slot%2===0?24:492;const py=slot<2?70:300;
  let rect={left:px+14,top:py+42,width:414,height:c.defect_intent?14:130};
  if(c.family==='url')rect.width=c.defect_intent?90:414;
  if(c.family==='vertical'){rect.width=c.defect_intent?20:130;rect.height=c.defect_intent?60:140;}
  if(c.family==='rotation'){rect.width=270;rect.height=c.defect_intent?12:90;rect.top=py+62;}
  if(c.family==='table'){rect.width=414;rect.height=140;}
  if(c.family==='group'){rect.width=414;rect.height=110;}
  if(c.family==='boundary'){rect.width=400;rect.height=h+8+(c.defect_intent?-1:1);}
  if(c.family==='edge'){rect={left:c.defect_intent?930:720,top:py+42,width:210,height:120};}
  return {...c,region_id:`R${String(i+1).padStart(3,'0')}`,slide:Math.floor(i/4)+1,slot,panel_left:px,panel_top:py,rect,calibration_ref:c.family==='boundary'?{path:cp,sha256:hash(cp),base_height:h+8,delta_pt:c.defect_intent?-1:1}:null};
 });
 const spec={...template,schema_version:'0.1',action:'fixture',seed:20261220,calibration:{path:cp,sha256:hash(cp)},cases};
 fs.mkdirSync('poc/fixtures/FX08',{recursive:true});
 put('poc/fixtures/FX08/text-cases.json',spec);
 put(`${base}/input/generate.json`,spec);
 const proto=[];
 for(const [fam] of families){const c=cases.find(c=>c.family===fam&&!c.defect_intent);proto.push(c);}
 for(const fam of ['vertical','boundary'])proto.push(cases.find(c=>c.family===fam&&c.defect_intent));
 const normalized=proto.map((c,i)=>{
  const px=i%2===0?24:492,py=i%4<2?70:300;
  const dx=px-c.panel_left,dy=py-c.panel_top;
  const rect=c.family==='edge'?{...c.rect,top:c.rect.top+dy}:{...c.rect,left:c.rect.left+dx,top:c.rect.top+dy};
  return {...c,region_id:`P${String(i+1).padStart(3,'0')}`,slide:Math.floor(i/4)+1,panel_left:px,panel_top:py,rect};
 });
 put(`${base}/input/prototype.json`,{...spec,cases:normalized});
 put('poc/expected/FX08/expected-intent.json',{status:'intent_only_not_human_ground_truth',input_sha256:hash('poc/fixtures/FX08/text-cases.json'),cases:cases.map(c=>({case_id:c.case_id,region_id:c.region_id,source_text:c.source_text,intended_class:c.intended_class,features:c.features,role:c.role,intended_major:c.intended_major}))});
 const features=[...new Set(cases.flatMap(c=>c.features))];
 put('poc/expected/FX08/coverage.json',{count:cases.length,intended_defects:cases.filter(c=>c.defect_intent).length,intended_normal:cases.filter(c=>!c.defect_intent).length,features:features.map(feature=>({feature,defects:cases.filter(c=>c.features.includes(feature)&&c.defect_intent).map(c=>c.region_id),normal:cases.filter(c=>c.features.includes(feature)&&!c.defect_intent).map(c=>c.region_id)})),classes:[...new Set(cases.filter(c=>c.intended_class).map(c=>c.intended_class))]});
 console.log('Fixed 100 cases, 50/50, '+features.length+' feature groups; 12 prototype regions');
}else throw Error('use init or cases');
