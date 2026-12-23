# T01-015 実行結果 attempt-002

- 実行状態：自動検証完了・人手確認待ちで停止
- タスク状態：IN_PROGRESS（人手未確認のためDONE不可）
- 指示書の実行時パス・現在パス：tasks/instructions/T01/T01-015.md（版0.1、未移動）
- 指示書版・hash／入力版・hash／コード版：attempt-001のinput-snapshot.jsonを継続使用。コードはpptx.mjs/exclusion.mjs/verdict.mjs/deletion.mjs等を修正（evidence-manifestで固定予定）
- 開始日時：2026-12-16（Asia/Tokyo）／終了日時：2026-12-16（自動分）
- 作業者：Devin（SWE-2 Flash Medium、ローカル）／確認者：利用者（人手操作待ち）
- 前提タスク結果・必要決定・承認記録：attempt-001と同じ。基準はproposed_unapproved維持
- 変更ファイル：poc/src/core/offslide-badges/{pptx,exclusion,verify,deletion,verdict}.mjs、poc/src/adapters/offslide-badges/{make-export-spec,make-compare-plan,make-compare-plan-pdf,make-controls,make-image-variant.ps1,scan-badge.ps1,image-check,delete-slide.ps1,trial-deletion,preflight}.mjs/ps1、poc/src/adapters/slide-images/export-images.ps1、poc/tests/offslide-badges/verdict-negatives.mjs、poc/expected/PoC13/manual-checklist.{md,csv}（devin-003へ同期・旧版はmanual-checklist-devin001.*へ別名保全）、poc/runs/RUN-PoC13-devin-003/PoC13/、poc/work/PoC13/RUN-PoC13-devin-003/（human-check/含む）、poc/reports/PoC13.md、本結果
- 出力・証跡への相対リンク：poc/runs/RUN-PoC13-devin-003/PoC13/、poc/reports/PoC13.md

## 観測事実（自動検証・全て実測）

- run-id：RUN-PoC13-devin-003。devin-001/002および旧出力（png/, controls/, controls-002/, deletion/, deletion-002/003, preflight.json等）は失敗・途中経過として全て保全、削除なし
- review資料：review-A/B/C-editable.pptx・review-*-nobadge.pptx（各2枚）。ShowType=1/AdvanceMode=1をbuild-result.jsonで確認
- 幾何：inspect-decks-003.jsonで全6枚 pass（custDataLstをp:nvPr配下から正しく読み、slideLayout/masterのplaceholder継承座標をfail-closedで解決）
- PNG：png-002/main1920に12実体。editable/nobadge sha256全6件一致、compare-result.json 6/6 pass（ChangedRate=0/SSIM=1.0）。画像負例：image-check/でbadge色注入検出・blank非合格を確認、正常6件badge_px=0
- PDF：pdf/に6実体（各2ページ）。ラスタeditable/nobadge一致、compare 6/6 pass。WinRT SizeはDIP(96dpi)でptではない点を報告へ記載
- 削除試行：deletion-004/で6/6 pass（COM・Save→Close→同一app再開封→枚数/ID/ShowType/AdvanceMode/保全照合・証跡JSON保存）
- 限定除外：controls-003/で18/18 pass、false_exclusions=0（期待除外対象との照合で集計）。group照合はPOC_GROUPタグまたはrules.deck_group_map（POC_DECK→ALT-X）のPoC局所方式。欠落=violation_group_unknown、不一致=violation_group_mismatchで除外しない
- 負例：verdict-negatives.mjs 30/30 pass＋image-check（負例2＋正常1の別母数）。NEG-16で証跡監査（5/6・重複・別run・hash/path不一致）を、NEG-17でfinalRunVerdictのstale pass不可・preflight gateを実関数で検証
- 証跡監査：audit-run.mjsで39/39 checks pass。case ID集合・件数・sha256・PNG寸法・PDF 6×2ページ・削除6件の詳細（ID集合/再開封/ShowType/同期/保全）・人手未実施を照合。work内inspect/preflight/review原本をrun/preserved/へコピー保全。evidence-manifest-002/code-manifest-002を自己/循環参照除外で作成し全hash再照合。AC01-04は機械検査から導出され全true、human={}でfinalRunVerdict=INCOMPLETE（audit-002.json）。audit-001/manifest-001は初回のpdf-raster計数ミスを含む失敗記録として保全
- preflight：初回はcoverage-assignedで失敗（COV-15の条件付きN/A行を未割当扱い）→na_reason付き行を割当済みとする判定へ修正しpreflight-002.jsonでpass。**実験後の後追い実行であり事前未実施は逸脱**。preflight.json（旧結果）保全
- 人手依頼準備：human-check/に編集コピー3件＋HUMAN-CHECK.md。manual-checklist.md/csvをdevin-003・実在パス・18画面ファイル名（{A,B,C}-s{1,2}-{edit,show,print}.png）・順序（全表示確認→案2削除→Ctrl+S→閉じる→再開封警告なし→最後にPowerPoint終了）へ同期。旧版は別名保全

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 実行前固定 | expected 6ファイル＋fixture hash照合。preflightは事後実行でpass | 概ね充足（preflight事後=逸脱記録） | poc/expected/PoC13/, preflight-002.json | 実験前preflight未実施（逸脱） |
| AC02 | 編集識別・非露出・非侵入 | 幾何6/6・PNG 6/6・PDF 6/6・badge色スキャン6/6 | 自動分は全pass | inspect-decks-003.json, png-002/, pdf/, image-check/ | 編集6・ショー6・印刷プレビュー6の18画面とPNG目視6・PDF全6ページの人手未実施 |
| AC03 | 限定除外・削除・同期 | 対照18/18(false_exclusions=0)・削除6/6・同期検証込み | 自動分は全pass | controls-003/, deletion-004/ | 人手3削除（Ctrl+S→再開封）未実施 |
| AC04 | 負例・監査・報告 | 負例30/30＋画像負例3・preflight・報告作成 | 自動分は全pass | negatives/, image-check/, poc/reports/PoC13.md | 人手証跡が揃うまでfinalRunVerdict=INCOMPLETE |

