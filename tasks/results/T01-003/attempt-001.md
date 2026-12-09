# T01-003 実行結果 attempt-001

- 実行状態：環境待ち
- タスク状態：BLOCKED
- 指示書：tasks/instructions/T01/T01-003.md、版0.1、移動なし（未完了）
- 入力/コード版・hash・開始Git状態：[input-snapshot.json](input-snapshot.json)。開始時Git変更なし。
- 開始・終了：2026-12-07 JST。詳細時刻はsnapshotとローカル証跡を参照。
- 作業者：Codex／対象実機確認者：利用者
- 前提：T01-002 DONE。同じFX01、独立期待値、エンジン4ファイルを固定して再利用。保存条件は既存のローカル限定・Git除外・利用者責任・採用判断完了まで・削除別確認を継承。
- 変更：poc/src/integrations/file-handoff、poc/tests/integrations、能力台帳、PoC02初期報告、ケース/実行設定のPoC02限定追記、当該結果・台帳・課題・生成一覧。既存エンジン・FX01・独立期待値・前提結果・原資料は変更なし。
- [初期報告](../../../poc/reports/PoC02-initial.md)／[能力台帳](../../../poc/environment/chatgpt-capabilities.json)／[代替結果](../../../poc/runs/RUN-PoC02-initial-20261207/PoC02/codex-fallback/result.json)

## 完了条件ごとの確認

| AC | 実施した検証 | 結果 | 未確認理由 |
|---|---|---|---|
| AC01 | 現行公式仕様・プロセス情報・利用者回答を分離し、正常3/異常4の実施状態を登録 | 部分充足。Work読取成功、正常1件の呼出はPowerShell権限で失敗・生成成功0、異常0/4実施 | 承認付き実行の可否/結果待ち。残り正常・異常を省略せず、権限逸脱/切断保全を0と推定しない |
| AC02 | 固定入力/期待値/エンジンhashでCodex代替生成、抽出比較、同一要求再送、Work初回要求照合 | 部分充足。代替1回で3枚・16図形・意味一致、再送で出力hash維持。Work要求の同hashも確認 | Workで失敗resultの読取は成立、生成出力の比較は未実施 |
| AC03 | 制約・未実施・代替・人手手順・再開条件を保存 | 文書/代替部分充足。機能合格・タスクDONEにはしない | 連携経路不在の確定ではなく、実機能力確認待ち |

## 観測事実

利用者がアプリ名ChatGPT、Chat/Work/Codexの利用可を回答。Projectsでのローカルフォルダ指定を案内した後、WorkからFX01を読み「タイトル：架空システム導入案 スライド数：3枚」と回答。続く実行要求で生成されたローカルrequest/resultと利用者返却を対応付けた。表示版と実ツール名は未確認。現セッションやCodexの成功を対象Work能力の証明にはしていない。

Work初回実行はRUN-PoC02-work-20261207/normal-1。利用者は終了1（result内5）、semantic_comparison/output_path nullを返却。実ログもresult 5、内側PowerShell 1、AuthorizationManager/UnauthorizedAccessで、入力・エンジンhashは固定値と一致。権限のため構造化adapter responseを出す前に停止した。既存失敗を保持して、別run RUN-PoC02-work-authorized-20261207で実行環境の承認付きsandbox外実行を依頼中。ポリシー緩和や実行済みの推定はしない。

computer-useスキルのguidanceは `Do not automate the ChatGPT desktop app UI` と明示。自動操作は行わず、利用者操作が必要な理由と参照先を案内した。ヘルパー初期化もos error 3で失敗。公式仕様にはWork/ローカルプロジェクトがあるが、当該実機での成立は別確認。プラグイン探索で適合したローカルCOM経路を確認できず、検索結果だけで不在を断定しない。

固定CLIラッパーは既存エンジンを実引数で呼び、3枚・16図形と独立期待値一致を確認。callerは自己申告、元エンジンのorigin文字列も固定であり、実機会話の証拠にはならない。一般MCP/サーバー/アドインや権限設定変更は行っていない。

## 推測・提案

Workのローカルプロジェクトが利用できれば、既存CLIを使う経路が最小候補。対象会話で実ツールを確認するまで利用可能とは断定しない。ファイル受渡し＋Codex実行は暫定案として実証したが、NF04達成やChatGPT対応延期への合意ではない。

## 未完了・課題・制約

- [ISSUE-T01-003-01](../../../issues/ISSUE-T01-003-01.md)：対象実機の接続/実行/返却が未確認。
- 次回：利用者から承認付き実行の可否・再試験結果を受け、実機正常3回の成立確認、フォルダ外・未許可・実切断・重複の4件を実施。接続できない場合も不在/未対応を確認できる範囲と未検証を区別。
- [実機手順・Work依頼文](../../../poc/src/integrations/file-handoff/README.md)。バージョン、実ツール、会話の要求/返却とケースログ対応を残す。
- 新しい接続登録・アップロード・外部保存・公開トンネルの許可は取得も実行もしていない。基準緩和・正式技術選定・MVP変更なし。

## PoCの場合

- PoC02 initial／RUN-PoC02-initial-20261207。内部エンジン証跡は同run名＋-engineのPoC01配下から参照。
- 対象正常1件は試行して権限で失敗、残る正常と異常4件は未実施。機能全体未評価、基準は未承認提案、実行タスクBLOCKED。
- 代替1回と再送は成功。ローカル検証器7/7、既存core27/27（合計34/34）成功。これは対象実機ケースの母数に算入しない。
- 全生証跡はpoc/runs配下でGit除外。外部送信/保存なし。macOS・別Office・外部MCP方式は未検証。

## 台帳更新と終了

T01-003はBLOCKED、latest_resultを本記録に設定し、指示書はinstructionsに保持。PoC02の初回だけ調査/待ち状態を追記し、最終phaseを実行済みにしない。独立タスクと後続タスクは未実行。利用者の実機回答で再開する。

管理検査：checkとgenerate --checkは102件・警告0で成功、集計DONE7/BLOCKED1/TODO94。要件build-requirements --checkとgit diff --checkも成功。既存core27件＋追加7件で34/34成功。入力snapshotとの比較で入力/期待値/エンジン/指示書/前提結果、他101タスク行を保全。PoC02以外の21ケースはHEADとのdeep比較で一致。証跡Git除外・追跡0を確認。commit・pushなし。
