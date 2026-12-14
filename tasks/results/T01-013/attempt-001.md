# T01-013 実行結果 attempt-001

- 実行状態：実行中
- タスク状態：IN_PROGRESS
- 指示書の実行時パス・現在パス：tasks/instructions/T01/T01-013.md（未移動）
- 指示書版・hash／入力版・hash／コード版：instruction_version 0.1、input-snapshot.json
- 開始日時：2026-12-13（Asia/Tokyo）
- 作業者／確認者：Devin（実装・自動検証）／通常操作確認は利用者へ依頼予定
- 前提タスク結果・必要決定・承認記録：T01-010 attempt-004 DONE（ノート保全・編集補完・Git保管確認済み）、T01-011 attempt-003 DONE（修正後06利用者確認済み）、T01-012 attempt-007 DONE（G07軸編集・manual-input-004全9対象一致）。必要決定なし。閾値はproposed_unapproved
- 変更ファイル：本attempt、input-snapshot.json、ledger-before相当、task-indexの当該行、poc/src/adapters/slide-images/input-snapshot.mjs
- 出力・証跡への相対リンク：poc/expected/PoC08/、poc/work/PoC08/、poc/src/core/slide-images/、poc/src/adapters/slide-images/、poc/tests/slide-images/、poc/reports/PoC08.md、poc/runs/<run-id>/PoC08/

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 代表20枚・全基準・静止フレーム・独立表示正解・人手操作と機械照合の対応を実行前に固定 | これから実施 | 未採取 | input-snapshot.json | 実験未実施 |
| AC02 | 20枚×3回と追加サイズ全件を実行し、ID/寸法/比率/内容/画像差/フォントを評価 | これから実施 | 未採取 | 未作成 | 実験未実施 |
| AC03 | 全20枚の画像転用・通常操作・保存再開封と動的2例の別記録 | これから実施 | 未採取 | 未作成 | 実験未実施 |
| AC04 | 予熱1回と別5測定、未達の必要代替・回帰、全ACの証跡監査と報告 | これから実施 | 未採取 | 未作成 | 実験未実施 |

## 観測事実

- 前提3タスクはすべてDONEで、レビュー再判定も完了。T01-010はノート転送・通常操作・Git保管の補完がattempt-004で独立確認済み。
- 開始時点でPowerPointプロセスなし、Node v24.22.1、Windows PowerShell 5.1.26100.10248、Office 16.0.20625.20206。
- FX02=A/B/C.pptx各1ファイル、FX03=source.pptx(12枚)+cross-template派生、FX06=review-editable-001配下7ファイル、FX07=initial/updated-review-editable.pptxの構成を確認。

## 推測・提案

- なし（実験前）。

## 未完了・課題・制約

- 代表20枚の選定・独立基準・集約資料・性能測定・利用者確認が未実施。
- 必要な人手確認が残る場合はBLOCKED/REVIEWへ遷移し、成功扱いしない。

## PoCの場合

- PoC ID／run-id／case-id：PoC08／未採番／IMG01～IMG20、主60出力＋追加40出力
- 実験実施状態／機能判定／基準承認状態：未実施／未評価／proposed_unapproved
- 母数不足・除外・必須手動未確認：全件未実施
- 元方式の失敗と代替試験・回帰証跡：なし
- macOSで共通化可能・置換必要・未検証：未検証

## 台帳更新と終了

- T01-013をTODOからIN_PROGRESSへ更新し、latest_resultを本attemptへ設定する。
