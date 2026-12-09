import fs from 'node:fs';import path from 'node:path';import {RUN,read,put,hash} from './io.mjs';
const dir='poc/fixtures/FX06/review-editable-001';if(fs.existsSync(dir))throw Error('Preserve existing user edits');fs.mkdirSync(dir,{recursive:true});
const plan=read(RUN+'/compile-002/plans.json'),oracle=read('poc/expected/FX06/cases.json');
const files=plan.batches.map((b,i)=>{const source=RUN+'/final-001/'+b.id+'/output.pptx',editable=dir+'/'+String(i+1).padStart(2,'0')+'-editable.pptx';fs.copyFileSync(source,editable,fs.constants.COPYFILE_EXCL);return {id:b.id,immutable_source:source,editable,sha256:hash(editable),cases:b.cases};});
put('poc/expected/FX06/review-manifest.json',{status:'pending',created_at:new Date().toISOString(),workflow:'Editable copies prepared BEFORE opening; normal Ctrl+S accepted; no late Save As required',files,main_cases:78});
put('poc/expected/FX06/manual-review.md',`# FX06 78例の通常操作確認

対象：C:\\Users\\takas\\llmPlugin\\pptstack\\poc\\fixtures\\FX06\\review-editable-001

01-editable.pptx～06-editable.pptx、各13枚、計78枚。**最初から編集用コピーです。そのままCtrl+Sで保存してください。別名保存は不要です。** 評価原本はrun内に別保存し、開かないでください。

各スライド右下のD01-N/H等が確認IDです。N=通常、H=高密度、X01独自、X02自由、X03/X04複合。6冊に分けて回答しても構いません。未確認の例を成功として回答する必要はありません。

各78例で次を確認します。

1. 日本語・値・表・図解・意味色・凡例・出所に欠落や修復要求、表示上の問題がないこと。
2. 図解のラベルを一つ編集する（末尾に「済」を付ける等）。表は見出しセル、グラフはグラフの下にある単位のラベル、その他は図解の文字を編集してください。画像素材内部の文字編集は対象外です。
3. 図形を一つ少し右へ動かす。グラフ/表はオブジェクト全体、合成アイコンはグループ全体を選びます。接続線のある図解では、接続された図形を動かし線の追従を確認します。シーケンスD24は見出しではなく、メッセージ両端の小さい青いイベント矩形を動かします。
4. 本体の下にある「出所」と「凡例」の2行は一つのグループです。グループの枠を選択してCtrl+Shift+Gで解除→Ctrl+Gで再グループ化してください。ここを共通のグループ操作対象とし、ネイティブ表/グラフそのものの非対応なグループ化と混同しません。
5. コピーへCtrl+S保存し、閉じる→再開封して編集結果が残ることを確認します。終わったらPowerPointを終了してください。

接続線のない表・グラフ・マトリクス・ガント等では線の追従は非適用です。事前に入力へ接続線を要求していないことが理由で、線が切れた/操作に失敗した例は非適用へ変えません。操作対応表は下表です。

|ファイル|枚|ID|型|線の追従|ラベル/移動/再グループ|
|---|---:|---|---|---|---|
${files.flatMap((f,b)=>f.cases.map((id,i)=>{const e=oracle.cases.find(e=>e.id===id),c=read('poc/fixtures/FX06/cases.json').cases.find(c=>c.id===id);return `|${String(b+1).padStart(2,'0')}|${i+1}|${id}|${c.title}|${e.normal_operations.connector_follow.applicable?'確認対象':'非適用（接続線入力なし）'}|確認対象|`;})).join('\n')}

回答例：01～06の全78例で表示、ラベル編集、移動、対象接続線の追従、再グループ化、Ctrl+S保存・再開封に問題なし。PowerPoint終了済み／確認済みのファイルまたはIDと、問題のあるID・内容。
`);
console.log(JSON.stringify({editable_folder:dir,files:files.length,cases:78}));
