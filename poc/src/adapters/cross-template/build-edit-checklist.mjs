import fs from 'node:fs';
const cases=JSON.parse(fs.readFileSync('poc/expected/FX03/cross-template/cases.json','utf8')).cases;
const kindOps={
 TABLE:['1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）','2. `TABLE`（表全体）をドラッグで少し移動'],
 CHART:['1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）','2. `CHART`（グラフ全体）をドラッグで少し移動'],
 COMPARE:['1. `NODE_A`（開始ボックス）をドラッグで少し移動','2. `NODE_B`（完了ボックス）をドラッグで少し移動','3. `EDGE`（接続線）が両端に追従していることを目視確認'],
 LOGO:['1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更','2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動']
};
let md='# PoC05 編集確認チェックリスト v2（T01-010 attempt-003）\n\n対象：RUN-PoC05-20261212 の editable.pptx 24件。前回run（RUN-PoC05-20261210）とは別の新規ファイル。\n各ファイルを開き、記載の編集だけを行い、Ctrl+Sで上書き保存して閉じる（別名保存は不要）。全24件終了後に Devin へ完了を伝える。\n\n指示書§4-3対応：全件で「CASE_TITLEの本文文字編集」＋「対象図形の移動」を必須とし、種類別に表セル/グラフデータ/接続線追従/ロゴ注記を追加。\n\n凡例：図形名はPowerPointの「図形の名前」。編集後に再開封して壊れていないこと・変更が残ることをこちらで検証する。\n\n';
for(const c of cases){
 md+='## '+c.id+'\n- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/'+c.id+'/editable.pptx`\n- 経路：'+c.route+'（'+c.source+'→'+c.target+'）、方針：'+c.policy+'、種類：'+c.kind+'\n- 編集：\n0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）\n';
 for(const s of kindOps[c.kind])md+=s+'\n';
 md+='- 確認：修復/警告ダイアログが出ない、編集が保存後も残る\n\n';
}
fs.writeFileSync('poc/expected/FX05/alternatives/PoC05-edit-checklist-v2.md',md);
console.log('written',cases.length,'cases');
