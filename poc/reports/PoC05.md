# PoC05 異テンプレート間転用

2026-12-10／T01-010。異なるスライドサイズ・マスタを持つテンプレート間で、TABLE/CHART/COMPARE/LOGOの4種類をKEEP（幾何転写）とADAPT（属性変換）の2方針で転用する24例を実施した。**規定実験・独立正解・通常操作編集確認を完了**。全閾値はproposed_unapprovedで、技術の正式採用や任意テンプレートへの適用を承認したものではない。

## 入力・独立正解・環境

素材はFX02の確認済みテンプレートA（960×540、FX02-A-M1-L1）・B（720×540、FX02-B-M1-L1）・C（720×650）を使い、[create-sources.ps1](../src/adapters/cross-template/create-sources.ps1)で合成した`source-A.pptx`/`source-B.pptx`各4枚（CT-A/CT-B-{TABLE,CHART,COMPARE,LOGO}、FIXED_PAGE「1」〜「4」、マスタ固定要素FIXED_LOGO/FIXED_FOOTER）と`assets/logo.png`。グラフは埋込Workbookを持つネイティブ図形として作成し、利用者のExcelプロセスへは接続しなかった。素材プレビュー8枚は利用者が確認済み（source-manifest.json、normal_confirmation）。

独立正解は[build-expected.mjs](../src/adapters/cross-template/build-expected.mjs)が生成エンジン前に固定：24ケースの経路（AB/BA/AC）・方針・期待図形集合、KEEPのusable_rect正規化（0.07/0.14/0.86/0.74）への一様拡縮幾何、ADAPTの固定変換表（フォントYu Gothic、CASE_TITLE 24/TABLE_CELL 14/NODE 20/LOGO_NOTE 16、accent 1769AA、title/content領域、540高で正規化y≥0.92・650高で0.90のはみ出し禁止線）、固定要素期待値（FIXED_LOGO/FIXED_FOOTER/FIXED_PAGE各1）、素材hash manifest。KEEP用に独立参照12件（reference/<case>/のpptx+png+reference-result.json）も別経路で事前生成した。

Windows、PowerPoint 16.0.20625.20206、Node v24.22.1、Windows PowerShell 5.1.26100.10248、System.IO.Compression + System.Drawing + 既存ImageMetrics.cs。既存PowerPointプロセスがあれば接続せず停止（実際に残存プロセスで1回停止し、利用者が閉じた後に再開）。追加導入・外部通信・リンク外部遷移なし。[環境](../runs/RUN-PoC05-20261210/PoC05/environment.json)。

## 比較結果

経路は A→B（960×540→720×540）、B→A（720×540→960×540）、A→C（960×540→720×650）の3系統×2方針×4種類=24例。debug run（RUN-PoC05-debug1..11）は失敗過程として保存し、最終run RUN-PoC05-20261210を回帰記録とした。

| 方針 | 構造・内容評価 | 画像/属性評価 | 観測 |
|---|---:|---|---|
| KEEP（12例） | 12/12 | 画像比較 12/12 pass | 独立参照PNGとの全画面比較。最大ChangedRate 0.00001402、最小SSIM 0.99999783（閾値 ChangedRate≤0.01・SSIM≥0.99・マスクなし） |
| ADAPT（12例） | 12/12 | 属性照合 12/12 pass | 変換表のフォント/サイズ/色/領域座標を図形名単位で照合。幾何差0.5pt・回転差0.1度以内、はみ出し0 |

KEEPの非ゼロ差（最大約1.4e-5）はアンチエイリアス由来の端数画素で、閾値内。画像一致をもって幾何/内容の合格とせず、構造評価は別途スナップショット照合で実施した。

## 内容・幾何・マスタ・固定要素

転用後の全24例で、本文/表数値/グラフ系列値/ロゴ画像の内容保持、図形集合の過不足なし、接続線（EDGE）の両端接続、埋込Workbookのパッケージ保持を再開封スナップショットで確認。マスタ対応は対象レイアウト（FX02-<target>-M1-L1 slide1）を保持し、デザイン数は転用前後とも2で増加なし。マスタ/デザイン由来のFIXED_LOGO・FIXED_FOOTERとスライドのFIXED_PAGEは各1個を維持し、監査（audit.ps1）でパッケージのmedia/embeddingsとロゴバイト一致を記録。重複・欠落は検出されなかった。

