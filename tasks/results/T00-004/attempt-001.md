# T00-004 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書版：0.1／SHA-256：707aad28fafabe0d19f1477f7927e47d483e17ddb07bbfe1a871a3f9729ec0a3
- 指示書の実行時パス：tasks/instructions/T00/T00-004.md。完了後：[tasks/finish/T00-004.md](../../finish/T00-004.md)。本文は変更せず移動。
- 入力版・hash・開始日時・コード版：[input-snapshot.json](input-snapshot.json)に開始時台帳、入力を含む既存ファイルhash、Git HEADと変更状態を保存。
- 終了日時：最終検査のverification.jsonにAsia/Tokyoで記録。
- 作業者／確認者：Codex／Codexセルフレビュー
- 前提：[T00-002結果](../T00-002/attempt-001.md)・[T00-003結果](../T00-003/attempt-001.md)のDONE、入力実在と利用可能範囲を確認。必要決定なし。
- ランタイム：導入済みNode.js v24.22.1。追加依存・環境インストールなし。製品の技術選定とは区別。
- 検証証跡：[verification.json](verification.json)、[テストログ](tests.tap)、[構造検査ログ](check.json)、[生成・比較ログ](generation.txt)。

## 変更ファイル・出力

- tools/task-management/model.mjs：台帳・詳細/概要の投影、入力分類、依存/決定/承認/状態/契約/参照/割当/出力競合、READY確認待ちの計算。
- tools/task-management/render.mjs：同じ投影から3派生物を決定的生成。
- tools/task-management/cli.mjs：check・generate・generate --check、JSON診断、確認記録と別ルート指定、終了コード0/1/2。
- [tools/task-management/README.md](../../../tools/task-management/README.md)：実行方法・検査対象・承認/環境確認記録・限界。
- tools/task-management/tests/task-management.test.mjs：合成台帳・隔離環境CLIと実台帳の43テスト。実台帳を異常試験用に書き換えない。
- [task-index.md](../../task-index.md)、[dependencies.md](../../dependencies.md)、[docs/traceability.md](../../../docs/traceability.md)：正本から生成。独立手編集を終了。
- [task-index.yaml](../../task-index.yaml)：当該行のTODO→IN_PROGRESS→DONE、latest_result、instruction_path・contract_ref、進捗要約だけ更新。
- tasks/instructions/T00/T00-004.md → tasks/finish/T00-004.md：作業ルート内・保存先衝突なしを確認して移動。内容hash不変。
- [tasks/README.md](../../README.md)、[AGENTS.md](../../../AGENTS.md)：T00-004導入後の実在する検査・生成手順への参照を整備。前提成果物への追加は、手作業運用を終了し今回のツールへ接続するために限定。
- [ルートREADME](../../../README.md)：現在の状態・生成手順・次候補を同期。
- 当該attemptと証跡を新規保存。原資料・要件本文・過去結果・他タスクの契約/依存は保全。

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 台帳と詳細/概要を同じ正本から生成 | 実台帳検査→3ファイル生成→再生成hash比較→generate --check、詳細契約とoutlineの合成試験 | 102件＝detailed13・outline89。3生成物が再生成一致。finish配置の契約を解決。outlineの未存在指示書にリンクしない | generation.txt、verification.json、43テスト | 一般YAML記法は対象外。現在のJSON記法YAMLを読む |
| AC02 | 依存・決定・状態・正本不整合と正常予定を検査 | 重複、作業/決定循環、不存在依存/observes、契約ID/版/AC、二重契約、DONE結果/移動欠落、未承認/記録不一致、予定/集合/任意/outline/競合、READY未知の合成ケースとCLI終了コード試験 | 43/43 PASS。実台帳は構造エラー0・警告0。正常な予定入力をエラーにしない。環境等の確認記録なしではREADYを出さない | tests.tap、check.json | 意味的な承認・実機・入力内容は人の確認が必要 |
| AC03 | 要件とPoC22対象への対応・未解決 | 要件正本226 IDと38大分類、PLANのPoC18＋横断4を読んで参照を照合。既存成果物候補63件の担当も照合 | 大分類38の参照とPoC/X22の双方向割当が成立。F下位129件は直接割当なしと明示し親経由を区別。図解37・設定3・未解決9件・成果物候補63件を表示 | docs/traceability.md、check.json、verification.json | BR全原文・E詳細等の未収録は残る。下位要件の受入網羅や実験合格ではない |
| AC04 | コマンド・限界・ログ・終了コードを記録 | READMEの実コマンドを実行し、隔離CLIで正常0・構造/差異1・引数/読込2を検証 | check/generate/generate --checkとnode --testが動作。状態更新・後続実行なし。決定的再生成と差異検出が成立 | ツールREADME、tests.tap、generation.txt、verification.json | 製品/PoCエンジンの実行コマンドは未実装・対象外 |

