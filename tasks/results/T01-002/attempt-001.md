# T01-002 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書：実行時 tasks/instructions/T01/T01-002.md → 現在 tasks/finish/T01-002.md（本文・契約不変）
- 指示書版：0.1。開始時版/hash・入力hash・台帳全件・Git状態は[input-snapshot.json](input-snapshot.json)。開始HEAD 8736c8346fd4ae3b0121b5b4a25e1ee028e341e3、開始時変更なし。
- 開始：2026-12-07T16:00:41+09:00／完了：2026-12-07（JST、詳細時刻は各ローカル証跡）
- 作業者：Codex／通常PowerPoint確認者：利用者
- 前提：T01-001 DONE。保存条件・認証済み通常利用を利用者回答で確認。技術正式採用・判定基準は未承認。
- 変更：poc/src/runner・core・adapters、schemas、tests/runner、FX01/expected、README/PoC01報告、PoC01に限定したconfig/cases/fixtures/environment更新、ルート.gitignore/README、当該台帳・生成一覧。本番コード・原資料・他PoCは変更なし。
- 証跡：[PoC01報告](../../../poc/reports/PoC01.md)、[実行方法](../../../poc/README.md)、[suite](../../../poc/runs/RUN-PoC01-final-20261207/driver/suite.json)、[手動確認](../../../poc/runs/RUN-PoC01-final-20261207/manual-review/confirmation.json)。生証跡はすべてGit除外のpoc/runs。

## 完了条件ごとの確認

| AC | 実施した検証 | 結果・母数 | 証跡・制約 |
|---|---|---|---|
| AC01 | Codex実起動、3枚生成/保存/閉じる/再開封/抽出、異常5、中断再開、通常操作 | 正常3/3、異常期待拒否5/5、再開成功・重複0 | suite、各result、手動確認。提案基準への暫定合格 |
| AC02 | 終了0/2/3/4/5/6とケース期待判定の分離、失敗・未対応の構造化記録 | core試験27/27、実suite全期待終了一致 | 異常を正常成功に算入せず。未対応は3 |
| AC03 | 原本/承認/旧checkpoint hash、同一要求再送・異なる要求衝突、通常PowerPoint操作後の抽出 | 原本変更0・承認維持・重複0。修復警告なし、文字/表編集保存を利用者確認し再開封で検証 | 通常操作は自動COM編集と区別。生成原本を保持しコピーだけ編集 |
| AC04 | 実引数・環境版・依存固定・5回性能・制約/失敗分析/代替要否 | 予熱1除外、中央値5954.335 ms、最大6153.6296 ms。5回の生値・メモリは報告参照 | ローカル3枚限定。正式採用・他方式・別環境へ一般化しない |

## 観測事実

最小CLIからPowerShell/COMを通じた縦経路が成立。日本語/空白パスを実使用。表/文字/図形はネイティブで、利用者の保存コピーをinspectして「現状（手動確認）」と「501万円」を確認した。元の500万円の生成物hashは不変。数値変更の自動再計算は対象外。

初期のスクリプト権限停止は環境許可後に解消。表セルWordWrapのCOM例外と未保存資料の終了処理を修正し、同ケースと全suiteを再実施。最初の保存ダイアログは利用者が確認・終了。旧失敗証跡は保持し、成功試験で置換していない。

## 推測・提案

固定Node CLI＋Windows PowerShell COMはこのFX01の候補として成立。初期失敗は局所実装・実行権限で解消したため、別言語COM/Open XML併用が必要との結論は出さない。代替方式は未検証。技術選定・共通契約・正式基準は後続の判断対象。

## 未完了・課題・制約

このタスクの必須未完了なし。画面自動操作ヘルパーは起動不可のため、通常操作は利用者回答と保存後抽出で確認。ホスト製品表示版・UI倍率/DPIは未採取。画像では比較図見出しが2行に折り返す。汎用文字切れ/画像差評価は未実施。Pythonのhead_checkは未実施。別Office・ChatGPT対象アプリ・macOS・実COMハングの強制回復は未検証。

JSON検証/比較のOS非依存コードは再利用候補、PowerShell/COMはWindows依存で置換が必要。正式なmacOS可搬性検証は未実施。原PLAN・他21対象・他13FXと前提タスクの固定結果は保全した。準備用ビルダーの未作成前提は今回の回帰基準にはしない。

## PoCの場合

- PoC01／RUN-PoC01-final-20261207。初期失敗はRUN-T01-002-20261207に保持。
- 規定実験・必要な確認：完了／機能判定：暫定合格／基準承認：未承認提案。
- 正常3回、異常5条件、再開1件、性能5回＋予熱1。必須人手未確認なし。
- 証跡は外部保存なし、Git除外。利用者が保管・削除判断し採用判断完了まで保存、削除は別途確認、バックアップ未確認。

## 台帳更新と終了

T01-002をDONE、latest_resultを本記録へ更新。指示書を本文hash不変でfinishへ移動しinstruction_path/contract_refと閲覧リンクを更新。タスク一覧・依存関係・対応表を再生成済み。次候補T01-003は案内のみで未実行。必要なChatGPT対象アプリ能力・接続環境は別確認。

最終検査：core試験27/27、タスクcheck（102件、DONE7/TODO95、警告0）、generate --check、要件build-requirements --check、git diff --checkがすべて成功。開始snapshotとの比較で原資料ディレクトリ10ファイル、他101タスク行、移動指示書本文hashを保全。PoC01以外の21ケース・FX01以外の13fixtureは旧版とのdeep比較で一致。git ls-files poc/runsは空、git check-ignoreで証跡の除外を確認。最終PowerPoint残存プロセスなし。commit・pushなし。
