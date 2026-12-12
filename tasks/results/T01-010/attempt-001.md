# T01-010 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書の実行時パス・現在パス：tasks/instructions/T01/T01-010.md → tasks/finish/T01-010.md（完了保管）
- 指示書版・hash／入力版・hash／コード版：instruction_version 0.1、input-snapshot.json、code-manifest-001.json
- 開始日時：2026-12-10T10:27:17.845Z（UTC）
- 作業者／確認者：Devin（実装・自動検証）／通常操作確認は利用者（24件すべて実施済み）
- 前提タスク結果・必要決定・承認記録：T01-009 attempt-001 DONE。必要決定なし。提案基準はproposed_unapproved
- 変更ファイル：poc/expected/FX03/cross-template/（spec・cases・keep-geometry・adapt-cases・fixed-elements・source-manifest・reference/12件）、poc/fixtures/FX03/cross-template/（source-A/B.pptx・assets/logo.png・snapshots・previews）、poc/src/core/cross-template/transform.mjs、poc/src/adapters/cross-template/（transfer/audit/verify-edits/build-expected/build-reference-keep/create-sources/export-previews/inspect-templates/make-negative/normalize-source-a/snapshot-sources/prepare）、poc/tests/cross-template/（evaluate/verify-edits/finalizeほか）、poc/reports/PoC05.md、poc/runs/RUN-PoC05-20261210/PoC05/（24ケース×証跡+summary群）、RUN-PoC05-debug1..11・RUN-PoC05-neg-unknown（失敗・負例の保全）、poc/expected/FX05/alternatives/PoC05-edit-checklist.md（利用者指定配置）、tasks管理ファイル
- 出力・証跡への相対リンク：poc/reports/PoC05.md、poc/runs/RUN-PoC05-20261210/PoC05/{final-summary-001,evidence-index-001,environment,code-manifest-001}.json、poc/runs/RUN-PoC05-20261210/PoC05/evaluation-002/summary.json、image-results.json、edit-verification-001/summary.json、poc/expected/FX03/cross-template/

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 全24例の素材・方針・座標/テーマ変換・固定要素優先・独立構造/画像正解が実行前に固定される | spec/cases/keep-geometry/adapt-cases/fixed-elements/source-manifestをbuild-expected.mjsで生成エンジン前に固定。KEEP独立参照12件をbuild-reference-keep.ps1で別経路生成。素材プレビュー8枚を利用者確認 | 24/24ケース分固定済み。素材確認=利用者確認済み（normal_confirmation） | poc/expected/FX03/cross-template/、source-manifest.json | なし |
| AC02 | 24例の転用・再開封・内容/数値/編集性と方針別の画像/属性/はみ出しを評価する | transfer.ps1で24例転用→output/editable/snapshot/audit取得→再開封評価。KEEPは独立参照PNGと全画面比較、ADAPTは変換表属性照合。編集後はedited-snapshotでverify-edits.mjs照合 | 転用24/24成功、構造/内容評価24/24 pass。KEEP画像12/12 pass（最大ChangedRate 0.00001402・最小SSIM 0.99999783、閾値≤0.01/≥0.99・マスクなし）。ADAPT属性12/12 pass・はみ出し0・幾何差≤0.5pt/回転≤0.1度。編集検証24/24 pass（期待変更のみ） | evaluation-002/summary.json、image-results.json、edit-verification-001/summary.json、各caseのaudit.json/result.json | Excel上でのグラフ編集は範囲外（埋込Workbookのパッケージ保持のみ確認） |
| AC03 | マスタ対応・重複/欠落・未知領域停止・未達の代替と関連回帰を報告する | audit.ps1でデザイン数（前後とも2）・FIXED_LOGO/FIXED_FOOTER/FIXED_PAGE各1・media/embeddings一致を全件記録。未知領域負例RUN-PoC05-neg-unknownで停止確認。KEEP/ADAPT両方実行の補完関係とdebug run保全を記録しPoC05.mdへ報告 | 重複/欠落0、未知図形名で`Unknown transfer shape(s)`停止を確認。最終runで24例一括再評価（回帰記録） | poc/reports/PoC05.md、RUN-PoC05-neg-unknown/PoC05/CT-AB-KEEP-TABLE/result.json、final-summary-001.json | なし |

## 観測事実

- 転用実装はtransfer.ps1：KEEPはFIXED_PAGE以外の全図形をコピーしusable_rectへ一様拡縮（オーバーフローガード付き）、ADAPTは固定変換表でネイティブ再構成。グラフは埋込Workbookを持つネイティブ図形コピーでExcelへ非接続。
- 画像比較は1920px幅キャンバス（高さは対象アスペクト比：B=1440、A=1080、C=1560）、マスクなし、既存ImageMetrics.csの8×8輝度SSIM（母分散）。閾値はPoC04と同じproposed_unapproved値。
- KEEPの非ゼロ差は最大約1.4e-5のChangedRateでアンチエイリアス由来。SSIM最小0.99999783。
- 途中でspec.jsonの表fixture（merged_header/values）を修正しbuild-expectedを再生成。以降の全ケースを最終runで再実行・再評価した。
- PowerShell既存プロセス検出でverify-edits初回が停止。利用者がPOWERPNTを閉じた後に再実行し24/24成功。残存プロセスは利用者側のもので、本ツールは接続していない。
- .mjs単行記法の構文エラー2件とCRLF混入1件を修正（debug runとして保存）。

## 推測・提案

- KEEPは「元の見た目をほぼ完全に保持したい」用途、ADAPTは「対象テンプレートの書式体系へ揃えたい」用途に適する。両方を常に実行して方針別の独立正解で評価する構成が有効だった。
- 異テンプレート転用はスライドサイズ差（960/720幅、高さ540/650）を正規化座標と変換表で吸収できることが確認できたが、任意テンプレート一般への拡張は未検証。

## 未完了・課題・制約

- 全閾値・評価基準はproposed_unapproved。技術の正式採用・本番実装は未承認。
- 未検証：macOS、他Officeバージョン、FX02 A/B/C以外のテンプレート、実運用規模の性能、Excel側でのグラフデータ編集。
- 利用者のExcel（売上管理.xlsx）が開いていたためExcelへの一切の接続を回避した。今後Excel連携を伴う検証では事前にブック状態の確認が必要。

## PoCの場合

- PoC ID／run-id／case-id：PoC05／RUN-PoC05-20261210（負例RUN-PoC05-neg-unknown、debug RUN-PoC05-debug1..11）／CT-<AB|BA|AC>-<KEEP|ADAPT>-<COMPARE|CHART|TABLE|LOGO> 24件
- 実験実施状態／機能判定／基準承認状態：全24例実施・評価完了／KEEP=画像一致・ADAPT=属性一致を確認／proposed_unapproved
- 母数不足・除外・必須手動未確認：なし（24/24実施、利用者編集確認24/24）
- 元方式の失敗と代替試験・回帰証跡：参照正解修正前の評価は破棄せずdebug/旧runとして保存し、最終runで全件再評価
- macOSで共通化可能・置換必要・未検証：未検証（Windows+PowerPoint COMのみ）

## 台帳更新と終了

- T01-010をIN_PROGRESSからDONEへ更新し、latest_resultを本attemptへ設定。完了指示書をtasks/finish/T01-010.mdへ移動しinstruction_path/contract_refを更新。管理ツールcheck/generateを実行。
