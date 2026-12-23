# W02 FX08作成設計001 — Codex直接担当

利用者の担当変更指示を受け、Devinへの再委託は行わない。W01-review-004で生成/観測経路を受入済み。100人手正解前の正式評価は禁止。

## 入力と母数の固定

100領域＝10系列×(欠陥意図5＋正常意図5)。日本語禁則、英数/長URL、改行/箇条書き、縦書き、回転、表セル、グループ内、フォント置換、±1pt収容境界、スライド境界を含む。11特徴は英数/長URLと改行/箇条書きを重複付与。領域の母数をオブジェクト数へ水増ししない。

3欠陥分類：frame_overflow、missing_text、slide_outside。表セルとグループの欠陥は要求元全文に対して実際の末尾文字を欠落させる。正常は全文維持。フォント置換は未導入の要求フォントと読戻し/描画を分離し、実際の代替フォント名不明を推測で埋めない。

独立したcalibration工程でYu Gothic 18pt・単一行間の固定文字列「収容境界の確認です。」の文字境界高さを実測し、その値＋上下4pt余白を基準寸法にする。この校正値とhashを固定してから、基準±1ptの入力を作る。主出力からラベルを逆生成しない。最終正解は人手の実描画判定。

## ファイル/データ契約

| 実パス | 内容/件数 |
|---|---|
| poc/fixtures/FX08/text-cases.json | 全100入力。case_id/region_id/source_text/creation_text/features/intended_class/role/geometry/font/type/slide/slot |
| poc/expected/FX08/expected-intent.json | 100意図ラベル、重大性の予定、独立source全文。人手正解ではない |
| poc/expected/FX08/coverage.json | 100ID・50/50・11特徴の欠陥/正常対と3分類 |
| 新run/W02/calibration/ | 校正入力/保存PPTX/実測/PNG/終了結果 |
| 新run/W02/prototype/ | 縦書き4・回転25度・表セル・group・未導入フォント・±1ptの最小試作。保存再開封読戻し |
| 新run/W02/fixture/source.pptx | 原本1ファイル・25枚×4領域 |
| 新run/W02/fixture/png/ | スライドPNG25枚、1920×1080 |
| 新run/W02/fixture/generation.json | baseline/input/code hash、100region→slideId/shapeId/cell/group/全文/書式/文字境界・設定の保存後観測 |
| 新run/W02/review/review-edit.pptx | 事前作成の専用編集コピー。原本は保持、Ctrl+S可能 |
| 新run/W02/review/index.html | 各スライド画像、領域ID/要求元全文、空の判定欄、JSON保存。予測とD/Nを表示しない |
| 新run/W02/review/manual-checklist.md | ファイル/スライド/region/操作/期待/画面名/保存再開封の具体表 |

## 配置・通常操作

960×540pt、25枚に各4領域。ケース順を固定seedで混ぜ、管理ID D/Nをregion R001～R100へ対応させる。スライド/shape/人手フォームはRだけ。slide_outside欠陥は1ページに最大1つ、右端の対象と明示して他ケースとの誤認を防ぐ。各領域の外枠・4pt内側の収容ガイドを全ケースへ同じ表示で付け、±1ptの判定位置も示す。

PowerPoint入力はbaselineコピーから生成し、利用者アプリには接続しない。書込み直列、各presentationを閉じ、所有アプリを終了。ユーザー用コピーにkiosk/自動送りを設定しない。可能なら所有資料の通常編集画面を25枚捕捉して検証し、取得不可ならその経路だけ利用者へ依頼する。PNG出力を通常編集画面と偽らない。

## API/型

TextFrame.Orientation=4(msoTextOrientationVerticalFarEast)、Shape.Rotation=25deg、Shapes.AddTable(2,2,...)、ShapeRange.Group()を最小試作で設定/保存/読戻し確認。未成立なら該当箇所で停止し、全100へ推測展開しない。フォント要求名はcase入力に持ち、インストール有無を校正前に取得。表は親shapeId＋row/col、グループは親shapeId＋子shapeIdで識別する。

## 受入と停止

全100の要求元/実生成文字、ID集合、feature対、寸法/書式/方向の保存後観測、25PNG実寸・非blank・各領域への対応を検査し、Codexが画像を確認する。欠陥意図は人手正解に昇格させない。正解100件・50/50・必須画面が揃うまではW03停止。

System.Drawing画像方式はW01で不合格。独立PowerPoint参照描画を使う画像候補の設計は人手正解確定前に入力/閾値を固定する。未対応/未知は正常へ置換しない。
