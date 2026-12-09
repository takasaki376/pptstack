import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {RUN,read,put,hash} from './io.mjs';
const ledger=read('tasks/task-index.yaml'),task=ledger.tasks.find(t=>t.id==='T01-011');assert.equal(task.status,'TODO');
const contract=JSON.parse(fs.readFileSync(task.instruction_path,'utf8').match(/```json\s*([\s\S]*?)```/)[1]),files=[];
function walk(p){if(fs.statSync(p).isDirectory())for(const n of fs.readdirSync(p))walk(path.join(p,n));else files.push({path:p.replaceAll('\\','/'),sha256:hash(p)});}
for(const p of [...contract.inputs,'tasks/task-index.yaml'])walk(p);
put('tasks/results/T01-011/input-snapshot.json',{started_at:new Date().toISOString(),instruction_sha256:hash(task.instruction_path),contract,files,predecessor:ledger.tasks.find(t=>t.id==='T01-004'),storage:'existing local-only consent; no deletion or push',formal_adoption:false});put('tasks/results/T01-011/ledger-before.json',ledger);
put('tasks/results/T01-011/attempt-001.md','# T01-011 実行結果 attempt-001\n\n- 実行状態：実行中\n- タスク状態：IN_PROGRESS\n- 指示書：tasks/instructions/T01/T01-011.md 0.1\n- 入力・hash：input-snapshot.json\n');
task.status='IN_PROGRESS';task.latest_result='tasks/results/T01-011/attempt-001.md';fs.writeFileSync('tasks/task-index.yaml',JSON.stringify(ledger,null,2)+'\n');
const defs=[
 ['table','比較軸をそろえれば現行と候補の違いを同じ条件で読める'],
 ['paired','現行と将来を同じ位置で対比すれば変更点を特定できる'],
 ['matrix','効果と工数を分けて配置すれば着手すべき領域を判断できる'],
 ['proscons','利点と制約を分けて示せば採用条件を偏りなく確認できる'],
 ['table','選択肢を同じ評価項目で並べれば候補間の優劣を比較できる'],
 ['table','重みと評点を分けて示せば判断基準を追跡できる'],
 ['flow','受付から承認までの順序をつなげば次の作業を判断できる'],
 ['swimlane','担当と工程を別の軸に置けば引き渡しの責任を特定できる'],
 ['roadmap','節目を時間軸に配置すれば実施順序と到達点を確認できる'],
 ['gantt','開始と期間をそろえて示せば作業の重なりを確認できる'],
 ['cycle','確認結果を次の計画へ戻せば反復する関係を追跡できる'],
 ['branch','判断条件を分岐に明示すれば経路を取り違えずに選べる'],
 ['tree','上位指標を要因へ分解すれば検討すべき枝を特定できる'],
 ['pyramid','目的から実行までを積層すれば施策の位置付けを確認できる'],
 ['layers','責務を層で分ければ隣接する機能の境界を確認できる'],
 ['causal','原因から結果への方向を示せば対処する要因を特定できる'],
 ['paired','課題と対応策を一対で結べば対処の抜けを確認できる'],
 ['fishbone','原因を分類して結果へ集めれば検討範囲を構造化できる'],
 ['network','機器と接続を区別して描けば通信経路を追跡できる'],
 ['system','画面と処理と保存先を分ければシステムの責務を確認できる'],
 ['dataflow','データの向きと受け渡しを示せば更新する主体を特定できる'],
 ['org','上位と下位の関係を結べば担当範囲を確認できる'],
 ['radial','中心と関係先を分けて描けば連携する相手を特定できる'],
 ['sequence','主体と時系列を分けて示せば応答の前後関係を追跡できる'],
 ['chart','同じ尺度の棒を並べれば対象間の数量差を比較できる'],
 ['chart','時間順に値をつなげば増減する区間を確認できる'],
 ['chart','内訳を積み上げて示せば総量と構成の違いを比較できる'],
 ['chart','合計に対する構成を示せば大きな割合を確認できる'],
 ['chart','起点から増減を積み上げれば終点に至る寄与を追跡できる'],
 ['chart','二つの数量を座標に置けば値の組み合わせを確認できる'],
 ['chart','同じ幅の区間で度数を示せば分布の偏りを確認できる'],
 ['kpi','値と単位と基準を分けて示せば指標の状態を確認できる'],
 ['summary','中心となる論点と要点を分ければ結論の根拠を確認できる'],
 ['annotated','注釈を対象へ結べば注意すべき場所を特定できる'],
 ['table','確認項目と状態を並べれば未確認の作業を特定できる'],
 ['table','用語と定義を一対で示せば解釈の相違を防げる'],
 ['table','質問と回答を対で置けば確認したい論点へ到達できる']
];
const req=read('docs/requirements/requirements.yaml');assert.equal(req.diagrams.length,37);
const cases=[],catalog=[];
const nodes=(labels,extras={})=>labels.map((label,i)=>({id:'N'+String(i+1).padStart(2,'0'),label,...extras}));
const chain=ns=>ns.slice(1).map((n,i)=>({id:'E'+(i+1),from:ns[i].id,to:n.id,label:'次へ',direction:'forward'}));
function dataFor(type,dense){
 const n=dense?6:3;let ns=[],edges=[],table=null,chart=null,extra={};
 const phases=['受付','振分','入力','照合','承認','完了'];
 if([1,5,6,35,36,37].includes(type)){
  const headers=type===1?['観点','現行','候補']:type===5?['選択肢','効果','工数','条件']:type===6?['評価軸','重み','候補A','候補B']:type===35?['確認項目','状態']:type===36?['用語','定義']:['質問','回答'];
  const rows=Array.from({length:n},(_,i)=>type===1?[['速度','品質','費用','運用','拡張','権限'][i],['手作業','都度確認','個別見積','個別処理','限定','担当別'][i],['定型化','基準統一','明細化','共通化','追加可能','明示管理'][i]]:type===5?['候補'+(i+1),String(3+i%3),String(1+i%3),i%2?'調整が必要':'標準対応']:type===6?['評価軸'+(i+1),'1',String(3+i%2),String(4-i%2)]:type===35?['確認'+(i+1),i%2?'未確認':'確認済み']:type===36?['用語'+(i+1),'同じ意味で用いるために定義を固定する説明'+(i+1)]:['確認事項'+(i+1),'判断条件をそろえてから担当者が回答を確認する'+(i+1)]);
  table={id:'TABLE',headers,rows};
 }else if(type>=25&&type<=31){
  const k=dense?8:4,categories=Array.from({length:k},(_,i)=>type===31?(i*10)+'～'+((i+1)*10):type===26?'期'+(i+1):'区分'+(i+1));
  chart={id:'CHART',kind:['bar','line','stacked','donut','waterfall','scatter','histogram'][type-25],categories,unit:type===31?'件':'万円',series:[{name:type===31?'度数':'系列A',values:Array.from({length:k},(_,i)=>20+(i*7)%35)}]};
  if(type===27)chart.series.push({name:'系列B',values:Array.from({length:k},(_,i)=>10+(i*3)%19)});
  if(type===28){chart.unit='%';chart.series=[{name:'構成',values:dense?[30,20,15,10,8,7,6,4]:[55,20,15,10]}];}
  if(type===30){chart.categories=Array.from({length:k},(_,i)=>(i+1)*10);chart.unit='X=件数、Y=万円';}
  if(type===29){const changes=dense?[-20,30,-10,20,-5,15,-10,10]:[-20,30,-10,20];const values=[100,...changes,100+changes.reduce((a,b)=>a+b,0)];chart.steps=values;chart.categories=['起点',...changes.map((_,i)=>'増減'+(i+1)),'終点'];let total=100;const base=[0],rise=[100],fall=[0];for(const v of changes){base.push(v>=0?total:total+v);rise.push(v>0?v:0);fall.push(v<0?-v:0);total+=v;}base.push(0);rise.push(total);fall.push(0);chart.series=[{name:'基底',values:base,hidden:true},{name:'増加',values:rise},{name:'減少',values:fall}];chart.representation='native stacked decomposition with transparent base; not native xlWaterfall';}
 }else if([2,4,17].includes(type)){
  const left=type===2?['手入力','個別確認','紙で回覧','担当依存','重複登録','都度集計']:type===4?['早く導入','操作が簡単','費用が明確','既存活用','段階拡張','共通化']:['転記が多い','基準が違う','待ちが長い','担当不明','重複がある','見直し不足'];
  const right=type===2?['入力統一','基準を共有','電子で回覧','役割を明示','登録を統合','共通で集計']:type===4?['個別調整','適用範囲','保守負担','互換性','移行手順','権限設計']:['入力を統合','基準を固定','手順を整理','役割を明示','単位を統一','結果を検証'];
  ns=[...left.slice(0,n).map((label,i)=>({id:'L'+(i+1),label,side:'left',row:i})),...right.slice(0,n).map((label,i)=>({id:'R'+(i+1),label,side:'right',row:i}))];if(type!==4)edges=ns.filter(a=>a.side==='left').map((a,i)=>({id:'E'+i,from:a.id,to:'R'+(i+1),label:type===17?'対策':'変更',direction:'forward'}));extra.column_labels=type===2?['As-Is','To-Be']:type===4?['メリット','制約']:['課題','対策'];
 }else if([13,22].includes(type)){
  ns=[{id:'ROOT',label:type===13?'売上':'本部',level:0,order:0}];const branchCount=dense?3:2;for(let i=0;i<branchCount;i++){const id='BR'+i;ns.push({id,label:(type===13?['件数','単価','構成']:['企画部','運用部','品質部'])[i],level:1,order:i});edges.push({id:'ER'+i,from:'ROOT',to:id,label:'',direction:'forward'});for(let j=0;j<(dense?3:2);j++){const kid='LEAF'+i+j;ns.push({id:kid,label:type===13?['新規','継続','追加'][j]+(i+1):'担当'+(i+1)+(j+1),level:2,order:i*(dense?3:2)+j});edges.push({id:'EL'+i+j,from:id,to:kid,label:'',direction:'forward'});}}
 }else if(type===3){ns=nodes(Array.from({length:dense?8:4},(_,i)=>'施策'+(i+1))).map((a,i)=>({...a,quadrant:i%4}));extra.axes=['工数：小→大','効果：低→高'];
 }else if(type===12){ns=[{id:'START',label:'受付'},{id:'DECIDE',label:'条件を満たす',shape:'diamond'},{id:'YES',label:'承認'},{id:'NO',label:'修正'},{id:'END',label:'完了'}];edges=[['START','DECIDE','確認'],['DECIDE','YES','はい'],['DECIDE','NO','いいえ'],['YES','END','処理'],['NO','START','戻す']].map(([from,to,label],i)=>({id:'E'+i,from,to,label,direction:'forward'}));if(dense){ns.push({id:'VERIFY',label:'再検証'});edges.push({id:'E5',from:'NO',to:'VERIFY',label:'補足',direction:'forward'});}
 }else if(type===14||type===15){ns=nodes((type===14?dense?['目的','戦略','方針','施策','実行','確認']:['方針','施策','実行']:dense?['利用者','画面','サービス','業務処理','データ','基盤']:['画面','業務','データ']));
 }else if(type===16||type===18){ns=nodes((dense?['人員不足','入力遅延','基準相違','確認重複','権限不明','連絡待ち']:['入力遅延','確認重複','連絡待ち']));ns.push({id:'RESULT',label:'処理が遅延',role:'result'});edges=ns.filter(n=>n.id!=='RESULT').map((a,i)=>({id:'E'+i,from:a.id,to:'RESULT',label:type===18?'要因':'影響',direction:'forward'}));
 }else if(type===24){ns=nodes((dense?['利用者','画面','受付','業務','AI','検証','DB','監査']:['利用者','API','DB']),{role:'actor'});extra.messages=Array.from({length:dense?12:4},(_,i)=>({id:'MSG'+i,from:ns[i%(ns.length-1)].id,to:ns[(i%(ns.length-1))+1].id,label:i%2?'応答'+(i+1):'要求'+(i+1),order:i}));edges=extra.messages.map(m=>({...m,direction:'forward'}));
 }else if([19,20,21,23].includes(type)){
  const labels=dense?['利用者','サーバー','AI','DB','文書','リスク']:['利用者','サーバー','DB'];ns=nodes(labels).map((a,i)=>({...a,icon:({利用者:'person',サーバー:'server',AI:'ai',DB:'db',文書:'document',リスク:'risk'})[a.label],layer:i%3}));edges=chain(ns);if(type===23)edges=ns.slice(1).map((a,i)=>({id:'E'+i,from:ns[0].id,to:a.id,label:'連携',direction:'forward'}));if(type===21)edges=edges.map((e,i)=>({...e,label:i%2?'参照':'登録'}));
 }else if(type===32){ns=nodes(Array.from({length:n},(_,i)=>'指標'+(i+1))).map((a,i)=>({...a,value:80+i*5,unit:'件',baseline:100}));
 }else if(type===33||type===34){ns=[{id:'CENTER',label:type===33?'判断の論点':'対象機能'},...nodes(Array.from({length:n},(_,i)=>type===33?'根拠'+(i+1):'注釈'+(i+1)))];edges=ns.slice(1).map((a,i)=>({id:'E'+i,from:a.id,to:'CENTER',label:'',direction:'forward'}));
 }else {ns=nodes((type===11?['計画','実行','確認','改善','共有','見直し']:phases).slice(0,n));if(type===8)ns=ns.map((a,i)=>({...a,lane:i%3}));if(type===9)ns=ns.map((a,i)=>({...a,time:i*2+1}));if(type===10)ns=ns.map((a,i)=>({...a,start:i,duration:2+i%3}));edges=type===10?[]:chain(ns);if(type===11)edges.push({id:'LOOP',from:ns.at(-1).id,to:ns[0].id,label:'反復',direction:'forward'});}
 return {nodes:ns,edges,table,chart,...extra};
}
for(let i=0;i<37;i++){
 const [family,head]=defs[i],type=i+1;catalog.push({id:'D'+String(type).padStart(2,'0'),source_key:req.diagrams[i].local_key,title:req.diagrams[i].title,family,kata:'purpose-based structural match; task-defined 37 retained, not replaced by skill catalog',head});
 for(const variant of ['N','H']){
  const input=dataFor(type,variant==='H'),id='D'+String(type).padStart(2,'0')+'-'+variant,c={id,type,variant,title:req.diagrams[i].title,head,family,input,font:variant==='H'?11:14,layout:'full',region:{x:50,y:166,w:860,h:278},legend:'青＝主な対象・増加／橙＝制約・減少／灰＝補助',source:'出所：FX06自作合成。数値は架空の検証値。',notes:'T01-011の固定例。実データ・採用済み仕様ではない。',capacity:{expected:'fits_at_declared_density',node_count:input.nodes.length,edge_count:input.edges.length,table_rows:input.table?.rows.length??0,chart_points:input.chart?.categories.length??0,body_font:variant==='H'?11:14,automatic_shrink:false}};cases.push(c);
 }
}
const freeNodes=[{id:'HUMAN',label:'利用者',icon:'person',position:[0.06,0.12]},{id:'AI',label:'AI',icon:'ai',position:[0.43,0.02]},{id:'DB',label:'DB',icon:'db',position:[0.75,0.56]},{id:'RISK',label:'リスク',icon:'risk',position:[0.08,0.65]},{id:'DOC',label:'文書',icon:'document',position:[0.45,0.65]}];
cases.push({id:'X01',type:'custom',variant:'custom',title:'独自マスタ',head:'確認と差戻しを組み合わせれば独自の承認経路を表現できる',family:'registered',master:'review-loop',font:14,layout:'full',region:{x:50,y:166,w:860,h:278},input:{nodes:[{id:'A',label:'受付'},{id:'B',label:'判断'},{id:'C',label:'承認'},{id:'D',label:'差戻し'}],edges:[{id:'E1',from:'A',to:'B',label:'確認',direction:'forward'},{id:'E2',from:'B',to:'C',label:'可',direction:'forward'},{id:'E3',from:'B',to:'D',label:'否',direction:'forward'},{id:'E4',from:'D',to:'A',label:'修正',direction:'forward'}]}});
cases.push({id:'X02',type:'free',variant:'free',title:'自由図解',head:'標準型に固定しなければ任意の位置に要素と注釈を配置できる',family:'free',font:14,layout:'full',region:{x:50,y:166,w:860,h:278},input:{nodes:freeNodes,edges:[{id:'E1',from:'HUMAN',to:'AI',label:'依頼',direction:'forward'},{id:'E2',from:'AI',to:'DB',label:'参照',direction:'forward'},{id:'E3',from:'AI',to:'DOC',label:'出力',direction:'forward'},{id:'E4',from:'RISK',to:'AI',label:'注意',direction:'forward'}],reference_image:{id:'REFERENCE_IMAGE',path:'poc/fixtures/FX06/assets/reference.png',permission:'explicit synthetic reference asset; never replaces editable diagram',position:[0.73,0.03],size:[120,55]}}});
cases.push({id:'X03',type:'composite',variant:'composite',title:'左右複合',head:'数量と処理順を左右に分ければ規模と手順を同時に確認できる',family:'composite',font:11,layout:'left-right',region:{x:50,y:166,w:860,h:278},input:{panels:[{id:'LEFT',family:'chart',input:dataFor(25,false)},{id:'RIGHT',family:'flow',input:dataFor(7,false)}]}});
cases.push({id:'X04',type:'composite',variant:'composite',title:'上下複合',head:'構成と実施時期を上下に分ければ役割と順序を同時に確認できる',family:'composite',font:11,layout:'top-bottom',region:{x:50,y:166,w:860,h:278},input:{panels:[{id:'TOP',family:'system',input:dataFor(20,false)},{id:'BOTTOM',family:'roadmap',input:dataFor(9,false)}]}});
for(const c of cases){c.legend??='青＝主な対象／橙＝注意／灰＝補助';c.source??='出所：FX06自作合成。実データではない。';c.notes??='独自/自由/複合の追加例。正式マスタ/契約は未確定。';c.capacity??={expected:'fits_at_declared_density',automatic_shrink:false};}
assert.equal(cases.length,78);put('poc/fixtures/FX06/cases.json',{version:'0.1',authored_before_renderer:true,cases});put('poc/expected/FX06/catalog.json',{diagrams:catalog,source:'docs/requirements/requirements.yaml',retained_original_count:37});
function truth(input,prefix=''){const ns=(input.nodes??[]).map(n=>({id:prefix+n.id,label:n.label,icon:n.icon??null})),es=(input.edges??[]).map(e=>({...e,id:prefix+e.id,from:prefix+e.from,to:prefix+e.to}));const panels=(input.panels??[]).map(p=>truth(p.input,prefix+p.id+'-'));return {nodes:ns.concat(panels.flatMap(p=>p.nodes)),edges:es.concat(panels.flatMap(p=>p.edges)),tables:[...(input.table?[{...input.table,id:prefix+input.table.id}]:[]),...panels.flatMap(p=>p.tables)],charts:[...(input.chart?[{...input.chart,id:prefix+input.chart.id}]:[]),...panels.flatMap(p=>p.charts)],images:[...(input.reference_image?[{...input.reference_image,id:prefix+input.reference_image.id}]:[]),...panels.flatMap(p=>p.images)]};}
put('poc/expected/FX06/cases.json',{version:'0.1',authored_before_engine:true,approval:'proposed_unapproved',count:78,truth_source:'literal model nodes/edges/table cells/chart series and independent semantic constraints, no renderer functions used',cases:cases.map(c=>({id:c.id,title:c.title,head:c.head,legend:c.legend,source:c.source,notes:c.notes,capacity:c.capacity,...truth(c.input),normal_operations:{label_edit:true,move:true,connector_follow:truth(c.input).edges.length?{applicable:true}:{applicable:false,reason:'no connector requested; relations encoded by cells/axes/layout'},regroup:{applicable:true,members:['META_SOURCE','META_LEGEND'],reason:'real legend/source metadata group used on every case, including atomic native table/chart'}}}))});
put('poc/fixtures/FX06/base-masters.json',{version:'0.1',masters:{}});put('poc/expected/FX06/custom-master.json',{id:'review-loop',family:'free',positions:{A:[0.04,0.32],B:[0.38,0.32],C:[0.75,0.02],D:[0.75,0.65]}});
put('poc/expected/FX06/density-boundary.json',{id:'DENSITY-OVERFLOW',family:'flow',region:{x:50,y:166,w:860,h:278},font:11,nodes:50,label:'確認に必要な条件を省略せず保持する'.repeat(5),expected:'explicit rejection; input retained; not a main78 case'});
put('poc/expected/FX06/criteria.json',read('poc/config/criteria.yaml').criteria.filter(c=>c.target==='PoC06'||c.id.startsWith('COMMON-')));
put('poc/expected/FX06/storyboard.md','# FX06 検証カタログ\n\n目的：37表現と通常/高密度の同一基盤生成を検証。読み手：技術検証担当。素材：全件自作合成。論理：型の分類による並列カタログで、隣接する異種図解を因果関係と主張しない。各ヘッドは入力の何を読めるかを示す仮説で、実測成功の主張ではない。\n\n|ID|型|ヘッド|密度|\n|---|---|---|---|\n'+cases.map(c=>`|${c.id}|${c.title}|${c.head}|${c.variant}|`).join('\n')+'\n');
put('poc/expected/FX06/heads.txt',cases.map(c=>c.head).join('\n')+'\n');fs.mkdirSync('poc/fixtures/FX06/assets',{recursive:true});fs.mkdirSync(RUN,{recursive:true});
console.log('Fixed 78 cases, 37 original diagrams, literal truth and operation applicability before renderer');
