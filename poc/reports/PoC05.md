> 2026-12-12 attempt-003：レビューattempt-002の指摘3件（ノート欠落・通常操作範囲・Git保管）を補完し、RUN-PoC05-20261212で全24例を再実施・再評価した。本報告は補完後の状態を記述する。初回run RUN-PoC05-20261210とレビュー記録は保全済み。最新結果は [attempt-003](../../tasks/results/T01-010/attempt-003.md)。

# PoC05 異テンプレート間転用

2026-12-12／T01-010。異なるスライドサイズ・マスタを持つテンプレート間で、TABLE/CHART/COMPARE/LOGOの4種類をKEEP（幾何転写）とADAPT（属性変換）の2方針で転用する24例を実施した。**規定実験・独立正解・通常操作編集確認を完了**（attempt-003でノート転送と操作範囲を補完）。全閾値はproposed_unapprovedで、技術の正式採用や任意テンプレートへの適用を承認したものではない。

## 入力・独立正解・環境

素材はFX02の確認済みテンプレートA（960×540、FX02-A-M1-L1）・B（720×540、FX02-B-M1-L1）・C（**800×650**）を使い、[create-sources.ps1](../src/adapters/cross-template/create-sources.ps1)で合成した`source-A.pptx`/`source-B.pptx`各4枚（CT-A/CT-B-{TABLE,CHART,COMPARE,LOGO}、FIXED_PAGE「1」〜「4」、マスタ固定要素FIXED_LOGO/FIXED_FOOTER）と`assets/logo.png`。グラフは埋込Workbookを持つネイティブ図形として作成した。**AI側はExcelプロセスへ一切接続していない**（利用者のExcelブックを保護するため）。素材プレビュー8枚は利用者が確認済み（source-manifest.json）。

独立正解は[build-expected.mjs](../src/adapters/cross-template/build-expected.mjs)が生成エンジン前に固定：24ケースの経路（AB/BA/AC）・方針・期待図形集合、KEEPのusable_rect正規化（0.07/0.14/0.86/0.74）への一様拡縮幾何、ADAPTの固定変換表（フォントYu Gothic、CASE_TITLE 24/TABLE_CELL 14/NODE 20/LOGO_NOTE 16、accent 1769AA、title/content領域、540高で正規化y≥0.92・650高で0.90のはみ出し禁止線）、固定要素期待値（FIXED_LOGO/FIXED_FOOTER/FIXED_PAGE各1）、素材hash manifest。KEEP用に独立参照12件（reference/<case>/のpptx+png+reference-result.json、**ローカル保管・Git除外**）も別経路で事前生成した。attempt-003で[notes-expectations.json](../expected/FX03/cross-template/notes-expectations.json)（スライドノート本文の独立期待値24件、spec v0.2）を追加固定した。

Windows、PowerPoint 16.0.20625.20206、Node v24.22.1、Windows PowerShell 5.1.26100.10248、System.IO.Compression + System.Drawing + 既存ImageMetrics.cs。既存PowerPointプロセスがあれば接続せず停止。追加導入・外部通信・リンク外部遷移なし。[環境](../runs/RUN-PoC05-20261212/PoC05/environment.json)。

## 比較結果

経路は A→B（960×540→720×540）、B→A（720×540→960×540）、A→C（960×540→**800×650**）の3系統×2方針×4種類=24例。最終runは **RUN-PoC05-20261212**（attempt-003補完後）。初回run RUN-PoC05-20261210・debug run（RUN-PoC05-debug1..11）・レビューrun（RUN-PoC05-review-20261212）は保全済み。

| 方針 | 構造・内容評価 | 画像/属性評価 | 観測 |
|---|---:|---|---|
| KEEP（12例） | 12/12 | 画像比較 12/12 pass | 独立参照PNGとの全画面比較。最大ChangedRate 0.00001402、最小SSIM 0.99999783（閾値 ChangedRate≤0.01・SSIM≥0.99・マスクなし） |
| ADAPT（12例） | 12/12 | 属性照合 12/12 pass | 変換表のフォント/サイズ/色/領域座標を図形名単位で照合。幾何差0.5pt・回転差0.1度以内、はみ出し0 |

