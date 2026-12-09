# T01-006 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書：実行時 tasks/instructions/T01/T01-006.md、現在 tasks/finish/T01-006.md、版0.1、SHA-256 661e4ef4aecd819eaf2b7ce2d07a87ff177cc1846b40646255512c81951f2537（移動で不変）
- 開始：2026-12-07T22:29:37.702Z／終了：2026-12-08T02:09:04.848Z（表示日2026-12-08、Asia/Tokyo）
- 作業者：Codex／通常操作確認者：利用者
- 入力版/hash・Git HEAD/既存変更：[input-snapshot.json](input-snapshot.json)
- 前提：T01-005 attempt-002とPoC10のID未達・曖昧停止を引継いだ探索評価。必要決定なし。候補技術の試用と正式採用は別。
- 保存：合成データのみ、PPTX/PNG/生証跡はローカル・Git除外。外部保存/送信・依存導入・ExecutionPolicy変更・commit/pushなし。

## 完了条件ごとの確認

| AC | 条件 | 実施検証・実測 | 結果・証跡 | 未確認 |
|---|---|---|---|---|
| AC01 | FX05 B/P/Dと独立正解の固定 | FX04原本とB hash一致、独立UUID80/80一致。操作v0.2/競合v0.1と三者セットhashを固定 | 充足。FX05/three-way/manifest.json、expected/FX05/diff | 任意資料の対応正解は対象外 |
| AC02 | 30変更/無変更10と競合を属性評価 | 31属性TP31/FP0/FN0、重大10/10、無変更10例で0、競合3/3、境界8/8、曖昧停止2、実手動入力補助9/9の対象属性を検出 | 充足、PLAN未承認基準案に対する暫定評価。final-004/metrics.json | 本番性能・任意属性の受入ではない |
| AC03 | ノイズ・未対応/曖昧を明示 | ZIP/保存/再開封ノイズ、正規化版と未対応を列挙。UUID矛盾/重複/欠落で停止。前後値・ID・取得元31/31、変更後値40/40を確認 | 充足。PoC11報告、normalization-rules.json、conflicts.json、ISSUE-T01-006-01 | 埋込Excel等の未対応を成功に数えない |

## 観測事実

[PoC11報告](../../../poc/reports/PoC11.md)に母数・値・限界・履歴を記録。30変更は独立入力30、属性31（順序入替2要素）。無変更10、境界8、既存通常編集9は別母集団。30すべてを人手作成したとせず、制御OOXML変更28＋COMノート2と明示した。従来の通常編集正解を再利用した三者Pを含む。利用者は今回の3確認コピーの表示・通常編集/別名保存/再開封に問題なしと回答。

PowerPointネイティブ確認は初回41件（B＋40入力）、修正版/境界4件を実施。既存プロセスがあった別試行は接続せず停止し、後で再開した。所有アプリのみQuitし、利用者資料を一括終了していない。修正前の段落注入不成立と、文字色の追加値検査器の不具合は結果を保全して再評価した。採用結果はfinal-004。

## 変更ファイル

- poc/fixtures/FX05/base/・three-way/・review/、poc/expected/FX05/diff/：固定入力/独立正解/人手確認/正規化規則。PPTXはGit除外。
- poc/src/core/snapshots/、poc/src/core/diff/、poc/tests/diff/：PoC限定の抽出・正規化・差分・三者分類・検証。
- poc/reports/PoC11.md、poc/runs/RUN-PoC11-20261208/PoC11/：報告と前後構造/画像/ログ/入力・コードhash/metrics。
- poc/cases/manifest.yamlのPoC11、poc/fixtures/manifest.jsonのFX05、poc/config/execution.yamlのPoC11試用記録、.gitignoreのFX05除外：当該範囲のみ追記。
- issues/ISSUE-T01-006-01.md：未対応属性/安全同期への制約。
- 当該指示書のfinish移動、台帳行/進捗、README、生成一覧3件、当該attempt・検証記録。

## 実施検証

- 差分ユニット＋既存ID回帰テスト：[poc-tests.txt](poc-tests.txt)。
- 管理ツール既存テスト：[management-tests.txt](management-tests.txt)。
- 原本/前提保全・移動hash・入力固定・管理検査：final-validation.json（終了時採取）。
- 正規化・比較は共通JS、ZIP操作/COMはWindows依存。macOS実機は未検証。Node v24.22.1、PowerPoint 16.0.20625.20174。

## 推測・提案・未対応

[ISSUE-T01-006-01](../../../issues/ISSUE-T01-006-01.md)をOPENで引き継ぐ。埋込Excelとチャートキャッシュ整合、テーマ/マスタ継承、アニメーション等、未保存メモリ状態、実保護パッチは未実証。固定集合での100%を任意資料の保証へ一般化しない。未知要素へのスライド単位検知＋人手照合は未実装の代替案である。PoC10の複製親/衝突制約を解消した扱いにしない。

## 台帳更新と終了

T01-006だけDONE/latest_resultを更新。指示書は既存衝突なしでfinishへhash不変移動。タスク完了、PoC暫定機能評価、正式技術採用の承認は別。次候補はT01-007（手動編集保護・障害復旧）。固定B/P/D・未対応/曖昧停止・最新結果を確認してから開始すること。後続は未実行。