## 観測事実

- 開始時はDONE3・TODO99。前回までの未コミット変更があり、今回のスナップショットを基準に差分を照合した。Gitのリセット・ステージ・commit・pushを行っていない。
- 初期13契約のうち完了済みはfinish内。台帳の現在パスとcontract_refで解決する。旧指示書自己参照や導入時manifestは書き換えず、指示書参照に限って現在パスへ解決した。
- 構造エラーがある場合は生成せず終了コード1。一般的なJSON構文・ファイル読込・引数の失敗は2。テストでコード0/1/2と不正データ時の既存生成物非上書きを確認した。
- 検査のPASSは管理構造の成立。TODOの重要承認待ち・入力/環境確認待ちは正常に表示する。台帳を自動でREADYやDONEへ更新しない。
- 要件の下位129行は取得済みだが、タスク側は現在親分類を参照している。下位の直接割当・親/関連経由・未割当を区別し、正式受入網羅と誤表示しない。
- 予定出力・集合・任意観測入力・outlineの未作成指示書を、無条件の欠落として扱わない。生産元の予定と実在を分けて追跡する。
- 旧管理方針の完了時元パス維持より、利用者指定のfinish移動を優先。DONEの移動忘れも検査対象とした。

## 実行コマンド・検証

```text
node --test tools/task-management/tests/task-management.test.mjs
node tools/task-management/cli.mjs check --json
node tools/task-management/cli.mjs generate
node tools/task-management/cli.mjs generate --check
node docs/requirements/build-requirements.mjs --check
```

43/43テストがPASS。既存の要件文書検査もPASSで、正本・閲覧文書・抽出範囲・原資料hashに回帰なし。生成3ファイルは同じ正本・contextなしで2回生成し、hash一致とgenerate --check成功を確認した。ローカルMarkdownのファイルリンク1642件は欠落0、git diff --checkもPASS。開始時との比較で他101タスク行・決定情報・原資料8件を保全し、許可変更・移動以外の既存43ファイルのhash一致を確認。実測はverification.jsonに記録した。

## 推測・提案

重要な製品仕様や技術の採用提案なし。管理補助の局所設計として承認JSON照合と人によるREADY確認記録を用意した。記録の真偽・承認権限・入力内容の良否を自動判断しない。次候補はT00-005であり、指定時にその開始条件を確認する。

## 未完了・課題・制約

- T00-004内の未完了・阻害なし。要件の未収録/承認不明9件は既存open-itemsを維持。
- 全F下位の直接タスク割当・ケース/成果物/受入証跡は、後続の詳細化と結果で追加する。F16末尾やBR/Eの不足を復元していない。
- 入力分類は注記・パステンプレート・ディレクトリ対応の簡易推定。集合の完備性や複数更新者の責任範囲は人が確認する。
- 環境・人手・入力内容・機能合格・承認発言の意味は未自動検証。実験未実施を機能合格にする機能はない。
- PowerPoint操作・本番エンジン・一般YAMLパーサ・outline全件生成・後続タスク実行は対象外。

## PoCの場合

該当なし。PoC実験は未実施であり、22対象への割当確認を実験成功とは扱わない。

## 台帳更新と終了

T00-004 DONE、latest_resultは本attempt、指示書はfinishへ移動。全体102件、DONE4・TODO98。新しい生成コマンドで3派生物を再生成・検査する。次候補T00-005は案内のみで、後続は実行せず終了する。