KEEPの非ゼロ差（最大約1.4e-5）はアンチエイリアス由来の端数画素で、閾値内。画像一致をもって幾何/内容の合格とせず、構造評価は別途スナップショット照合で実施した。

## 内容・ノート・幾何・マスタ・固定要素

転用後の全24例で、本文/表数値/グラフ系列値/ロゴ画像/**スライドノート本文**の内容保持、図形集合の過不足なし、接続線（EDGE）の両端接続、埋込Workbookのパッケージ保持を再開封スナップショットで確認。ノートはソーススライドの本文を両方針で逐語転送し（spec v0.2 `notes_transferred:true`）、A由来16件は「出典：自作合成FX03。」、B由来8件は空で独立期待値と一致した。attempt-001ではノート転送が実装・正解の両方から抜けており16件で出典が消失していた（レビューREV-T010-01）。本runで補完した。

マスタ対応は対象レイアウト（FX02-<target>-M1-L1 slide1）を保持し、デザイン数は転用前後とも2で増加なし。マスタ/デザイン由来のFIXED_LOGO・FIXED_FOOTERとスライドのFIXED_PAGEは各1個を維持し、監査（audit.ps1）でパッケージのmedia/embeddingsとロゴバイト一致を記録。重複・欠落は検出されなかった。

## ADAPT属性照合の範囲（明記）

ADAPTの「変換属性100%」が意味するのは、変換表で定義した属性——フォント名/サイズ、文字色、ノード塗り・文字色、表の結合ヘッダ/本体の塗り・フォント、グラフの型/系列名/値/カテゴリ、ロゴ画像の出典・配置・LOGO_NOTE文字、領域座標・回転・はみ出し禁止線——の照合である。**グラフの軸（axis）・凡例（legend）の個別書式は変換表に個別規則を持たず、宛先既定値のまま**であり、実値照合の対象外である（レビュー指摘への明記）。軸/凡例の宛先既定への適合を別途保証するものではない。

## 通常操作・実編集・保存後検証

利用者が全24例のeditable.pptxを開き、チェックリストv2（[PoC05-edit-checklist-v2.md](../expected/FX05/alternatives/PoC05-edit-checklist-v2.md)、指示書§4-3へ対応付け）の全必須操作を実施：**全件でCASE_TITLE本文文字編集＋対象図形移動**、COMPAREはNODE_A/NODE_B移動とEDGE追従、CHARTはグラフデータ編集（埋込Workbookの実値変更）＋グラフ移動、TABLEはセル編集＋表移動、LOGOはLOGO_NOTE文字編集＋LOGO_IMG移動。Ctrl+S上書き保存後、verify-edits.ps1でedited-snapshot.jsonを取得し、強化版verify-edits.mjs（edit-verification-002）で**24/24が必須操作すべて適用・ノート保全・対象外変更0**を確認した。初回は2件不足（CASE_TITLE未編集1件・未保存1件）があり、利用者の追加編集で解消した（旧スナップショットedited-snapshot-001.jsonとして保全）。

**Excelについての訂正**：AIはExcelへCOM接続しなかったが、利用者は通常UIの「グラフデータの編集」から埋込Workbookの値を実際に変更した。レビュー（chart-data-review.json）で6/6件の編集後xlsx実値とsnapshot値の一致を独立確認済み（5件が120/150/185、BA-KEEPが125/150/180）。「Excelデータ編集は未検証」とした初回報告の記述は誤りで、本記述へ訂正する。

## 未知領域停止・代替・回帰

未知の直接図形名を含む負例（RUN-PoC05-neg-unknown/PoC05/CT-AB-KEEP-TABLE）で、転用前に`Unknown transfer shape(s)`で停止することを確認。無言の削除・変換は行わない設計。KEEP/ADAPTは全24例で両方実行し、方針別に独立正解の種類が異なる（KEEP=画像一致、ADAPT=属性一致）ため相互代替ではなく補完関係。attempt-001の参照正解修正・attempt-003のノート/操作範囲補完を含め、影響する全24例を新runで再転用・再監査・再評価・再編集確認した。旧runと失敗過程は上書きせず保全。

## 不具合・制約・未検証

- spec.jsonの表fixture修正・.mjs構文エラー・CRLF混入などのdebug経緯はdebug runとして保存。
- ExcelへのAI接続はゼロ。チャート埋込Workbookはパッケージ部品として保持され、利用者の通常UI編集で実値変更を確認済み。Excel側での直接編集（Excelアプリで開く等）は未検証。
- ADAPTの軸/凡例は宛先既定値で個別照合対象外（上記「照合範囲」参照）。
- 未検証：macOS、他Officeバージョン、FX02 A/B/C以外の任意テンプレート、実運用規模での性能。本番実装・正式採用は未承認（proposed_unapproved）。

## 証跡

- [final-summary-001.json](../runs/RUN-PoC05-20261212/PoC05/final-summary-001.json)／[evidence-index-001.json](../runs/RUN-PoC05-20261212/PoC05/evidence-index-001.json)（全275ファイルのhash一覧）／[code-manifest-001.json](../runs/RUN-PoC05-20261212/PoC05/code-manifest-001.json)／[environment.json](../runs/RUN-PoC05-20261212/PoC05/environment.json)
- [評価summary](../runs/RUN-PoC05-20261212/PoC05/evaluation-002/summary.json)／[画像結果12件](../runs/RUN-PoC05-20261212/PoC05/image-results.json)／[編集検証summary](../runs/RUN-PoC05-20261212/PoC05/edit-verification-002/summary.json)
- 独立正解: [spec.json v0.2](../expected/FX03/cross-template/spec.json)、[cases.json](../expected/FX03/cross-template/cases.json)、[keep-geometry.json](../expected/FX03/cross-template/keep-geometry.json)、[adapt-cases.json](../expected/FX03/cross-template/adapt-cases.json)、[fixed-elements.json](../expected/FX03/cross-template/fixed-elements.json)、[notes-expectations.json](../expected/FX03/cross-template/notes-expectations.json)、[source-manifest.json](../expected/FX03/cross-template/source-manifest.json)
- 実装: [transfer.ps1](../src/adapters/cross-template/transfer.ps1)、[audit.ps1](../src/adapters/cross-template/audit.ps1)、[verify-edits.ps1](../src/adapters/cross-template/verify-edits.ps1)、[evaluate.mjs](../tests/cross-template/evaluate.mjs)、[verify-edits.mjs](../tests/cross-template/verify-edits.mjs)、[transform.mjs](../src/core/cross-template/transform.mjs)
- レビュー・初回run: [attempt-002](../../tasks/results/T01-010/attempt-002.md)、RUN-PoC05-20261210、RUN-PoC05-review-20261212

## 2026-12-13 完了再判定

[attempt-004](../../tasks/results/T01-010/attempt-004.md)で前回3指摘の解消を独立確認し、DONEを維持。48PPTXのノート保持24/24、全24件の必須通常編集保存差分、グラフ6件の実xlsx/cache/snapshot一致、Git追跡解除とローカル保全を確認した。

上のExcel訂正節に記載した具体的編集値は旧runの確認値。新runではAB-KEEP/AB-ADAPT/BA-KEEP/AC-KEEPが120/150/185、BA-ADAPTが120/150/186、AC-ADAPTが125/150/180で、それぞれcache/snapshot一致。新しい独立確認はRUN-PoC05-review-20261213/PoC05/package-review.jsonを参照。軸/凡例の個別書式適応は明示した範囲外のまま、正式技術採用は未承認。
