# T00-005 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書版：0.1／SHA-256：7cc6bfb85fd553a038e825ce52a726968673140f6a9ac06dc67f7574984d75e6
- 指示書の実行時パス：tasks/instructions/T00/T00-005.md。現在パス：[tasks/finish/T00-005.md](../../finish/T00-005.md)。本文不変で移動。
- 入力版・hash／コード版／開始時刻：[input-snapshot.json](input-snapshot.json)へ開始時台帳・既存ファイルhash・Git HEAD/変更状態を保存。コード版はHEAD＋既存未コミット変更として区別。
- 終了日時（Asia/Tokyo）：最終検査時刻をverification.jsonに記録。
- 作業者／確認者：Codex／Codexセルフレビュー
- 前提：[T00-003 attempt-001](../T00-003/attempt-001.md) DONE、必要決定なし。入力実在、PLANと既存合意の取得範囲・確定状態を確認。
- 実調査：[environment-observations.json](environment-observations.json)。管理検査と保全照合：[verification.json](verification.json)、[check.json](check.json)、[generation.txt](generation.txt)。

## 変更ファイル・出力

- [docs/development/environment-and-git.md](../../../docs/development/environment-and-git.md)：確認した環境/Gitと未確認環境の区別、ツリー/ブランチ保全、commit未実施の既定、依存固定、秘密・除外・改行/hash、ENV-01〜07の未決定と後続条件。
- [docs/development/evidence-policy.md](../../../docs/development/evidence-policy.md)：PLANの保存構成、原本/入力/コードの固定、manifestと大容量実体の保管、AI提供/外部送信の別許可、偽指示・秘密、STORE-01〜05の未決定と解除条件。
- [tasks/task-index.yaml](../../task-index.yaml)：当該行のTODO→IN_PROGRESS→DONE、latest_result、移動後instruction_path/contract_ref、全体進捗要約のみ更新。
- [task-index.md](../../task-index.md)、[dependencies.md](../../dependencies.md)、[docs/traceability.md](../../../docs/traceability.md)：導入済み管理ツールで再生成。独立手編集なし。
- [ルートREADME](../../../README.md)：新文書・実行結果・現在状態・次候補を同期。
- tasks/instructions/T00/T00-005.md → tasks/finish/T00-005.md：両方が作業ルート内、保存先衝突なしを確認して移動。内容hash不変。
- 当該attempt、input-snapshot.json、environment-observations.json、検証証跡を新規作成。原資料、要件本文、過去結果、既存管理コードは変更しない。

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 環境/Git/依存・未決定を明示し未承認操作なし | OS/シェル/Node/Gitの版、HEAD/ブランチ/remote名/core.autocrlf、コマンド所在、依存定義名探索、PowerPoint App Pathsと実行ファイル実在を読取確認し文書と照合 | Windowsの報告値10.0.26300/X64、PowerShell7.6.10、Node24.22.1、Git2.52.0、master、origin、autocrlf true。PowerPoint登録とファイル存在のみ確認。環境導入・アプリ起動・Git書込操作なし | environment-observations.json、環境/Git文書、開始/終了の保全比較 | Officeライセンス/製品版/bit数/通常起動/COM、C1/C2能力は未確認。候補ランタイムの稼働は所在確認から推測しない |
| AC02 | 証跡・原本・情報許可を後続が参照可能 | PLAN§3.1/3.2/6.1/6.2、旧新パス対応と本文を横断レビュー。run/case構成、hash、再実行・大容量保存、人手確認・N/A、許可境界を確認 | poc/runsの標準配置、元コピーと作業コピー分離、hash/版/保管先manifest、Git除外≠削除、合成開始と送信既定禁止、別許可、命令混入モック、認証情報除外を記述 | 証跡保存規約、環境/Git文書、PLAN§3/6 | 実験・実資料・外部送信・保存サービスの導入は未実施 |
| AC03 | commit担当/保存条件等が後続開始と対応 | 未決定欄ENV-01〜07・STORE-01〜05と影響タスク/解決時点/必要入力/進行可能範囲をレビュー | commit担当未定はcommit/pushを止めるが文書/ローカル準備は可能。保管条件は各実験前、実資料のAI/保管許可は取込前、外部宛先別許可は送信前に確認。担当・期限・採用技術を架空値で埋めない | 2文書の未決定表、当該結果の制約 | 実際の担当/保存期限/実資料許可は未決定。今回の文書整備として完了し、依存する後続まで成立済みにしない |

