# T01-003 実行結果 attempt-002

- 実行状態：完了
- タスク状態：DONE
- 指示書：実行時 tasks/instructions/T01/T01-003.md → 現在 tasks/finish/T01-003.md、版0.1。本文・契約hash不変。
- 入力版・開始snapshot：[input-snapshot-002.json](input-snapshot-002.json)。attempt-001の実機待ちから、利用者のWork承認付き実行成功回答を受けて再開。
- 実行日：2026-12-07 JST／作業者：Codex／対象実機確認者：利用者
- 前提：T01-002 DONE、同一入力・独立期待値・エンジン4ファイルのhashを維持。外部保存なし・全生証跡poc/runs Git除外の条件を継承。
- 変更：初期ブリッジにローカルstdio中継と残りケース実行器を追加。エンジン・入力・期待値は変更なし。スペース保存への切替・外部アップロードは未実施。

## 完了条件ごとの確認

| AC | 実施した検証 | 結果 | 残り |
|---|---|---|---|
| AC01 | Work承認付き実行の利用者返却と生成ログ・PPTXの対応を確認 | 正常3/3、各3枚16図形・差異なし。異常4/4期待結果を満たす | 実機モードは利用者確認、UI自動操作は行わず |
| AC02 | 入力/期待値/エンジンhash、出力保全hash、Codexとの意味/座標比較 | 入力・エンジン一致3/3=100%、内容一致3/3、原本変更0、重複反映0 | バイナリ一致ではなく意味比較。固定FX01範囲 |
| AC03 | 権限失敗を保持し別runで再試験、代替と実機を分離、通常編集保存 | 承認付き実行で解消、ポリシー変更なし。編集コピーを再開封して文字/表の変更確認 | 制約・T01-022再評価事項を初期報告へ記録 |

## 観測事実

利用者がWorkで承認付きsandbox外実行の終了0、semantic_comparison pass、3枚16図形、保存先を返却。同じローカルresultとPPTXのhashを照合した。記録は[Work成功確認](../../../poc/runs/RUN-PoC02-initial-20261207/PoC02/work-authorized-confirmation/result.json)。初期権限失敗は別runに保持。

残りの試験は固定ラッパーの手前にローカルstdio pipeを追加し、受付→commit→同じエンジンという経路を利用する。切断は実pipeを受付後・commit前にEOFとし、エンジン未起動・原本hash不変を確認する。単なるconnected=falseフラグではない。Work全体/ネットワーク切断や実行途中の回復は別の未検証範囲。

検査：既存27件＋ブリッジ7件＋実pipe3件＝37/37成功。ローカルの既存Codex代替成果物を使ったpipe経由再送も成功し、再描画なし。これらはWorkの規定ケース数には算入しない。stdio無許可試験でclientが終了結果を受けてstdinを閉じない待機を修正し、3試験を再実施して解消。PowerPoint起動はない。

## 規定ケース・通常操作の最終確認

Workで `remaining-cases.mjs --run-id RUN-PoC02-work-authorized-20261207` を承認付き実行で1回実施。利用者がsuiteからnormal_success=3、abnormal_expected_results=4、original_input_preserved=true、duplicate_replay=trueを返却し、実記録と一致した。フォルダ外2、無許可4、実pipe切断5、同一要求再送0で期待を満たす。異常期待判定と処理終了を分離。

[最終suite](../../../poc/runs/RUN-PoC02-work-authorized-20261207/PoC02/remaining-suite/suite.json)、[独立照合](../../../poc/runs/RUN-PoC02-initial-20261207/PoC02/final-audit/result.json)、[通常編集確認](../../../poc/runs/RUN-PoC02-work-authorized-20261207/manual-review/confirmation.json)。利用者が編集したコピーを再開封し「現状（手動確認）」「501万円」、3枚を確認。生成原本hash不変。修復警告有無は明示返答がなく、0と推定しない。

正常3回のローカル生成は6460.0081/6318.9109/6184.5992 ms。機能試行の値であり、独立5回性能試験ではない。AI待ち・会話時間は未採取。実測全件・失敗と再試験・制約は[PoC02初期報告](../../../poc/reports/PoC02-initial.md)へ記載。

## 未完了・制約・引継ぎ

本タスクの規定実験・必要な確認は完了。対象UIの自動操作は禁止のため、実依頼・返却は利用者確認と監査ログ対応を根拠とし、caller引数だけを起動元証拠にしない。観測ホストpackage版26.1201.5006.0と未採取のUI表示版を区別。実ツール表示名・画面画像・修復警告の明示・全会話時間は未採取として残す。

機能判定は提案基準に対する暫定合格、正式基準/技術採用/共通契約/MVP変更は未承認。Spaces保存なし、外部アップロードなし。切断の観測範囲はローカルpipeの受付後commit前。Work全体/ネットワーク断・生成途中の切断回復、別Office/macOS/Chat単独/任意MCP・スキル自動適用は未検証。T01-022で最終候補の正常3回/異常4件を再評価する。

## 台帳更新と終了

T01-003をDONE、latest_resultを本attemptへ更新。指示書を本文hash不変でtasks/finishへ移動しinstruction_path/contract_refと閲覧リンクを更新済み。attempt-001はBLOCKED時点の結果として保持。ISSUE-T01-003-01は解除、T01-022向け制約は報告へ引き継ぐ。次候補T01-004は案内のみで実行していない。

最終検査：37/37試験成功、管理check・generate --check（102件、DONE8/TODO94、警告0）、要件build-requirements --check、git diff --checkが成功。入力/期待値/エンジン4ファイル/前提結果/移動指示書のhashを開始snapshotと照合、他101タスク行・PoC02以外の21ケースを保全。対象ケースのPPTX/証跡manifest hashとCodex意味比較も成功。生証跡git追跡0・ignore適用を確認。最終PowerPoint残存なし。commit・pushなし。
