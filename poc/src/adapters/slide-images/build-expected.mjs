import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=process.cwd();
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>{if(fs.existsSync(p))throw new Error('Preserve '+p);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const snaps=read('poc/work/PoC08/survey/selected-snapshot.json');
// criteria.yaml is YAML; extract needed criterion blocks via text scan.
const critText=fs.readFileSync('poc/config/criteria.yaml','utf8');
function critMeta(id){
 const i=critText.indexOf('"id": "'+id+'"');
 if(i<0)return null;
 const seg=critText.slice(i,i+4500);
 const get=k=>{const m=seg.match(new RegExp('"'+k+'": ("([^"]*)"|[^,\\n]+)'));return m?m[2]!==undefined?m[2]:m[1].trim():null};
 return {id,version:get('version'),metric:get('metric'),value:get('value'),unit:get('unit'),population:get('population'),approval_status:get('approval_status')};
}
const CRIT_IDS=['PoC08-success','PoC08-mapping','PoC08-dimensions','PoC08-missing','PoC08-performance','PoC08-dynamic','COMMON-pixel','COMMON-changed','COMMON-ssim','COMMON-resolution','COMMON-warmup','COMMON-repeats'];
const CRITS=Object.fromEntries(CRIT_IDS.map(id=>[id,critMeta(id)]));
const PLAN='tasks/instructions/T01/T01-013.md';
const meta={
 IMG01:{src:'FX02',reason:'16:9テンプレート代表（M1-L1標準レイアウト）。3種サイズのうち基準16:9'},
 IMG02:{src:'FX02',reason:'4:3テンプレート代表（B.pptx 720x540）'},
 IMG03:{src:'FX02',reason:'独自比率テンプレート代表（C.pptx 800x650）'},
 IMG04:{src:'FX03',reason:'透過PNG(raster.png RGBA)+トリミング画像（S02）'},
 IMG05:{src:'FX03',reason:'SVGベクター素材（S03）'},
 IMG06:{src:'FX03',reason:'接続線+日本語ノード（S07）'},
 IMG07:{src:'FX03',reason:'クリック順アニメーション2件（S11 ANIM_A→ANIM_B）'},
 IMG08:{src:'FX03',reason:'約2秒合成音声メディア（S12 AUDIO 2000ms）'},
 IMG09:{src:'FX06',reason:'通常図解 D01-N比較表（review-editable-001/01-editable.pptx）'},
 IMG10:{src:'FX06',reason:'高密度図解 D07-Hプロセスフロー(21obj/5conn)（02-editable.pptx）'},
 IMG11:{src:'FX06',reason:'自由/複合配置 X04上下複合(38obj/5conn/4grp)（06-editable.pptx 修正済みX系）'},
 IMG12:{src:'FX07',reason:'G01棒グラフ（updated-review-editable.pptx=最終データ版）'},
 IMG13:{src:'FX07',reason:'G02折れ線グラフ（updated版）'},
 IMG14:{src:'FX07',reason:'G03積み上げグラフ（updated版）'},
 IMG15:{src:'FX07',reason:'G04ドーナツグラフ（updated版）'},
 IMG16:{src:'FX07',reason:'G05 WF分解（updated版）'},
 IMG17:{src:'FX07',reason:'G06散布図（updated版）'},
 IMG18:{src:'FX07',reason:'G07ヒストグラム（updated版）'},
 IMG19:{src:'FX07',reason:'T01通常表（updated版）'},
 IMG20:{src:'FX07',reason:'T02結合セル表（updated版）'}
};
const dynSpec={
 IMG07:{kind:'dynamic',frame:'show_start_before_any_click',trigger:'mouse_click',order:['ANIM_A','ANIM_B'],note:'静止PNG期待状態=ショー開始直後・未クリックのフレーム。クリック順再生は静止画合格と別記録'},
 IMG08:{kind:'dynamic',frame:'show_start_before_any_click',trigger:'mouse_click_on_AUDIO_shape',media:'AUDIO type=2 length_ms=2000 play_on_entry=0 loop=0',note:'音声はPNGに含まれない。再生有無/約2秒挙動を別記録'}
};
const sizes=[1920,960,2560];
const groupOf=s=>{
 const r=s.width/s.height;
 if(Math.abs(r-16/9)<0.01)return 'source-169.pptx';
 if(Math.abs(r-4/3)<0.01)return 'source-43.pptx';
 return 'source-custom.pptx';
};
const cases=snaps.map(s=>{
 const m=meta[s.logical_id];
 const W=s.width,H=s.height;
 const objects=s.objects||[];
 const exp={texts:[],tables:[],charts:[],notes:s.notes??'',effects:s.effects??[],media:0,pictures:0,connectors:0,groups:0,smartart:0,links:0};
 const elements=[];
 for(const o of objects){
  if(o.text)exp.texts.push({name:o.name,text:o.text});
  if(o.table)exp.tables.push({name:o.name,rows:o.table});
  if(o.chart)exp.charts.push({name:o.name,series:o.chart.series});
  if(o.media)exp.media++;
  if(o.type===13)exp.pictures++;
  if(o.connector)exp.connectors++;
  if(o.type===6)exp.groups++;
  if(o.smartart)exp.smartart++;
  if(o.links)exp.links++;
  elements.push(o);
 }
 const g=groupOf(s);
 const page=[...snaps].sort((a,b)=>a.logical_id.localeCompare(b.logical_id)).filter(x=>groupOf(x)===g).findIndex(x=>x.logical_id===s.logical_id)+1;
 return {id:s.logical_id,original_id:s.slide_name,source_group:m.src,source_path:s.source_path,source_sha256:hash(path.join(root,s.source_path)),slide_index:s.slide_index,slide_name:s.slide_name,slide_id:s.slide_id,layout:s.layout,slide_size_pt:[W,H],aspect:+(W/H).toFixed(6),reason:m.reason,
  expected_state:dynSpec[s.logical_id]||{kind:'static',frame:'show_start',note:'静止画。ショー開始フレームを独立基準とする'},
  review_file:g,review_page:page,picture_name:'SLIDE_IMAGE_'+s.logical_id,
  fonts:[...new Set(objects.map(o=>o.font&&o.font.name).filter(Boolean))],
  expected:{...exp,object_count:objects.length,elements:elements.map(o=>({name:o.name,type:o.type,x:o.x,y:o.y,w:o.w,h:o.h,rotation:o.rotation??0,text:o.text??null,crop:o.crop??null,media:o.media??null,connector:o.connector??null,links:o.links??null}))},
  outputs:sizes.map(w=>({tag:'main',width:w,height:Math.round(w*H/W),reps:w===1920?3:1}))};
});
put('poc/expected/PoC08/selection.json',{version:'0.2',created_before_execution:true,task:'T01-013',poc:'PoC08',count:cases.length,cases,sources:Object.fromEntries([...new Set(cases.map(c=>c.source_path))].map(p=>[p,{sha256:hash(path.join(root,p))}]))});
// ---------- coverage.json: element-level rows ----------
const rows=[];let rn=0;
const crit=(id)=>CRITS[id];
function row(criterion_id,case_id,element,expected,auto_check,human_item_id,evidence_path,applies,reason,feature,plan_ref){
 rn++;
 const c=crit(criterion_id)||{};
 rows.push({row_id:'COV-'+String(rn).padStart(3,'0'),criterion_id,criterion_version:c.version??null,criterion_metric:c.metric??null,criterion_value:c.value??null,criterion_unit:c.unit??null,criterion_population:c.population??null,approval_status:c.approval_status??'proposed_unapproved',
  plan_ref,case_id,logical_slide_id:case_id,element,expected,auto_check,human_item_id,evidence_path,applies,reason,feature:feature||[],status:'pending'});
}
const RUN='poc/runs/RUN-PoC08-<run>/PoC08';
for(const cs of cases){
 const cid=cs.id;
 row('PoC08-success',cid,{id:'slide_export',attribute:'png_output'},{main_reps:3,extra_sizes:[960,2560]},{method:'export manifest count+decode+hash',script:'poc/src/core/slide-images/evaluate.mjs'},null,RUN+'/manifest.json','yes','20枚×3回=60主出力+40追加出力の個別結果',[],PLAN+' §3.2/§5.2');
 row('PoC08-mapping',cid,{id:'logical_id',attribute:'file_naming_and_order'},{files:`${cid}-w{1920,960,2560}-r{1..3}.png`,order:'selection order preserved'},{method:'manifest id set == IMG01..20, no dup/missing/stale'},{},null,RUN+'/manifest.json','yes','論理ID命名・ページ順取り違え・重複・古い出力流用を検出',[],PLAN+' §5.2');
 row('PoC08-dimensions',cid,{id:'png_size',attribute:'width_height'},{widths:[1920,960,2560],heights:cs.outputs.map(o=>o.height),rule:'round(w*H/W)'},{method:'decode PNG dims vs expected; aspect ratio check'},{},null,RUN+'/image-results.json','yes','寸法・比率一致100%基準',[],PLAN+' §5.3/criteria COMMON-resolution');
 // content elements
 for(const el of cs.expected.elements){
  const isText=el.text!=null&&el.text!=='';
  const attr=[el.type===13?'picture':el.type===6?'group':el.connector?'connector':el.media?'media':el.table?'table':el.chart?'chart':isText?'text':'shape',el.name].join(':');
  const expVal=el.table?{name:el.name,rows:el.table}:el.chart?{name:el.name,series:el.chart.series}:el.media?{name:el.name,media:el.media}:el.connector?{name:el.name,connector:el.connector}:isText?{name:el.name,text:el.text}:{name:el.name,type:el.type};
  const feats=[];
  if(isText&&/[\u3040-\u30ff\u4e00-\u9fff]/.test(el.text))feats.push('japanese_text');
  if(el.type===13){feats.push('picture');if(el.crop&&(el.crop.left||el.crop.right||el.crop.top||el.crop.bottom))feats.push('cropped_image');if(el.crop&&el.crop.alpha!==undefined)feats.push('alpha_image');}
  if(el.type===28)feats.push('svg_vector');
  if(el.chart)feats.push('chart');
  if(el.table)feats.push('table');
  if(el.connector)feats.push('connector');
  if(el.media)feats.push('media');
  if(el.type===6)feats.push('group');
  if(el.name&&/^FIXED_/.test(el.name))feats.push('fixed_element');
  if(el.links)feats.push('hyperlink');
  row('PoC08-missing',cid,{id:el.name,attribute:attr},expVal,{method:'post-export structure snapshot vs selection.expected + PNG region check',script:'poc/src/core/slide-images/evaluate.mjs'},null,RUN+'/structure/'+cid+'.snapshot.json','yes','要素別の欠落・置換・切れを照合。SSIMが高くても小要素欠落は失敗',feats,PLAN+' §5.4');
 }
 // notes element
 row('PoC08-missing',cid,{id:'slide_notes',attribute:'notes_text'},{text:cs.expected.notes||''},{method:'notes preserved in source deck; PNGはノートを含まないため構造側で照合',script:'poc/src/core/slide-images/evaluate.mjs'},null,RUN+'/structure/'+cid+'.snapshot.json','yes','ノートはPNGに映らない。素材側のノート保全と画像内容を分離して記録',cs.expected.notes?['notes']:[],PLAN+' §7(ノート分離)');
 // image diff rows (show reference = machine; normal view = human)
 row('COMMON-changed',cid,{id:'show_pixels',attribute:'changed_rate'},{threshold:'<=0.01 after fixed mask',rule:'RGB any channel diff >8/255'},{method:'ImageMetrics.cs ChangedRate vs show reference (1920w main rep1)',script:'poc/src/adapters/slide-images/compare-images.ps1'},null,RUN+'/image-results.json','yes','共通画像差基準(提案)。マスクは事前固定のみ',[],PLAN+' §5.3/criteria COMMON-changed');
 row('COMMON-ssim',cid,{id:'show_ssim',attribute:'ssim'},{threshold:'>=0.99'},{method:'ImageMetrics.cs SSIM vs show reference',script:'poc/src/adapters/slide-images/compare-images.ps1'},null,RUN+'/image-results.json','yes','共通画像差基準(提案)',[],PLAN+' §5.3/criteria COMMON-ssim');
 row('COMMON-resolution',cid,{id:'resolution',attribute:'compare_size'},{main:'1920w proportional height',extra:'960/2560 dimension+content check, auxiliary compare rule fixed beforehand'},{method:'aux compare: downscale main PNG to extra width? record rule',script:'poc/src/core/slide-images/evaluate.mjs'},null,RUN+'/image-results.json','yes','追加サイズは寸法と内容を全件確認。補助比較基準は実行前固定',[],PLAN+' §3.2/§5.3');
 row('COMMON-pixel',cid,{id:'pixel_rule',attribute:'diff_boundary'},{rule:'RGBいずれかの差が8/255超'},{method:'same as COMMON-changed',script:'poc/src/adapters/slide-images/compare-images.ps1'},null,RUN+'/image-results.json','yes','差分境界の定義一致',[],PLAN+' §5.3');
 // normal view human row
 row('PoC08-missing',cid,{id:'normal_view',attribute:'human_visual_compare'},{compare:'edit-UI screenshot slide region vs main PNG; 日本語/図表/画像/透過/線/ロゴの欠落・置換'},{method:'human checklist item',script:null},'H-'+cid+'-normal',RUN+'/../review/manual-answer.md','yes','通常表示基準は人手比較。編集UI含む元スクショとスライド領域切出を記録',[],PLAN+' §4.1/§6.2');
 // stability across 3 reps
 row('PoC08-success',cid,{id:'rep_stability',attribute:'3rep_pairwise'},{rule:'3回相互の差分を別集計(参考値、合否はrep1基準との比較)'},{method:'pairwise ChangedRate/SSIM rep1-2,rep1-3,rep2-3',script:'poc/src/core/slide-images/evaluate.mjs'},null,RUN+'/image-results.json','yes','3回相互の安定性は別集計',[],PLAN+' §5.3');
 // dynamic
 if(cs.expected_state.kind==='dynamic'){
  row('PoC08-dynamic',cid,{id:'dynamic_playback',attribute:'animation_or_audio'},{spec:cs.expected_state},{method:'show-mode captures + timeline records + human playback check',script:null},'H-'+cid+'-dynamic',RUN+'/dynamic/'+cid+'.json','yes','静止画像合格とは別欄。クリック順/再生状態を記録',[],PLAN+' §3.2/§4.1/§6.2');
 }
 // R08 transfer row
 row('R08-transfer',cid,{id:'image_transfer',attribute:'single_picture_insert'},{dest:'image-editable deck same review_file/page',picture_name:cs.picture_name,rule:'1ページ1画像、元比率、単一画像、ネイティブ再構成なし'},{method:'post-transfer snapshot: 1 picture obj, embedded image hash==PNG(decoded pixels if re-encoded), position/size/aspect, reopen verify',script:'poc/src/core/slide-images/evaluate.mjs'},'H-'+cid+'-move',RUN+'/transfer/'+cid+'.json','yes','local ID(出所:指示書§5.5)。正式基準へ昇格させない',[],PLAN+' §5.5');
 // performance row (batch-level; applies at case level for aggregation)
 row('PoC08-performance',cid,{id:'batch_time',attribute:'warmup1_plus_5'},{rule:'batch total(open→export done)とPNG出力区間の両方、中央値<=60s目安',peak:'owned POWERPNT/worker peak memory with collection method'},{method:'perf-run.ps1 x6 batches; raw values/median/max/peak saved',script:'poc/src/adapters/slide-images/perf-run.ps1'},null,RUN+'/performance.json','yes','予熱1回除外の別5測定。失敗回を成功回へ差替えない',[],PLAN+' §5.7/criteria PoC08-performance');
}
// feature coverage summary rows (element-level assignment proof)
const featureRows=[
 ['japanese_text','日本語文字','IMG04-IMG20 各CASE_TITLE/本文'],
 ['picture','ラスター画像','IMG04(透過PNG+crop)'],
 ['cropped_image','トリミング画像','IMG04'],
 ['svg_vector','SVGベクター','IMG05'],
 ['connector','接続線','IMG06'],
 ['chart','チャート','IMG12-IMG18(G01-G07)'],
 ['table','表','IMG09-IMG11,IMG19-IMG20'],
 ['group','グループ','IMG10,IMG11'],
 ['media','メディア','IMG08(音声)'],
 ['fixed_element','固定要素','IMG01-IMG03(FIXED_PAGE/FIXED_LOGO/FOOTER),IMG04-IMG08(FIXED_PAGE)'],
 ['hyperlink','リンク','該当要素のlinks属性'],
 ['notes','ノート','IMG04-IMG11'],
 ['multi_aspect','複数比率','IMG01(16:9)/IMG02(4:3)/IMG03(800x650)'],
 ['dynamic','動的要素','IMG07(アニメ)/IMG08(音声)'],
 ['high_density','高密度配置','IMG10(21obj)/IMG11(38obj)'],
 ['free_placement','自由/複合配置','IMG11(X04)']
];
put('poc/expected/PoC08/coverage.json',{version:'0.2',created_before_execution:true,task:'T01-013',poc:'PoC08',rows,feature_index:featureRows.map(([f,d,s])=>({feature:f,description:d,covered_by:s})),criteria_source:'poc/config/criteria.yaml PoC08-* + COMMON-pixel/changed/ssim/resolution/warmup/repeats + R08-transfer(local,指示書§5.5) 全てproposed_unapproved',note:'N/A・未確認・失敗・未対応・証跡不足は別status値。分母から隠して削除しない'});
// ---------- reference-manifest.json ----------
const office='Microsoft PowerPoint (COM)';
const fonts=[...new Set(cases.flatMap(c=>c.fonts))];
put('poc/expected/PoC08/reference-manifest.json',{version:'0.2',created_before_execution:true,task:'T01-013',poc:'PoC08',
 method:{show:'自動スライドショー全画面の画面キャプチャ（CopyFromScreen）。黒レターボックス自動検出でスライド領域を切出。PNG出力を正解に使わない独立経路',normal:'編集UIを含む全画面キャプチャ＋スライド領域の自動切出（検出不能時はrect=nullでmanualフラグ）。人手比較専用',operator:'Devin agent (CLI)',captured_at:null},
 environment:{screen_physical:'1920x1200',screen_scale:'PowerPoint logical 1440x900 (約133%)',office_version:null,fonts,criteria_sha256:hash(path.join(root,'poc/config/criteria.yaml')),instruction_sha256:hash(path.join(root,PLAN)),selection_sha256:null,note:'Office版・撮影日時はcapture実行時に確定値で上書きせずrun側environment.jsonへ記録し本manifestへ転記'},
 cases:cases.map(c=>({id:c.id,logical_slide_id:c.id,frame:c.expected_state.frame,
  show_reference:{path:`poc/expected/PoC08/reference/${c.id}/show.png`,full_capture:`poc/expected/PoC08/reference/${c.id}/show-full.png`,crop_rule:'non-black bbox inside 1920x1200 capture (letterbox=RGB 0,0,0)',sha256:null,status:'pending'},
  normal_reference:{path:`poc/expected/PoC08/reference/${c.id}/normal-slide.png`,full_capture:`poc/expected/PoC08/reference/${c.id}/normal-full.png`,crop_rule:'auto-detect slide rect in edit view; recorded rect in capture-log.json',crop_rect:null,sha256:null,comparison:'human_visual_only',status:'pending'},
  dynamic:c.expected_state.kind==='dynamic'?{spec:c.expected_state,records:`poc/runs/<run>/PoC08/dynamic/${c.id}.json`}:null})),
 approval:'proposed_unapproved'});
// ---------- manual-checklist.md/csv (expanded per §6.2) ----------
const dyn={IMG07:'アニメーション：ショー開始後、クリックごとにANIM_A(1回目：準備)→ANIM_B(2回目：確認)の順で出ることを確認。静止PNGは開始フレーム（未クリック）',IMG08:'音声：ショーでAUDIO図形をクリックし約2秒(2000ms)の再生を確認。音はPNGに含まれない'};
let md='# PoC08 代表20枚 画像化 確認チェックリスト\n\n対象：`poc/work/PoC08/<run-id>/review/` の source-169.pptx(17枚)/source-43.pptx(1枚)/source-custom.pptx(1枚) と image-editable-169.pptx/image-editable-43.pptx/image-editable-custom.pptx、contact-sheet.html。\n各ファイルを開き、以下を実施して Ctrl+S → 閉じる → 再開封。全ページの画像は独立しており、1ページの操作は他ページへ反映しません。\n\n各行の操作：\n1. source側の通常表示とスライドショー、対応PNG（contact-sheetの主PNGリンク）を見比べ、日本語/図表/画像/透過/線/ロゴの欠落・置換を確認。\n2. image-editable側でそのページの画像（画像オブジェクト名=SLIDE_IMAGE_<論理ID>）を選択し、右矢印1回で少し右へ移動（単一画像として選択/移動できること。分解されないこと）。移動後は元に戻さない。ページ外にはみ出さない余白を事前に用意済み。\n3. 全ページ終了後にCtrl+S→閉じる→再開封し、移動が保持され警告がないことを確認。\n\n| # | 論理ID | 元ID | source file | page | image file | page | 画像obj名 | 操作前位置(pt) | 操作後期待 | 期待結果 | 種別/備考 |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n';
let csv='row,logical_id,original_id,source_file,source_page,image_file,image_page,picture_name,pos_before_pt,expected_after,note\n';
let r=0;
for(const cs of cases){
 r++;
 const img=cs.review_file.replace('source','image-editable');
 const [W,H]=cs.slide_size_pt;
 const pos=`x=20,y=20,w=${W-40},h=${H-40}`;
 const note=cs.expected_state.kind==='dynamic'?(dyn[cs.id]||'動的'):'';
 const cells=[r,cs.id,cs.original_id,cs.review_file,cs.review_page,img,cs.review_page,cs.picture_name,pos,'xが矢印1回分(>0)増加・ページ内・比率維持','単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし',note||'静止'];
 md+='| '+cells.join(' | ')+' |\n';
 csv+=cells.join(',')+'\n';
}
md+='\n回答形式：「全20枚の表示と画像移動、保存・再開封、動的2例の確認完了／問題：なし」または「問題：ファイル・ページ・症状」。\n';
fs.writeFileSync('poc/expected/PoC08/manual-checklist.md',md);
fs.writeFileSync('poc/expected/PoC08/manual-checklist.csv',csv);
console.log(JSON.stringify({cases:cases.length,coverage:rows.length,features:featureRows.length,groups:{}}));