## 観測事実

- 作業ルート内での文書・管理生成物の書込みができる。これを管理者権限、Office自動操作、対話デスクトップ・外部接続の可否の証明としていない。
- 既存remote名はorigin、ブランチmaster、開始時HEADは0abf26018f44a4938c04d5bb30ed2706faa075a5。既存未コミット変更がある。remoteの追加/変更・接続・URL/認証情報の取得・commit・pushは行っていない。
- PowerPointはHKLM App Pathsの2登録と同一実行ファイルの実在を読取確認しただけ。Office16というパスから版・製品年・bit数・ライセンスを推定せず、本格起動・PoCを行っていない。
- Node/Gitは実行版を確認。Python等は所在確認だけで、未検出コマンドもPATH上の未検出とした。候補ランタイム・依存の導入/更新なし。
- .gitignoreはルートにない。今回の出力範囲は文書2件なので新設せず、実データ/依存/大容量証跡を作る指定タスク内で具体的な追跡/除外と保存条件を確認する規約にした。秘密の探索・取得はしていない。
- PLANの保存期間/担当の実施前記入を維持し、合成データの準備・実験・実資料取込・送信・期限到来を分けた。実値が未確定でもT00-005は不足と解除条件付きで完了可能。
- 文書の規約以外に実資料・証跡ツリー・バックアップ・削除処理・権限/保護設定を作成または変更していない。利用者の既存変更をリセット・上書き・stageしていない。

## 実施検証・未検証

```text
node tools/task-management/cli.mjs check --json
node tools/task-management/cli.mjs generate
node tools/task-management/cli.mjs generate --check
node docs/requirements/build-requirements.mjs --check
```

状態・結果・移動先を更新した後、管理検査はエラー0・警告0。生成3ファイルは2回生成したSHA-256が一致し、generate --checkも成功。要件の既存検査とgit diff --checkはPASS、ローカルMarkdownファイルリンク1672件は欠落0。開始時との比較で他101タスク行・決定情報・原資料8件を保全し、許可変更/移動以外の既存56ファイルがhash一致。実測と最終時刻はverification.jsonに記録した。管理コードを変更していない文書整備のため、新しい単体テストは追加・実行していない。アプリ・PoC・実機テストは対象外で、文書の存在を環境成立と扱わない。

## 推測・提案

正式技術の選定提案なし。次候補はT01-001で、環境マトリクス・ケース分担・criteria・実行設定等を整備する際にENV/STOREの未決定を引き継ぐ。今回そのタスクや実験を開始していない。

## 未完了・課題・制約

- 当該タスクの文書整備に未完了・阻害なし。
- commit担当・共有方針・公開範囲、保存場所/期限/保管・削除担当、実資料AI提供・送信許可、Office/C1/C2の実能力、候補依存・本番採用・対応版は未確定/未確認。影響する操作の前に2文書の各欄を埋める。
- 実資料を未設定のまま使わず、保存条件と宛先別許可を別途記録する。現時点で利用者に仮の担当・期限・権利を割り当てていない。
- 既存要件の未収録・下位直接割当なし等の制約を維持。T00の準備完了はPoC成立・要件網羅・正式採用の承認とは別。

## PoCの場合

該当なし。PowerPoint実験・機能合否・閾値承認・macOS実機確認は未実施。

## 台帳更新と終了

T00-005 DONE、latest_resultは本attempt、指示書はfinishへ移動。全体102件、DONE5・TODO97。導入済み管理ツールで3派生物を生成・検査する。次候補T01-001は案内にとどめ、実行せず終了する。
