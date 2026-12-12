# T01-010 実行結果 attempt-003（レビュー補完）

- 実行状態：完了
- タスク状態：DONE
- 指示書の実行時パス・現在パス：tasks/finish/T01-010.md（変更なし）
- 指示書版・hash／入力版・hash／コード版：instruction_version 0.1、spec.json v0.2（sha256 798a2276…）、code-manifest-001.json（RUN-PoC05-20261212）
- 前回：attempt-001（初回実施・誤判定DONE）、attempt-002（CodexレビューでBLOCKED判定）。本attemptはattempt-002の指摘3件と付随指摘を補完した。
- 作業者／確認者：Devin（実装・自動検証）／通常操作確認は利用者（24件＋追加2件実施済み）
- 前提タスク結果・必要決定・承認記録：T01-009 DONE。必要決定なし。閾値はproposed_unapproved継続

## レビュー指摘への対応

| 指摘 | 対応 | 証跡 |
|---|---|---|
| REV-T010-01 ノート16件欠落 | spec v0.2で`notes_transferred:true`・`notes_policy`（逐語転送）を明示。transfer.ps1にGetNotesText/SetNotesTextを追加し両方針でスライドノート本文を転送。notes-expectations.json（24件分独立期待値、spec/snapshot hash付き）を新設しevaluate.mjsに`notes_transferred`照合を追加。新run RUN-PoC05-20261212で全24例再転用・再評価 | A由来16件=「出典：自作合成FX03。」、B由来8件=空で期待一致。evaluate 24/24 |
| REV-T010-02 操作範囲不足 | チェックリストv2で全24件にCASE_TITLE文字編集＋対象図形移動を必須化し種類別操作を対応付け（PoC05-edit-checklist-v2.md）。verify-edits.mjsを強化：CASE_TITLE text・図形移動・種類別必須（TABLE=セル+移動、CHART=データ+移動、COMPARE=EDGE追従、LOGO=注記文字+画像移動）・notes_preserved・許可名外変更検出。初回2件不足を利用者が追加編集し解消 | edit-verification-002で24/24 pass。グラフ6件の埋込xlsx実値はレビュー側で独立確認済み（chart-data-review.json） |
| REV-T010-03 reference Git追跡 | .gitignoreに`/poc/expected/FX03/cross-template/reference/`追加、`git rm --cached`で24ファイルをindexから解除（ローカル実体保全・削除なし） | git ls-files=0、作業ツリー12ディレクトリ残存 |
| 付随：Cサイズ誤記 | PoC05.mdを800×650へ訂正 | PoC05.md |
| 付随：Excel記述矛盾 | 「AIはExcel非接続」「利用者は通常UIでグラフデータ編集・実値確認済み」を分離記述へ訂正 | PoC05.md、chart-data-review.json |
| 付随：ADAPT軸/凡例 | 軸/凡例は宛先既定値で個別照合対象外である旨を報告へ明記 | PoC05.md「ADAPT属性照合の範囲」 |

## 完了条件ごとの確認（補完後）

| AC | 結果・実測/母数 | 証跡 |
|---|---|---|
| AC01 | 24例の素材・方針・座標/テーマ変換・固定要素優先・独立正解（構造/画像/ノート）を実行前に固定。spec v0.2＋notes-expectations.json。素材は利用者確認済み | expected/FX03/cross-template/一式、source-manifest.json |
| AC02 | RUN-PoC05-20261212で24/24転用・再開封。構造/内容/ノート24/24 pass。KEEP画像12/12（最大CR 0.00001402・最小SSIM 0.99999783）。ADAPT属性12/12・はみ出し0。通常操作は§4-3全項目を24件で実施しedit-verification-002で24/24 | evaluation-002/summary.json、image-results.json、edit-verification-002/summary.json |
| AC03 | マスタ対応（デザイン数2維持・FIXED要素各1）・重複欠落0・未知領域停止負例・KEEP/ADAPT補完関係・失敗run保全・Git保管整合を報告へ記録 | poc/reports/PoC05.md、RUN-PoC05-neg-unknown、final-summary-001.json |

## 観測事実

- 新run RUN-PoC05-20261212：転用24/24成功、audit24件、evaluation-002で24/24、image-results 12/12、edit-verification-002で24/24。finalizeでenvironment/code-manifest(75件)/evidence-index(275ファイル)を生成。
- ノート転送は両方針で実装。PowerShell COMのNotesPage body placeholder（Type=14, PlaceholderFormat.Type=2）へ本文を設定。BA8件はソースが空のため空のまま一致。
- verify-edits.ps1に`-CaseId`絞り込みを追加（部分再検証用）。2件の再スナップショット時にCOM孤児プロセス（不可視・所有分）を2回Stop-Processで終了。利用者のPowerPointには接続していない。
- 初回転写後のeditable.pptxはoutput.pptxの複製として新run内に作成（ユーザーが開く前に編集用コピーを用意する手順を維持）。

## 未完了・課題・制約

- ADAPTのグラフ軸/凡例は宛先既定値で個別照合対象外（報告に明記）。
- Excelアプリでの直接編集・macOS・他Office版・任意テンプレートは未検証。閾値はproposed_unapproved、正式採用は別途明示承認が必要。
- attempt-001/002の記録・旧run証跡はすべて保全。PoC05.mdは補完後状態を記述し、経緯は証跡リンクで追跡可能。

## 台帳更新と終了

- T01-010をBLOCKEDからDONEへ更新し、latest_resultを本attemptへ設定。指示書はtasks/finish/T01-010.mdのまま。管理ツールcheck/generate/generate --checkを実行。
