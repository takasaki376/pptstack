# T01-015 実行結果 attempt-001

- 実行状態：実行中
- タスク状態：IN_PROGRESS
- 指示書の実行時パス・現在パス：tasks/instructions/T01/T01-015.md（版0.1、実行時点で未移動）
- 指示書版・hash／入力版・hash／コード版：[input-snapshot.json](input-snapshot.json)（指示書0.1、20入力のSHA256/bytesを固定）
- 開始日時：2026-12-15 00:15 JST（Asia/Tokyo）／終了日時：未定
- 作業者：Devin（SWE-2 Flash Medium、ローカル）／確認者：利用者（人手操作待ち予定）
- 前提タスク結果・必要決定・承認記録：T01-004 DONE（FX02複製方式・固定要素保全）、T01-005 DONE（論理ID/物理ID・衝突停止）、T01-013 DONE（画像差未達・画面取得制約・ShowType=3事故の教訓）。required_decisionsなし。基準は全てproposed_unapprovedのまま扱う。
- 変更ファイル：tasks/results/T01-015/（本結果・input-snapshot.json）、poc/expected/PoC13/、poc/src/core/offslide-badges/、poc/src/adapters/offslide-badges/、poc/tests/offslide-badges/、poc/work/PoC13/、poc/runs/<run-id>/PoC13/、poc/reports/PoC13.md、台帳当該行・生成一覧。既存変更（docs/traceability.md、tasks/dependencies.md、task-index.md/yaml等）は保全し、無関係変更を混ぜない。
- 出力・証跡への相対リンク：実験完了後に追記。

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 3サイズ6ケースの入力/独立正解/ID・案グループ/許可ルール/全確認方法と分母を実行前に固定 | poc/expected/PoC13/ 6ファイル＋preflight検査 | 未採取 | | |
| AC02 | 全6件の編集時識別、ショー/PNG/PDF/印刷プレビューの非露出と本文非侵入 | 6編集画面・24表示/出力・保存PPTX幾何・人手確認 | 未採取 | | |
| AC03 | 限定除外の正常/負例と全6案の独立削除試験・利用者の3削除を評価し設計書/完了報告へ同期 | 対照群/負例、保存前後PPTX、削除ID差分、設計JSON/MDと案一覧、保存後照合 | 未採取 | | |
| AC04 | 未達の必要代替・回帰、評価器の負例、全AC証跡監査と結果報告 | 代替比較、最終run別集計、evidence/code manifest、自己除外hash監査、PoC13報告 | 未採取 | | |

## 観測事実

（実施後に記録）

## 推測・提案

（実施後に記録）

## 未完了・課題・制約

- MAN-05（ワッペン通常画面と投影）はpendingのまま。本タスクで必要な人手操作を具体化して依頼する。
- 既存PowerPointプロセスへは接続しない。ユーザーがPowerPointを開いている場合は保存・終了を待つ。

## PoCの場合

- PoC ID／run-id／case-id：PoC13／RUN-PoC13-devin-001（予定）／BD-A-1,BD-A-2,BD-B-1,BD-B-2,BD-C-1,BD-C-2
- 実験実施状態／機能判定／基準承認状態：未実施／未判定／proposed_unapproved維持

## 台帳更新と終了

- statusをIN_PROGRESSへ更新。latest_resultは本attempt。終了時にcheck/generate/generate --checkを実施。