## 通常操作・実編集・保存後検証

利用者が全24例のeditable.pptxを開き、種類別の編集（COMPARE：NODE_A/NODE_B移動でEDGE追従、CHART：グラフデータ1か所変更、TABLE：セル1つ変更、LOGO：LOGO_NOTE文字編集+LOGO_IMG移動）を実施。編集手順は[poc/expected/FX05/alternatives/PoC05-edit-checklist.md](../expected/FX05/alternatives/PoC05-edit-checklist.md)にファイル単位で記載（利用者指定によりFX05配下へ配置）。Ctrl+S上書き保存後、verify-edits.ps1でedited-snapshot.jsonを取得し、verify-edits.mjsで**24/24が期待変更のみ**（対象外変更0・破損なし）を確認した。手順は「利用者が開く前に編集用コピーを作成→そのコピーを開く→Ctrl+S」で、評価原本output.pptxは未変更のまま保全。

## 未知領域停止・代替・回帰

未知の直接図形名を含む負例（RUN-PoC05-neg-unknown/PoC05/CT-AB-KEEP-TABLE）で、転用前に`Unknown transfer shape(s)`で停止することを確認。無言の削除・変換は行わない設計。KEEP/ADAPTは全24例で両方実行し、方針別に独立正解の種類が異なる（KEEP=画像一致、ADAPT=属性一致）ため相互代替ではなく補完関係。全24例の転用・再開封・評価を最終runで一括再実施しており、途中の参照正解修正（spec.jsonの表fixture等）を含め最終状態で回帰した。

## 不具合・制約・未検証

- PowerShell 5.1の既定エンコーディング問題を避けるため、ps1はBOM付きUTF-8で作成。COM接続は既存POWERPNTプロセス検出時に停止する設計で、実際に1回ブロックされ利用者のプロセス終了後に再開した。
- Excelは一切接続していない。チャートは埋込Workbookをパッケージ部品として保持するコピー方式で、Excel上での編集は未検証（POC範囲外）。
- 未検証：macOS、他Officeバージョン、FX02 A/B/C以外の任意テンプレート、実運用規模での性能。本番実装・正式採用は未承認（proposed_unapproved）。

## 証跡

- [final-summary-001.json](../runs/RUN-PoC05-20261210/PoC05/final-summary-001.json)／[evidence-index-001.json](../runs/RUN-PoC05-20261210/PoC05/evidence-index-001.json)（全267ファイルのhash一覧）／[code-manifest-001.json](../runs/RUN-PoC05-20261210/PoC05/code-manifest-001.json)
- [評価summary](../runs/RUN-PoC05-20261210/PoC05/evaluation-002/summary.json)／[画像結果12件](../runs/RUN-PoC05-20261210/PoC05/image-results.json)／[編集検証summary](../runs/RUN-PoC05-20261210/PoC05/edit-verification-001/summary.json)
- 独立正解: [spec.json](../expected/FX03/cross-template/spec.json)、[cases.json](../expected/FX03/cross-template/cases.json)、[keep-geometry.json](../expected/FX03/cross-template/keep-geometry.json)、[adapt-cases.json](../expected/FX03/cross-template/adapt-cases.json)、[fixed-elements.json](../expected/FX03/cross-template/fixed-elements.json)、[source-manifest.json](../expected/FX03/cross-template/source-manifest.json)
- 実装: [transfer.ps1](../src/adapters/cross-template/transfer.ps1)、[audit.ps1](../src/adapters/cross-template/audit.ps1)、[verify-edits.ps1](../src/adapters/cross-template/verify-edits.ps1)、[evaluate.mjs](../tests/cross-template/evaluate.mjs)、[verify-edits.mjs](../tests/cross-template/verify-edits.mjs)、[transform.mjs](../src/core/cross-template/transform.mjs)
