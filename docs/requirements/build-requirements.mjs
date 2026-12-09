// Local document helper only; no product runtime or task-management tooling.
// node docs/requirements/build-requirements.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const out = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(out, '../..');
const P = 'docs/sources/workshop-requirements-preview.md';
const H = 'docs/sources/開発引き継ぎ依頼_提供原文.md';
const N = 'docs/sources/PowerPointプラグイン_技術検証計画書.md';
const A = 'docs/planning/session-agreements.md';
const S = 'docs/planning/source-notes.md';
const C = 'docs/requirements/direction-changes.json';
const read = p => fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const ref = (file,start,end=start,section=null) => ({file,line_start:start,line_end:end,section,acquisition_scope:file===P?'先頭20,000文字の部分取得内。F16末尾で切断':'同梱本文。外部原本の再取得なし'});
function section(file,text) {
  const lines=read(file).split('\n');
  const start=lines.findIndex(l=>l.startsWith('#')&&l.includes(text));
  assert(start>=0,`${file}: ${text}`);
  const depth=lines[start].match(/^#+/)[0].length;
  let end=lines.findIndex((l,i)=>i>start&&new RegExp(`^#{1,${depth}} `).test(l));
  if(end<0)end=lines.length;
  return {content:lines.slice(start+1,end).join('\n').trim(),source:ref(file,start+1,end,lines[start])};
}
const pad=n=>String(n).padStart(2,'0');
function build(){
  const requirements=[];
  let heading='';
  read(P).split('\n').forEach((line,i)=>{
    if(line.startsWith('#'))heading=line;
    if(!/^\| (F\d{2}(?:-\d{2})?|[PRQMD]\d{2}|SK\d{2}) \|/.test(line))return;
    const cells=line.replace(/^\||\|$/g,'').split('|').map(s=>s.trim());
    const id=cells[0],family=id.match(/^[A-Z]+/)[0],partial=id==='F16-09';
    const related={'P':['F04'],'R':['F13'],'Q':['F10'],'M':['F14'],'SK':['F15'],'D':['F03']};
    requirements.push({id,family,title:cells[1],content:cells.slice(2).join(' | '),
      source_status:partial?'不完全原文・個別承認未確認':['M','SK'].includes(family)?'分類案・未承認':/^F\d{2}$/.test(id)?'提供原文の主要方針として提示・詳細は別管理':'統合回答のベースライン候補・個別承認未確認',
      approval:'今回の整理による新規明示承認なし',completeness:partial?'truncated':'取得した行は完結',
      sources:[ref(P,i+1,i+1,heading)],related_ids:id.includes('-')?[id.split('-')[0]]:related[family]??[]});
  });
  read(N).split('\n').forEach((line,i)=>{
    if(!/^\| NF\d{2} \|/.test(line))return;
    const c=line.replace(/^\||\|$/g,'').split('|').map(s=>s.trim());
    requirements.push({id:c[0],family:'NF',title:c[1],content:c[1],source_status:c[2],
      approval:'PLANによる原統合表の要約。直接承認の追加確認なし',completeness:'PLANの要約取得。元会話のNF詳細は未収録',
      sources:[ref(N,i+1,i+1,'14.2 NF01〜NF22')],related_ids:[],verification_reference:c[3]});
  });
  const scopes={F:'5. 既存の機能要件分類',P:'4.4 資料作成の利用シーン',Q:'4.7 品質管理',R:'4.10 資料再利用',M:'4.12 マスタ管理',SK:'4.13 スキル管理'};
    requirements.forEach(r=>{
      if(scopes[r.family]&&!r.id.includes('-'))r.sources.push(section(H,scopes[r.family]).source);
      if(['P','Q','R'].includes(r.family))r.source_status='提供原文でMVP対象と明示。下位の説明は統合回答から取得';
    });
  const diagrams=[];
  const ds=section(H,'4.6 図解・ビジュアル表現');let group=null;
  // Use original file lines so line numbers remain exact, including blank lines.
  read(H).split('\n').slice(ds.source.line_start,ds.source.line_end).forEach((line,i)=>{
    if(line.startsWith('**')&&/：[67]種類/.test(line))group=line.replaceAll('*','').split('：')[0];
    else if(line==='標準図解に加え、以下もMVPの対象とします。')group=null;
    else if(group&&line.startsWith('- '))diagrams.push({local_key:`diagram-${pad(diagrams.length+1)}`,original_id:null,title:line.slice(2),category:group,
      content:'標準図解としてMVP対象。論理・描画の詳細は後続で定義',source_status:'提供原文の明示MVP範囲',
      sources:[ref(H,ds.source.line_start+i+1,ds.source.line_start+i+1,ds.source.section)],related_ids:['F07','M02']});
  });
  const contexts=[];const lines=read(P).split('\n');const starts=lines.flatMap((l,i)=>l.startsWith('#')?[i]:[]);
  starts.forEach((start,i)=>{
    if(start<24)return;const end=starts[i+1]??lines.length;
    const content=lines.slice(start+1,end).join('\n').trim().replace(/```svg\n[\s\S]*?\n```/g,'（SVG例は出所ファイルを参照）');
    if(!content)return;
    contexts.push({local_key:`context-${String(contexts.length+1).padStart(3,'0')}`,title:lines[start].replace(/^#+\s*/,''),content,
      source_status:'統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない',
      sources:[ref(P,start+1,end,lines[start])],related_ids:[...new Set(content.match(/\b(?:F\d{2}(?:-\d{2})?|[PRQM]\d{2}|SK\d{2})\b/g)??[])].sort()});
  });
  const supplements=[
    [H,'4.1 プロダクトの目的','提供原文の主要方針'],[H,'4.2 利用環境','提供原文の主要方針'],
    [H,'4.3 基本アーキテクチャ','役割分担は主要方針。具体技術は未選定'],[H,'4.9 ライフサイクル管理','提供原文のMVP・対象外'],
    [H,'4.11 情報管理','提供原文の主要方針'],[H,'4.12 マスタ管理','10分類は案。個人・Git共有はMVP'],
    [H,'4.13 スキル管理','ハイブリッド方式。13分類は論理的な案'],[H,'4.14 ヒアリング','提供原文の主要方針'],
    [H,'4.15 プロジェクト管理','提供原文の主要方針・対象外'],
    [N,'1.1 前提・合意・未確定の区別','PLANが記録した合意・候補・設計案・未確定'],
    [N,'2. 対象範囲と対象外','PoC計画の範囲。製品全体の承認と区別'],[N,'15. 文書レビュー・実施前の決定欄','未決定・提案・未承認']
  ].map(([file,title,source_status],i)=>{const s=section(file,title);return{local_key:`supplement-${pad(i+1)}`,title,content:s.content,source_status,sources:[s.source],related_ids:[]};});
  const agreements=[];
  read(A).split('\n').forEach((l,i)=>{if(!l.startsWith('| ')||l.startsWith('| 合意 |'))return;const c=l.replace(/^\||\|$/g,'').split('|').map(s=>s.trim());agreements.push({local_key:`agreement-${pad(agreements.length+1)}`,title:c[0],content:c[1],source_status:'ユーザー明示合意の引き継ぎ記録',sources:[ref(A,i+1)],related_ids:[]});});
  const settings=[
    ['approval_scope','利用者の承認範囲','2.3 利用者の関与','4.5 利用者の関与',{A:'全体構成まで',B:'キーメッセージまで',C:'ボディまで'},'B','提供原文4.5でBを標準と明示',['F01-07','F02-07','F15-06']],
    ['quality_level','品質レベル','6.3 品質レベル','4.7 品質管理',{A:'簡易',B:'標準',C:'高品質'},null,'選択肢は合意記録あり。Bという名称は標準だが既定値の正式合意ではない（PLAN1.1）',['F02-08','F10-01','NF17','NF18']],
    ['speaker_notes_level','発表者ノート','5.2 発表者ノート','4.8 発表者ノート',{B:'説明ポイント',C:'詳細説明・補足・想定質問',D:'読み上げ原稿'},null,'最初の依頼時に利用者が指示。既定値の記載なし',['F02-09','F09-07']]
  ].map(([local_key,title,ps,hs,options,def,source_status,related_ids])=>{const s=section(P,ps);return{local_key,title,options,default:def,content:s.content,source_status,sources:[s.source,section(H,hs).source],related_ids};});
  const changes=JSON.parse(read(C));
  requirements.push(...changes.requirements);
  // Historical IDs and source text remain intact; the change layer states current scope.
  for(const r of requirements.filter(r=>r.family!=='CR'))r.current_scope='原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない';
  const counts={};requirements.forEach(r=>{const k=r.id.includes('-')?'F-child':r.family;counts[k]=(counts[k]??0)+1;});
  const index=JSON.parse(read('tasks/task-index.yaml'));
  const taskRefs=index.tasks.map(t=>{let requirements=t.requirements??[];if(t.detail_level==='detailed')requirements=JSON.parse(read(t.instruction_path).match(/```json\s*([\s\S]*?)\s*```/)[1]).requirements??[];return{task_id:t.id,category:t.category,requirement_references:requirements};});
  const inputs=[P,H,N,A,S,C,changes.source,'docs/sources/manifest.yaml','docs/planning/task-management-policy.md','tasks/results/T00-001/attempt-001.md'];
  return {version:'0.2',date:'2026-12-07',task:'T00-006',representation:'YAML 1.2のJSON記法',
    policy:'取得済み範囲の整理。原統合回答・PLANの記録を新規明示承認とみなさない。技術採用・設計・機能検証は未実施。',
    id_policy:'F/NF/P/R/Q/M/SK/Dは原資料ID。local_keyは本整理だけの識別子でBR/Eの代替ではない。',
    source_files:inputs.map(file=>({file,sha256:hash(file),size_bytes:fs.statSync(path.join(root,file)).size})),
    counts:{...counts,diagrams:diagrams.length,top_level:counts.F+counts.NF},
    extraction_scope:{functional_child_rows:129,complete_child_rows:128,truncated_child_ids:['F16-09'],
      missing_child_numbering:['F13はR01〜R08で記述され、取得範囲にF13-xx行はない。新規付番しない'],
      functional_children_by_parent:Object.fromEntries(Array.from({length:16},(_,i)=>`F${pad(i+1)}`).map(id=>[id,requirements.filter(r=>r.id.startsWith(id+'-')).length])),
      full_conversation:false,br_full_coverage:false,e_details_available:false},
    requirements,diagrams,settings,context_sections:contexts,supplements,agreements,
    open_items:openItems().concat([{id:'OI-010',title:'段階MVPと追加出力の未確定仕様',missing:'v1優先パターンの採否/成熟度、v2/v3割当、53判断基準本文、25検討対象の詳細、17仮分類と旧分類の対応、Marp/HTML手編集同期、描画差許容・実験母数/閾値、将来環境の実在能力は未確定。',affected_tasks:['T05-006','T06-017','T07-004','T08-001','T10-009','T09-007','T01-026','T01-027','T01-028','T01-029'],required_input:'利用者と検討中の論理仕様、追加PoCの計画/実測、各重要契約の明示承認。未提供の詳細を補作しない。',resolve_before:'各対象の詳細設計/正式採用/受入の前。計画更新そのものの阻害ではない',source_files:[changes.source],state:'未解決',current_task_blocked:false}]),task_reconciliation:{task_count:index.tasks.length,detailed:index.tasks.filter(t=>t.detail_level==='detailed').length,
      outline:index.tasks.filter(t=>t.detail_level==='outline').length,categories:[...new Set(index.tasks.map(t=>t.category))].sort(),
      top_level_ids:requirements.filter(r=>['F','NF'].includes(r.family)&&!r.id.includes('-')).map(r=>r.id),
      limitation:'現行台帳の参照を列挙。CRは追加変更要求で旧M等を改番しない。下位要件の全受入対応は後続で具体化。BR183件・E26件の網羅性は保証しない。',tasks:taskRefs}};
}
function openItems(){
  return [
    ['F16末尾の切断','F16-09の説明が「修正時の変更内容」で切断。続きと追加行の有無は不明。F16-01〜08は取得済み。',['T11-002','T11-006','T13-004','T13-009'],'元統合回答のF16表末尾以降と報告・履歴の詳細。提供原文4.5/4.7/4.15の既知要件で補足するがF16-09の原文を補作しない。','報告仕様・受入基準を確定する前',[P,H]],
    ['BR全原文・対応が未収録','BR-001〜183の全文・F/NF等との一対一対応はない。183件網羅済みとはしない。',['T00-004','T13-001','T13-004','T13-009'],'BR全文と正規対応表。取得不可なら取得済み体系を基準とする範囲・限界を明示して要件確認。','BR単位の網羅性を要求する検査・受入の前',[S,N]],
    ['E01〜26等の未取得詳細','Eの原文定義・項目対応は未収録。37図解からE番号を推定しない。仮置きD01〜07とは別。',['T03-001','T07-002','T09-002','T13-004'],'E01〜26の原文・意味・関連データ定義。依存項目を特定して追加取得。','該当データ契約・描画操作の正式設計前',[S,P]],
    ['NFの元詳細と承認根拠','NF01〜22はPLAN14.2の要約のみ。状態「確定」は資料記録であり直接承認を新規確認していない。',['T01-001','T02-001','T13-004','T13-008'],'元NF表の全文・限定条件と必要な承認記録。設計案NF11/13/15/21、設計方針NF17を確定に昇格しない。','NFの詳細受入条件・重要契約確定前',[N,S]],
    ['品質の既定値・閾値・負荷','品質Bは名称として標準。既定値の承認は不明。PLANの閾値・母数・ゲート・採点重みは提案。',['T01-001','T01-018','T01-021','T11-001','T11-003','T13-004'],'品質既定値、各評価閾値・必要母数・処理時間・AI利用量の提案と承認。暫定試験は明示指定と暫定判定。','正式合否・品質保証値の採用前',[N,P]],
    ['マスタ階層と候補数','旧M01〜10は分類案として保持。今回M01〜17仮分類との対応・優先順は未確定。レイアウト21程度等の新候補規模はCR08参照、v1必須件数ではない。',['T08-001','T08-002','T07-002','T07-003'],'マスタ分類・優先順・強制規則の具体案と明示承認、初期ライブラリ定義。旧37図解は保持し、v1の5〜10優先候補と将来81以上候補を別管理。','共通マスタ契約・正式登録仕様確定前',[P,H]],
    ['スキル物理分割と共通データ','SK01〜13は論理分類案。レジストリ、JSON正本/Markdown生成、ID埋め込み、三者比較、共通APIは設計案。',['T02-002','T03-001','T10-002','T10-004','T12-002'],'設計案・PoC根拠・必要な決定承認。論理分類数を物理ファイル数に固定しない。','重要な共通契約確定・本番実装前',[N,P,H]],
    ['技術と対応環境の未選定','言語・COM方式・接続・配布・Office版は未決定。ChatGPTデスクトップは独立実証が必要。macOS実機は将来。',['T01-001','T01-003','T01-022','T01-025','T02-001','T14-001'],'環境実測・連携実証・代替比較と技術選定承認。PoC失敗だけでMVPを縮小しない。','正式技術採用と対応環境保証前',[N,H]],
    ['情報境界・保存・復元の細部','AI提供と外部送信は別許可。保護・競合・原本保存・エラー復旧・証跡期限の詳細は未確定。機密自動検出は必須ではない。',['T00-005','T02-002','T04-001','T12-002','T13-008'],'情報許可・証跡保存期限・原本保全と競合/復旧契約の具体案と必要承認。','実資料利用・外部送信・本番同期前',[N,P,H]]
  ].map(([title,missing,affected_tasks,required_input,resolve_before,source_files],i)=>({id:`OI-${String(i+1).padStart(3,'0')}`,title,missing,affected_tasks,required_input,resolve_before,source_files,state:'未解決',current_task_blocked:false}));
}
const cite=s=>`[${s.file}:${s.line_start}-${s.line_end}](../../${s.file})${s.section?' '+s.section:''}`;
function render(d){
  const l=['# 取得済み要件と確定状態','','2026-12-07／T00-006更新（初期整理T00-002）。[requirements.yaml](requirements.yaml)が正本。本書はbuild-requirements.mjsで生成する。','','現在の開発指針は[段階ロードマップ](../planning/development-roadmap.md)とCR01〜19。旧原文のMVP表記は履歴として保持し、全件をv1必須とはしない。','',d.policy,'',d.id_policy,'',
    'F16末尾・BR全原文・E詳細・NF元詳細は未収録。[不足と解決時点](open-items.md)を参照する。','','## 取得範囲と件数','',
    `大分類38（F16＋NF22）。F下位${d.counts['F-child']}行（末尾1行切断）、P7、R8、Q14、M10、SK13、仮置きD7、図解37（6分類）。`,'',
    'F下位129行のうち完結128行・F16-09は切断。F13はR01〜R08で記述され、F13-xxを新規付番しない。', '',
    'M/SKは分類案。件数の一致は原会話全文の網羅・受入完了・正式承認を意味しない。','','## 入力の版追跡',''];
  d.source_files.forEach(s=>l.push(`- [${s.file}](../../${s.file})：SHA-256 \`${s.sha256}\`、${s.size_bytes} bytes`));
  for(const family of ['CR','F','F-child','NF','P','R','Q','M','SK','D']){
    const group=d.requirements.filter(r=>(r.id.includes('-')?'F-child':r.family)===family);
    l.push('',`## ${family}（${group.length}件）`,'');
    group.forEach(r=>l.push(`### ${r.id} ${r.title}`,'',r.content,'',`状態：${r.source_status}。${r.approval}。取得範囲：${r.completeness}。`,'',r.current_scope??`計画担当：${r.planned_tasks.join('、')}`,'',`出所：${r.sources.map(cite).join('／')}`,'',`関連ID：${r.related_ids.join('、')||'未具体化'}`,''));
  }
  l.push('## 標準図解37種（原資料に個別IDなし）','');
  d.diagrams.forEach(r=>l.push(`- ${r.local_key}／${r.category}／${r.title}：${r.source_status}。${cite(r.sources[0])}`));
  for(const [key,title] of [['settings','独立した3設定'],['agreements','明示合意の引き継ぎ'],['supplements','提供原文・PLANの補足と限定'],['context_sections','統合回答の文脈・非ID要件']]){
    l.push('',`## ${title}`,'');
    d[key].forEach(r=>{l.push(`### ${r.local_key} ${r.title}`,'',`状態：${r.source_status}`,'');if(key==='settings')l.push(`選択肢：${JSON.stringify(r.options)}。既定値：${r.default??'未確定・指定が必要'}。`,'');l.push(r.content,'',`出所：${r.sources.map(cite).join('／')}`,'');});
  }
  l.push('## 台帳との突合','',`${d.task_reconciliation.task_count}件（詳細${d.task_reconciliation.detailed}・概要${d.task_reconciliation.outline}）、分類T00〜T14の15分類。参照は受入完了とは区別する。`,'',d.task_reconciliation.limitation,'','| タスク | 分類 | 既存の要件参照 |','|---|---|---|');
  d.task_reconciliation.tasks.forEach(t=>l.push(`| ${t.task_id} | ${t.category} | ${t.requirement_references.join('、')||'なし'} |`));
  return l.join('\n')+'\n';
}
function renderOpen(d){const l=['# 未収録・未確定・承認不明の一覧','','2026-12-07／T00-002。[requirements.yaml](requirements.yaml)のopen_itemsから生成。','','既知範囲の整理は完了可能。依存する後続作業の開始・確定時に解決する。全後続を一律停止するものではない。',''];d.open_items.forEach(r=>l.push(`## ${r.id} ${r.title}`,'',r.missing,'',`- 状態：${r.state}。T00-002の阻害なし。`,`- 影響タスク：${r.affected_tasks.join('、')}`,`- 必要入力・解除条件：${r.required_input}`,`- 解決時点：${r.resolve_before}`,`- 出所：${r.source_files.map(p=>`[${p}](../../${p})`).join('／')}`,''));return l.join('\n');}
const data=build();
console.log(JSON.stringify(data.counts));
assert.equal(data.counts.top_level,38);assert.equal(data.diagrams.length,37);
assert.equal(data.counts['F-child'],129);
for(const [family,n] of Object.entries({F:16,NF:22,P:7,R:8,Q:14,M:10,SK:13,D:7}))assert.equal(data.counts[family],n);
assert.equal(new Set(data.requirements.map(r=>r.id)).size,data.requirements.length);
assert.equal(data.counts.CR,19);
assert.equal(data.task_reconciliation.task_count,JSON.parse(read('tasks/task-index.yaml')).tasks.length);
assert.equal(data.task_reconciliation.categories.length,15);
assert.deepEqual(Object.values(data.diagrams.reduce((acc,r)=>(acc[r.category]=(acc[r.category]??0)+1,acc),{})).sort(),[6,6,6,6,6,7]);
// Compare every numbered row to the exact source line, not only aggregate counts.
for(const r of data.requirements){
  if(r.family==='CR'){assert(r.sources[0].line_start>0);continue;}
  const s=r.sources[0],line=read(s.file).split('\n')[s.line_start-1];
  const cells=line.replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
  assert.equal(cells[0],r.id);assert.equal(cells[1],r.title);
  assert.equal(r.content,r.family==='NF'?cells[1]:cells.slice(2).join(' | '));
}
for(const r of data.diagrams){const s=r.sources[0];assert.equal(read(s.file).split('\n')[s.line_start-1],'- '+r.title);}
const taskIds=new Set(data.task_reconciliation.tasks.map(t=>t.task_id));
data.open_items.forEach(r=>r.affected_tasks.forEach(id=>assert(taskIds.has(id),id)));
for(const r of [...data.requirements,...data.diagrams,...data.context_sections,...data.settings,...data.agreements,...data.supplements]){
  r.sources.forEach(s=>assert(s.line_start>0&&s.line_end>=s.line_start));
}
if(process.argv.includes('--check')){
  const stored=JSON.parse(read('docs/requirements/requirements.yaml'));
  assert.deepEqual(stored,data,'抽出結果と正本の不一致');
  assert.equal(read('docs/requirements/requirements.md'),render(stored),'閲覧文書の不一致');
  assert.equal(read('docs/requirements/open-items.md'),renderOpen(stored),'不足一覧の不一致');
  JSON.parse(read('docs/sources/manifest.yaml')).sources.forEach(s=>assert.equal(hash(s.path),s.sha256,s.path));
  console.log('PASS: extraction, historical counts, change requirements, current-task reconciliation, source hashes and generated views');
}else{
  fs.writeFileSync(path.join(out,'requirements.yaml'),JSON.stringify(data,null,2)+'\n');
  fs.writeFileSync(path.join(out,'requirements.md'),render(data));
  fs.writeFileSync(path.join(out,'open-items.md'),renderOpen(data));
}
