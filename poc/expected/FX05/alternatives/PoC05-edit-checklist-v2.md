# PoC05 編集確認チェックリスト v2（T01-010 attempt-003）

対象：RUN-PoC05-20261212 の editable.pptx 24件。前回run（RUN-PoC05-20261210）とは別の新規ファイル。
各ファイルを開き、記載の編集だけを行い、Ctrl+Sで上書き保存して閉じる（別名保存は不要）。全24件終了後に Devin へ完了を伝える。

指示書§4-3対応：全件で「CASE_TITLEの本文文字編集」＋「対象図形の移動」を必須とし、種類別に表セル/グラフデータ/接続線追従/ロゴ注記を追加。

凡例：図形名はPowerPointの「図形の名前」。編集後に再開封して壊れていないこと・変更が残ることをこちらで検証する。

## CT-AB-KEEP-COMPARE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-KEEP-COMPARE/editable.pptx`
- 経路：AB（A→B）、方針：KEEP、種類：COMPARE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `NODE_A`（開始ボックス）をドラッグで少し移動
2. `NODE_B`（完了ボックス）をドラッグで少し移動
3. `EDGE`（接続線）が両端に追従していることを目視確認
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-KEEP-CHART
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-KEEP-CHART/editable.pptx`
- 経路：AB（A→B）、方針：KEEP、種類：CHART
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）
2. `CHART`（グラフ全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-KEEP-TABLE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-KEEP-TABLE/editable.pptx`
- 経路：AB（A→B）、方針：KEEP、種類：TABLE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）
2. `TABLE`（表全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-KEEP-LOGO
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-KEEP-LOGO/editable.pptx`
- 経路：AB（A→B）、方針：KEEP、種類：LOGO
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更
2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-ADAPT-COMPARE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-ADAPT-COMPARE/editable.pptx`
- 経路：AB（A→B）、方針：ADAPT、種類：COMPARE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `NODE_A`（開始ボックス）をドラッグで少し移動
2. `NODE_B`（完了ボックス）をドラッグで少し移動
3. `EDGE`（接続線）が両端に追従していることを目視確認
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-ADAPT-CHART
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-ADAPT-CHART/editable.pptx`
- 経路：AB（A→B）、方針：ADAPT、種類：CHART
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）
2. `CHART`（グラフ全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-ADAPT-TABLE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-ADAPT-TABLE/editable.pptx`
- 経路：AB（A→B）、方針：ADAPT、種類：TABLE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）
2. `TABLE`（表全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AB-ADAPT-LOGO
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AB-ADAPT-LOGO/editable.pptx`
- 経路：AB（A→B）、方針：ADAPT、種類：LOGO
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更
2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-KEEP-COMPARE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-KEEP-COMPARE/editable.pptx`
- 経路：BA（B→A）、方針：KEEP、種類：COMPARE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `NODE_A`（開始ボックス）をドラッグで少し移動
2. `NODE_B`（完了ボックス）をドラッグで少し移動
3. `EDGE`（接続線）が両端に追従していることを目視確認
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-KEEP-CHART
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-KEEP-CHART/editable.pptx`
- 経路：BA（B→A）、方針：KEEP、種類：CHART
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）
2. `CHART`（グラフ全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-KEEP-TABLE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-KEEP-TABLE/editable.pptx`
- 経路：BA（B→A）、方針：KEEP、種類：TABLE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）
2. `TABLE`（表全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-KEEP-LOGO
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-KEEP-LOGO/editable.pptx`
- 経路：BA（B→A）、方針：KEEP、種類：LOGO
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更
2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-ADAPT-COMPARE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-ADAPT-COMPARE/editable.pptx`
- 経路：BA（B→A）、方針：ADAPT、種類：COMPARE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `NODE_A`（開始ボックス）をドラッグで少し移動
2. `NODE_B`（完了ボックス）をドラッグで少し移動
3. `EDGE`（接続線）が両端に追従していることを目視確認
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-ADAPT-CHART
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-ADAPT-CHART/editable.pptx`
- 経路：BA（B→A）、方針：ADAPT、種類：CHART
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）
2. `CHART`（グラフ全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-ADAPT-TABLE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-ADAPT-TABLE/editable.pptx`
- 経路：BA（B→A）、方針：ADAPT、種類：TABLE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）
2. `TABLE`（表全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-BA-ADAPT-LOGO
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-BA-ADAPT-LOGO/editable.pptx`
- 経路：BA（B→A）、方針：ADAPT、種類：LOGO
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更
2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-KEEP-COMPARE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-KEEP-COMPARE/editable.pptx`
- 経路：AC（A→C）、方針：KEEP、種類：COMPARE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `NODE_A`（開始ボックス）をドラッグで少し移動
2. `NODE_B`（完了ボックス）をドラッグで少し移動
3. `EDGE`（接続線）が両端に追従していることを目視確認
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-KEEP-CHART
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-KEEP-CHART/editable.pptx`
- 経路：AC（A→C）、方針：KEEP、種類：CHART
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）
2. `CHART`（グラフ全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-KEEP-TABLE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-KEEP-TABLE/editable.pptx`
- 経路：AC（A→C）、方針：KEEP、種類：TABLE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）
2. `TABLE`（表全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-KEEP-LOGO
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-KEEP-LOGO/editable.pptx`
- 経路：AC（A→C）、方針：KEEP、種類：LOGO
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更
2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-ADAPT-COMPARE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-ADAPT-COMPARE/editable.pptx`
- 経路：AC（A→C）、方針：ADAPT、種類：COMPARE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `NODE_A`（開始ボックス）をドラッグで少し移動
2. `NODE_B`（完了ボックス）をドラッグで少し移動
3. `EDGE`（接続線）が両端に追従していることを目視確認
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-ADAPT-CHART
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-ADAPT-CHART/editable.pptx`
- 経路：AC（A→C）、方針：ADAPT、種類：CHART
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. グラフをクリックし「グラフデータの編集」を開き、系列「売上」の値を1つ変更（例：第3期 180→185）
2. `CHART`（グラフ全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-ADAPT-TABLE
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-ADAPT-TABLE/editable.pptx`
- 経路：AC（A→C）、方針：ADAPT、種類：TABLE
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. 表のセルを1つクリックして文字を変更（例：「120」→「125」）
2. `TABLE`（表全体）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

## CT-AC-ADAPT-LOGO
- ファイル：`poc/runs/RUN-PoC05-20261212/PoC05/CT-AC-ADAPT-LOGO/editable.pptx`
- 経路：AC（A→C）、方針：ADAPT、種類：LOGO
- 編集：
0. `CASE_TITLE`（タイトル文字）をクリックして文字を変更（例：末尾に「済」を追記）
1. `LOGO_NOTE`（説明テキスト）をクリックして文字を追記・変更
2. `LOGO_IMG`（ロゴ画像）をドラッグで少し移動
- 確認：修復/警告ダイアログが出ない、編集が保存後も残る

