# PoC01 最小ハーネス

T01-002のFX01専用検証。Node.js標準ライブラリとWindows PowerShell 5.1から、インストール済みPowerPointのCOMを呼ぶ。候補の局所試用であり、言語・COM・共通APIの正式採用ではない。PoC02以降、本番機能、一般的なPPTX編集には未対応。

## 実行条件

リポジトリルートで実行する。実測環境はNode v24.22.1、Windows PowerShell 5.1.26100.9818、PowerPoint 16.0.20625.20174 x64、Windows 11。外部パッケージなし。PowerShell実体は `C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe`、COMは `PowerPoint.Application`。インストールも実行ポリシー変更も行わない。ランタイム更新後は再検証が必要。

利用者のPowerPointが開いている場合は生成・inspectを停止する。編集中資料は利用者自身で保存・終了する。試験は自分が起動したインスタンスと合成資料だけを扱う。Codex環境ではCOM/PowerShell実行に環境側の許可が必要だった。

## 再現コマンド

```powershell
node --test poc/tests/runner/core.test.mjs
node poc/src/runner/cli.mjs validate --input poc/fixtures/FX01/design.json --dry-run
node poc/src/runner/cli.mjs capabilities --run-id RUN-example --case-id capability
node poc/src/runner/cli.mjs prepare --run-id RUN-example --case-id checkpoint
node poc/src/runner/cli.mjs run --input poc/fixtures/FX01/design.json --run-id RUN-example --case-id normal --request-id normal-1
node poc/src/runner/cli.mjs run --run-id RUN-example --case-id interrupted --fault interrupt
node poc/src/runner/cli.mjs resume --from poc/runs/RUN-example/PoC01/interrupted --run-id RUN-example --case-id resumed
node poc/src/runner/cli.mjs report --from poc/runs/RUN-example
node poc/src/runner/cli.mjs suite --run-id RUN-new-unique-id
```

suiteは実PowerPointを直列起動する。正常3回、異常5条件、途中中断・別ケース再開、同一要求再送・衝突、未対応方式、予熱1回＋性能5回を実施する。既存suiteの上書きを拒否するため、新しいrun-idを使う。実施済みは `RUN-PoC01-final-20261207`。[結果](reports/PoC01.md)を参照。

追加引数は `--expected <repo内JSON>`、`--adapter com-powershell`、`--timeout-ms 50..900000`。異常注入は `--fault write-denied|timeout|interrupt`。実行引数は各ケースのrequest.jsonとadapter-command.json、suiteのdriverログに記録する。日本語・空白パスは配列引数で渡す。

## 判定と保存

終了コードは0=処理完了、2=入力不正、3=未対応、4=保全停止/要求衝突、5=実行失敗、6=監視時間超過。異常ケースの期待拒否はsuite側で判定し、終了コード0と機能合格を同一視しない。通常操作確認は自動判定と別に報告する。

FX01の入力と独立期待値を検証してから処理する。JSON SchemaはPoC用の範囲説明であり、実行時はcoreのFX01専用検証器を使う。任意のJSON Schema全仕様への適合は保証しない。未対応機能の成功stubはない。

原本hash・承認hash、コピー、完了設計stateを保存し、保存前に原本を再確認する。ステージング生成→再開封・抽出比較→作成専用確定により既存完成物の置換を拒否する。同一case/request/内容は前回結果を返し、異なる要求は別衝突記録で停止する。再開は以前の部分PPTXへ追記せず、完了設計から別ケースに3枚生成する。

出力は `poc/runs/<run-id>/PoC01/<case-id>/` に限定し、パス逸脱と既存祖先のjunction/symlink逸脱を拒否する。ログ、PPTX、PNG、抽出・差分・metrics・manifestはすべて `/poc/runs/` 配下でGit除外。外部保存・共有なし。利用者を保管・削除判断責任者とし、採用判断完了まで保存、削除は別途確認、バックアップは未確認。ソース・合成入力・期待値・要約文書はGit管理対象。

ハング注入はCOM起動前の子PowerShell待機に限定し、その子だけを終了する。実COMが応答しなくなった場合の強制回復や全条件の障害復旧は未実証。JSON検証・比較は移植可能な候補だが、COMアダプターはWindows固有。macOS・ChatGPT連携・他言語COM・Open XML方式は未検証。

T01-001の準備スナップショットは未実行時点の記録として保持する。旧準備生成器の「FX未作成・srcなし」検査は本実装後の回帰基準に使わず、今回のcore試験・実行suite・タスク/要件検査で検証する。

## 過去PoCを含む一時ファイルの整理（2026-12-24）

利用者の指示により、`poc`全体とリポジトリ内の参照を確認し、現在の処理から呼ばれていない試作・一回限りの補助ファイル76件をGit除外済みの `tmp/poc-workfiles/` へ移動した。

| 移動したもの | 件数 |
|---|---:|
| PoC05の `poc/tests/cross-template/_*.mjs` 試作版（正式なevaluate/finalize/verify-editsは維持） | 56 |
| 適用済みソース修正3件と、画像/画面の一時調査5件 | 8 |
| PoC08/13の作業用スクリプト・調査出力・Devin会話出力 | 12 |

現在の所在は、旧相対パスの前へ `tmp/poc-workfiles/` を付けて解決する。例えば `poc/tests/cross-template/_vz3.mjs` は `tmp/poc-workfiles/poc/tests/cross-template/_vz3.mjs`。移動対応表と全SHA256は `tmp/poc-workfiles-move-001.json`、全体の分類・参照調査は `tmp/poc-cleanup-audit-001.json` にローカル保存している。

過去のコード索引・snapshot内のパス/hashは実行当時の履歴として保持した。移動した一時ファイルを過去索引から確認する場合は、上記対応表で現在パスへ読み替え、同じhashで確認する。移動したスクリプトは内容を変更せず保全しており、再利用する場合は元の実行場所・相対import/参照先を確認する。

`runs`の成功/失敗を含む証跡、原本・利用者編集物、独立期待値、正式報告、設定/schema/環境記録、再利用コード/テストは維持した。`work`全体は一括移動していない。特に `poc/tests/slide-images/_work/negatives-results.json` は現行評価器・過去レビューの読取先なので保持している。移動だけを理由にPoC合否・タスク状態・旧hashを書き換えない。