## 観測事実

上記「観測事実」節の通り。finalRunVerdictの評価：acs自動分は全pass相当だがhuman={}のためverdict=INCOMPLETE。

## 推測・提案

- editable/nobadgeのPNG/PDFがsha256一致するのはバッジがスライド矩形外にあるため。バッジ存在の担保はZIP/XML幾何と編集画面の人手確認に依存する設計であり、画像差分だけではバッジ有無を証明できない（image-checkの注入負例がこの限界を補完）。
- deck_group_mapはPoC局所の対応表であり正式仕様ではない。exclusion-rules-v001.json（map無し版）との差分は報告に記録。

## 未完了・課題・制約

- 人手確認が全て未実施：18画面証跡（human-check/screenshots/へ所定ファイル名）・PNG目視6・PDF全6ページ・手動削除3（保存→閉じる→再開封・警告なし→最後にPowerPoint終了）。未確認のままDONE不可
- preflight事後実行の逸脱を記録済み。今後は実験前にpreflightを必須ゲートとする
- PDFページ寸法はDIP表記でptと単位が異なる（内容同一性はラスタ一致で確認済み）

## PoCの場合

- PoC ID／run-id／case-id：PoC13／RUN-PoC13-devin-003／BD-A-1..BD-C-2
- 実験実施状態／機能判定／基準承認状態：自動実験は完了・全pass／機能判定は人手待ちで未確定／proposed_unapproved維持

## 台帳更新と終了

- statusはIN_PROGRESS維持。latest_resultは本attempt（task-index.yaml更新済み）。管理ツール check/generate/generate --checkを実施。人手確認の回答を受けて最終判定へ進む。

## Codexによる委託結果レビュー

- 評価器の固定値だけの負例、欠落ラベルの見逃し、group照合不足、画像負例不足、編集画面の期待値逆転、監査の件数型・PNG索引漏れを差し戻し、修正後の保存結果を確認した。
- controls-003は18/18・誤除外0、PDF比較6/6、画像負例2件と正常1件の期待一致、評価器30/30、audit-002の39/39を確認。
- evidence-manifest-002の299件とcode-manifest-002の288件を独立再照合し、不一致0件。run/workの生証跡はGit非追跡かつ除外対象。管理ツールgenerate --checkを独立実行しPASS・0 warningsを確認。
- 人手確認は未実施。編集6・ショー6・印刷プレビュー6の画面、PNG/PDF目視、3ファイルの案2削除・保存・再開封を回収してから最終評価する。DONEとは判定しない。
