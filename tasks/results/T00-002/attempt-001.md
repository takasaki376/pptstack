# T00-002 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書版：0.1。指示書は[finish/T00-002.md](../../finish/T00-002.md)へ本文を変更せず移動。
- 指示書SHA-256：496aae7b0eb0298b8e6d8cdcdddc5c55e4dcf8d54e3f4f935cdf382f9b1aa193
- 入力版・hash：[要件正本のsource_files](../../../docs/requirements/requirements.yaml)に8入力のSHA-256・サイズを保存。PLAN 0.1、取得済み会話は先頭20,000文字、提供原文は同梱全文。
- 開始・終了日時：2026-12-07T11:33:55+09:00〜2026-12-07T11:42:51+09:00（Asia/Tokyo）。開始調査はこれより前。
- 作業者／確認者：Codex／Codexセルフレビュー
- 作業開始時のコード版：0abf26018f44a4938c04d5bb30ed2706faa075a5。Git変更なしを確認。今回commit・pushは実施していない。
- 前提：[T00-001 attempt-001](../T00-001/attempt-001.md)がDONE、出力・入力実在、同梱8原資料のhash一致。必要決定なし。
- 追加の利用者指示：この会話の「対応完了したタスクのファイルは、tasks/finishフォルダへ移動」。完了指示書2件を移動し、結果記録は元のtasks/results/に保持。

## 変更ファイル・出力

新規：

- [requirements.yaml](../../../docs/requirements/requirements.yaml)：JSON記法のYAML 1.2正本。ID・内容・状態・出所のファイル/節/行・取得範囲・関連ID、文脈、合意、未確定事項、既存102タスクの要件参照を格納。
- [requirements.md](../../../docs/requirements/requirements.md)：正本から生成した閲覧文書。
- [open-items.md](../../../docs/requirements/open-items.md)：不足・影響タスク・必要入力・解決時点の9件を正本から生成。
- [build-requirements.mjs](../../../docs/requirements/build-requirements.mjs)：依存追加なしのローカル文書抽出・生成・照合補助。製品の言語選定、T00-004の台帳管理基盤の実装ではない。
- 本結果：tasks/results/T00-002/attempt-001.md。

移動（内容不変）：

- tasks/instructions/T00/T00-001.md → [tasks/finish/T00-001.md](../../finish/T00-001.md)
- tasks/instructions/T00/T00-002.md → [tasks/finish/T00-002.md](../../finish/T00-002.md)

付随更新：

- [task-index.yaml](../../task-index.yaml)：T00-002のTODO→IN_PROGRESS→DONE、latest_result、進捗要約。完了2件のinstruction_path・contract_refを移動先へ更新。他100件の状態・既存依存・必要決定は変更なし。
- [task-index.md](../../task-index.md)、[dependencies.md](../../dependencies.md)：導入前ルールに従って状態・結果・指示書リンクを手作業で同期。
- [README](../../../README.md)：要件成果物・現在進捗・次の依頼例・文書生成方法・完了指示書の所在を更新。
- [AGENTS](../../../AGENTS.md)、[tasks/README](../../README.md)：利用者指定の完了指示書移動と台帳による現在パス解決を追記。タスク内部を実施した範囲での運用反映でありT00-003は未実行。

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | F/NF・主要集合を取得範囲・出所・状態付きで整理 | 原資料行の抽出、独立した件数期待値、全ID行と37図解名の出所行照合、台帳とPLAN分類の突合 | F16＋NF22＝38大分類。F下位129行（完結128、F16-09切断1）。P7/R8/Q14/M10/SK13/D7。図解6分類37種＝6+6+6+6+7+6。既存102タスク＝詳細13＋概要89、T00〜T14の15分類 | 要件正本counts/extraction_scope/requirements/diagrams/task_reconciliation、生成補助の検査 | 原会話の全BR・E詳細・NF元詳細は未収録。件数一致を全文網羅としない |
| AC02 | 不完全原文・未収録・承認不明を明示 | source-notesとpreview末尾、PLAN1.1/15、提供原文4.12/4.13をレビューし、各不足に影響タスク・解除入力・解決時点を設定 | 9件すべてに後続への影響・必要入力・解決時点。影響タスクIDは102件台帳の実在IDと照合 | open-items.md、requirements.yamlのopen_items | 元会話の追加取得・利用者による重要仕様承認は今回実施していない |
| AC03 | 閲覧文書と正本一致、正式仕様・技術を創作しない | 再抽出と正本の深い比較、正本からのMarkdown再生成結果比較、全抽出ID/名称/内容と原文行比較、8原資料hash検査、本文レビュー | 正本・閲覧文書・不足一覧一致。原資料8件hash維持。3設定を分離。M/SK・9レイアウト・68ピクト候補・閾値・既定値等を未承認から昇格していない | node docs/requirements/build-requirements.mjs --check：PASS | 技術採用・機能受入・PoC成功は判定対象外 |

