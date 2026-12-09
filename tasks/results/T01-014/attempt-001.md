# T01-014 実行結果 attempt-001

- 実行状態：環境待ち（初期素材の必須通常操作確認待ち）
- タスク状態：BLOCKED
- 指示書：tasks/instructions/T01/T01-014.md、版0.1
- 前提：T01-002 DONE、必要決定なし。入力hashはinput-snapshot.json。

- 実行日：2026-12-09（Asia/Tokyo）。開始ISO日時はinput-snapshot.json、作業者Codex、確認担当は利用者。
- 変更：FX11/expected、notes系PoCコード・試験、PoC14報告、当該台帳/生成一覧、本結果、FX11 PPTXのGit除外。
- 成果：[PoC14報告](../../../poc/reports/PoC14.md)、[初期確認手順](../../../poc/expected/FX11/source-review.md)。

## 完了条件ごとの確認

|AC|実施した検証|結果・実測/母数|未確認|
|---|---|---|---|
|AC01|3枚×B/C/Dの独立期待文、本文必須項目、出典/TBD、1箇所更新前後を事前固定|9/9固定、初期PPTX3枚作成・再開封・XML本文一致|初期素材の通常操作確認|
|AC02|生成/取得/更新のコード準備と単体試験|9期待文のロジック照合成功。初期素材の作成のみ実機実施|9例の実機生成/取得/更新/再開封と通常ノート編集は未実施|
|AC03|本文placeholder選択/曖昧停止、notesMaster/固定要素/関連パーツ比較器と必須説明/TBD台帳|単体試験で境界拒否と保全差分を確認|9実機ケースの測定・代替要否は未判定|

## 観測事実

run-idはRUN-PoC14-20261209、証跡はpoc/runs/<run-id>/PoC14/。fixture-001に初期PPTX・3枚PNG・構造・全XML・実行結果、preparation.jsonに独立期待値と入力hash、plan-001に全9要求を保存。元ノートの全文は3/3で一致。S02本文PNGを目視確認。初期素材作成は所有PowerPointだけで実行、既存アプリへ接続せず。

ノート9＋タスク管理43＝52テスト成功。生成器は固定合成コンテンツの組立で、AI文章品質の評価ではない。初期XMLでCRLFを観測し、事前定義のCRLF/CR→LF正規化後に一致。文字幅/空白等は保持。

## 未完了・解除条件

利用者へsource-review-editable.pptxの通常表示・ノート・固定要素確認とPowerPoint終了を依頼済み。指示書§3-1による必須確認。初期確認はpending、後段の全9例もnot_run。未実施を成功やN/Aへ変更していない。回答後は新attemptで初期確認記録を保存し、run.ps1を実行→XML抽出/画像比較/評価→全9例の編集用コピー準備→通常ノート編集確認を行う。

## PoC・制約

PoC14は準備/初期素材作成まで。基準はproposed_unapproved、機能合否未判定、正式採用なし。Open XML編集代替はCOM評価後に必要なら実施、未比較を優位としない。性能・macOS・他AI実機・Python head_check未実施。全文とUI表示を別に評価し、印刷1ページへの長文収容を新たな要件にしない。証跡はローカル/Git除外、バックアップ未確認、削除は別途確認。

## 台帳更新と終了

当該行のみBLOCKED、latest_resultは本記録。指示書は移動せず。管理check/generate/generate --checkを実施しfinal-validation.jsonへ記録する。次に行うのはT01-014の初期素材確認回収のみ。後続タスクは実行しない。
