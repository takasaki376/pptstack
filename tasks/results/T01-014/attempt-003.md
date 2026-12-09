# T01-014 実行結果 attempt-003

- 実行状態：完了
- タスク状態：DONE
- 再開理由：利用者が「編集しました。全て問題ありません。」と回答。
- 前回結果：attempt-002.md（保全）。指示書0.1・入力/前提/保管条件を継承。

- 実行日：2026-12-10（Asia/Tokyo）、作業者Codex／通常操作確認者：利用者。
- 指示書：実行時tasks/instructions/T01/T01-014.md → 現在tasks/finish/T01-014.md、版0.1、開始時SHA256不変。
- 出力：[PoC14報告](../../../poc/reports/PoC14.md)、[確認記録](../../../poc/expected/FX11/review-manifest.json)。
- 証跡：poc/runs/RUN-PoC14-20261209/PoC14/manual-input-001/に編集後3ファイル・hash・全文XML・検証結果を保全。
- 変更：notes系回収/最終確認コード、確認台帳、報告、本結果、当該タスク台帳/指示書所在/生成一覧。

## 完了条件ごとの確認

|AC|検証と結果|証跡|
|---|---|---|
|AC01|独立9期待文・必須項目・出典/TBDと更新前後正解を継承。初期素材は利用者確認済み|attempt-001/002、expected/FX11|
|AC02|自動生成/取得/1箇所更新・再開封9/9、利用者が全9例編集・保存再開封に問題なしと回答。編集後全文は期待する1追記だけを含み9/9完全一致|manual-input-001/verification.json、confirmation.json|
|AC03|元の必須説明/既存文/出典/TBD保持、ノートページ非本文・関連パーツ保持。自動マスタ更新0。手動保存の動的日付キャッシュだけを分離照合|evaluation-002、manual-input-001/dynamic-dates.json|

## 観測事実・制約

利用者の編集済みコピーを別保存して抽出。通常編集確認済みの追記が全9件で完全一致し、ノート非対象文・出典/TBDの欠落なし。マスタ/レイアウトのdatetimeFigureOut等の動的フィールド表示だけが2026/12/9→2026/12/10へ変化。フィールドID/型/書式・固定日付文字列を保ったまま表示値のみを比較から分離すると全パーツが一致した。生XMLと元差分は保全し、一般的なマスタ変更を無視していない。

前回のノート10＋管理43＝53試験成功を継承。今回は保存後XML比較のみで、利用者アプリへ接続や終了を行っていない。ノート画面は利用者確認で成立、自動notes-page.pngは不成立のまま保持。基準はproposed_unapproved、正式採用なし。性能・他OS/AI実機・Python head_checkは未実施。ローカル/Git除外・削除別確認・バックアップ未確認を継承。

## 台帳更新と終了

DONE、latest_resultを本記録へ更新し、指示書はhash不変でfinishへ移動。instruction_path/contract_refと生成一覧を同期。他120タスク行を開始時snapshotと照合して一致。check/generate/generate --check・要件検査を実施。後続タスクは実行しない。