## 観測事実

- F01〜F12、F14〜F16にはF下位ID行がある。F13はR01〜R08で記述され、取得範囲にF13-xx行がない。F13の下位IDを新規付番していない。
- F16-09は「修正時の変更内容」で切断。取得文字列をそのまま保持し、関連する既知の報告要件は提供原文の出所付き補足で扱った。未知の末尾・追加行を復元していない。
- NF01〜22はPLAN14.2の要約を収録。原資料記載の「確定」「設計案」「設計方針」等を保持し、当該整理を新規明示承認とみなしていない。
- 承認範囲A/B/C、品質A/B/C、ノートB/C/Dを別設定にした。承認範囲は提供原文でB標準、品質Bは名称が標準だが既定値の合意は不明、ノートは初回に利用者指定。未記載の既定値を補っていない。
- M10分類とSK13分類は案。37図解は明示MVP範囲。レイアウト9種・ピクトグラム68種は初期候補。物理モジュール数へ固定していない。
- 非IDの表・説明・例外もcontext_sectionsとsupplementsに出所付きで保持。SVG例は原資料参照とし、図解の描画実装は行っていない。
- 台帳102件の既存要件参照を突合したが、F下位の正式な受入対応表・全BR対応表は作成していない。T00-004と後続で具体化する範囲を明記。
- 原資料8件、導入時manifest、過去結果、未完了指示書は保全。完了2件の指示書は移動後もhandoff-manifest記載のSHA-256と一致。

## 実施検証・生成方法

実在するコマンド：

```text
node docs/requirements/build-requirements.mjs
node docs/requirements/build-requirements.mjs --check
```

前者は同梱原資料から正本と閲覧文書・不足一覧を生成、後者は原文再抽出・正本比較・閲覧文書比較・原資料hash・件数・台帳を検査する。手編集で正本を更新する段階へ移行する場合、この補助の抽出定義も合わせて見直す。

追加検査：

- detailed13件のinstruction_path実在・task-contract ID/版・contract_ref一致：13件成立。
- 全ローカルMarkdownファイルリンク：最終結果保存後519件、欠落0。
- git diff --check：空白エラーなし。GitのLF→CRLF予告は表示されるが、原資料や移動指示書の実バイト列は検査済み。
- DONE2・TODO100、合計102を照合。
- Pythonエイリアスは起動不可。uv python find --offlineで既存Pythonを探したが実体なし。最初のuv探索はキャッシュ権限で失敗し、権限指定の再実行でも既存Pythonなしを確認した。依存・ランタイムの新規導入はしていない。既存Node.jsで文書処理を実施。

## 推測・提案

未取得原文の意味・ID対応・承認を推測して補完していない。次候補はT00-003。個別の不足はopen-itemsの指定時点で追加原文・承認が必要となるが、取得済み範囲の整理としてT00-002は完了可能。

## 未完了・課題・制約

- T00-002内の未完了・阻害なし。後続が参照すべき未解決9件はopen-itemsに保存。
- 原会話全文の直接再取得、BR183件対応、E01〜26詳細、NF元詳細・直接承認は未確認。実現性・性能・PowerPoint操作・人手編集性は未検証。
- 指示書本文や導入時manifest内の旧パスは履歴として保全。現在の指示書は台帳から解決する。後続の管理ツールでも完了指示書のtasks/finishへの移動を扱う必要がある。
- PoC・正式設計・本番実装・環境構築・後続タスクを実行していない。

## PoCの場合

該当なし。実験・機能判定・閾値承認・macOS実機確認は未実施。

## 台帳更新と終了

T00-002 DONE、latest_resultは本結果。完了指示書T00-001/T00-002をtasks/finishへ移動し、台帳と閲覧一覧を同期。T00-004未導入なので管理一覧は許可された手作業で更新し、存在しない管理コマンドの実行を主張していない。次候補T00-003は案内のみとし、実行せず終了する。
