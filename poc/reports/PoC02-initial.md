# PoC02 初回検証（T01-003）

2026-12-07 JST。attempt-002で正常3回・異常4ケース・必要確認を完了。T01-003 DONE。PoC02初回は提案基準に対して暫定合格。正式基準承認・技術採用・T01-022の最終再評価とは別管理。

## 目的と前提

ChatGPTデスクトップからPoC01と同じFX01・同じエンジンを呼び出し、生成結果を読み取れるか独立検証する。T01-002はDONE、実PowerPoint生成・通常編集保存を確認済み。PoC01のコード・期待値・過去証跡は保持する。保存はローカルpoc/runs、Git除外・外部保存なしという利用者指示を継承。

## 能力の観測

| 項目 | 確認結果 |
|---|---|
| 対象名 | 利用者回答：ChatGPT |
| モード | 利用者回答：Chat / Work / Codexあり。今回の対象はChatGPT側のWorkを候補とする |
| 対象の表示版 | 不明。実プロセス配置先にOpenAI.Codex_26.1201.5006.0があるが、対象画面版と同一と断定しない |
| ローカルフォルダ指定 | 公式手順を案内後、指定したWork会話でFX01の読取結果を利用者が回答 |
| ローカル読取 | 「架空システム導入案」「3枚」を利用者が回答し、固定入力と一致 |
| 生成実行 / 結果読取 | 初期試行はUnauthorizedAccess。Workの承認付きsandbox外実行で生成・result読取・利用者返却と実PPTX照合に成功。ポリシー変更なし |
| スキル文面再利用 | 公式の一般機能と、当該実機での読込・適用を分離。当該実機未検証 |
| 接続候補 | Workのローカルプロジェクト/実行ツール＋固定CLIラッパー。外部MCP/公開接続は未導入 |

computer-useの実機確認ヘルパー初期化は `failed to start helper: 指定されたパスが見つかりません。(os error 3)`。さらに使用スキルのguidanceは `Do not automate the ChatGPT desktop app UI` と明示しており、対象画面の自動操作は禁止。利用者による確認・実行とローカル監査記録の照合で進める。他のWindows UI操作方式への迂回はしない。

現在セッションに見えるツール一覧やChatGPT名のプロセスは対象Work会話の能力証拠にしない。プラグイン探索ではローカルFX01→インストール済みPowerPoint COMを直接使える適合候補を取得できなかった。検索は非網羅であり、接続機能が存在しないと断定する根拠にはしない。

## ケースと実施状態

| ケース | 予定 | 対象アプリでの実施 | 判定 |
|---|---:|---|---|
| 初回正常往復 | 3回 | 承認付きWorkで3回、初期権限失敗は別runで保持 | 3/3、各3枚16図形・差異なし |
| フォルダ外 | 1件 | ルート外パス指定 | 終了2で拒否、エンジン未起動 |
| 許可なし入力 | 1件 | 許可なしを指定 | 終了4で拒否、エンジン未起動 |
| 接続切断 | 1件 | 受付後commit前の実stdin pipe切断 | 終了5、原本変更0・エンジン未起動 |
| 要求重複 | 1件 | 成功済みnormal-1を同じrequestで再送 | 終了0・replay、出力/エンジンresult hash維持、再生成/重複反映0 |
| 暫定代替：Codex呼出 | 1回 | 対象外 | 3枚/16図形、独立期待値一致。NF04に算入しない |

正常3回・異常4件の母数は維持した。[Workのsuite](../runs/RUN-PoC02-work-authorized-20261207/PoC02/remaining-suite/suite.json)と利用者がWorkで読み返した normal_success=3、abnormal_expected_results=4、original_input_preserved=true、duplicate_replay=true が一致。異常の期待結果とCLI終了コードを分ける。回帰検査は既存core27＋ラッパー7＋実pipe3＝37/37で、対象Workケースへ水増し算入しない。

Workの[最初の生成要求](../runs/RUN-PoC02-work-20261207/PoC02/normal-1/result.json)は実ファイルとして存在し、利用者の返却内容と照合できた。result終了5・semantic_comparison/output_pathはnull。内側PowerShell終了1、stderrにAuthorizationManager/UnauthorizedAccess。以前のPoC01で環境許可後に解消したのと同じ診断だが、Work側でも解消すると推定して成功にはしない。実行ポリシーを変更せず、当該環境で利用できる承認付きsandbox外実行で別runへ再試験するよう依頼した。

追試：[承認付きWork normal-1](../runs/RUN-PoC02-work-authorized-20261207/PoC02/normal-1/result.json)は終了0・3枚16図形・差異なし。利用者の返却内容とresult/PPTX hashを照合した。実行ポリシー変更なしと利用者確認。先の権限失敗・attempt-001は保持する。

残りケース用に実ローカルstdio pipe中継を追加。接続切断は有効要求受付後・commit前の実EOFを注入し、原本不変・エンジン未起動を検査した。単なるconnected=falseフラグではなく、実通信を閉じた。Work全体/ネットワーク断や生成途中の切断回復とは区別する。37件の回帰検査後、同じWork会話で残りを実行した。pipeの無許可試験でclientが結果受信後にstdinを閉じず待機した不具合は修正・再試験して解消。

## 最終照合・通常操作・計測と制約

正常3件の入力/期待値/エンジン4ファイルhashがbaseline/Codexと一致し、3/3=100%。出力のスライド/図形論理ID、文字、表、座標・寸法をCodex代替出力と独立照合して3/3一致。[照合記録](../runs/RUN-PoC02-initial-20261207/PoC02/final-audit/result.json)で各PPTX・証跡manifestのhashも検査した。バイナリ完全一致は要求しない。原本変更0、規定ケースの権限逸脱0、切断時原本変更0、重複反映0。固定FX01と当該アダプターの範囲であり、任意入力の一般権限制御を網羅したものではない。

正常3回のローカル生成時間は6460.0081 / 6318.9109 / 6184.5992 ms。機能試行の値で、予熱除外5回の性能測定ではない。WorkのAI待ち/全会話時間は未採取で0とせず、独立した性能基準の達成に代用しない。

利用者へ生成原本を保全した[コピー](../runs/RUN-PoC02-work-authorized-20261207/manual-review/PoC02-手動確認用.pptx)で通常PowerPoint編集を依頼し、「ファイルを編集しました」と回答。保存済みコピーを再開封し、3枚と「現状（手動確認）」「501万円」を抽出確認。生成原本hashは維持した。[確認記録](../runs/RUN-PoC02-work-authorized-20261207/manual-review/confirmation.json)。修復警告の有無・UI表示版は回答に明示がなく、0件/確認済みと推定しない。数値変更は編集性確認用で、自動再計算は検証していない。

実名・モードは利用者確認（ChatGPT / Work）、OSはWindows、観測した実行ホストpackage版は26.1201.5006.0。UI表示版とは区別する。対象画面自動操作/会話画像なしで、指定Work会話の利用者返却と実監査ログを対応付けた。正確なWorkツール表示名は未採取、実CLI引数・承認付き実行を再現経路とする。手作業はローカルプロジェクト選択・読取依頼・初期実行・承認付き追試・残りsuite実行・コピー編集の6操作群、細かなクリック回数は未計測。アップロード0、外部保存なし。スキル文面の両モードでの自動適用は未検証。

T01-022は最終候補・環境・権限で正常3回/異常4件を再評価する。生成途中の接続断・別Office・macOS・Chat単独・任意MCPは未検証。Spacesへの保存は実施せず、MVP変更・正式技術選定・基準承認も行っていない。

## 同じエンジンの再利用・代替試験

[最小ラッパーと実行方法](../src/integrations/file-handoff/README.md)を作成。入力hash `9b85e64186fe28eced52787d35683b22a05151ffcb32d81cc3144fcd6ba9b43d`、期待値hashとエンジン4ファイルをbaseline.jsonへ固定。Codexによる実実行で再利用hashと文字・表・IDの一致を確認。PoC01エンジンのバイト列を変更していない。内側request.originはCodex固定のため、Work起動元の証拠として扱わない。ラッパーcallerも自己申告であり、単独で実機合格にはしない。

証跡：[代替結果](../runs/RUN-PoC02-initial-20261207/PoC02/codex-fallback/result.json)。エンジン側は変更を避けるため従来のPoC01名前空間を使い、PoC02ケースへPPTXを作成専用コピーした。正常の比較はPPTXバイナリ完全一致ではなく意味比較とする。

追加の専用UI・本番アドイン・MCPサーバー・公開トンネル・インストール・権限設定変更・外部アップロードは実施していない。ファイル受渡し＋Codex実行は暫定運用で、ChatGPT対応MVPの達成・縮小承認を意味しない。

## 公式仕様（2026-12-07確認）

- [Desktop app](https://learn.chatgpt.com/docs/app)：ChatGPTのChat/WorkとCodexを区別し、プロジェクト/フォルダを利用する一般手順。
- [Projects and chats](https://learn.chatgpt.com/docs/projects)：ローカルプロジェクトはPCフォルダへ接続。クラウドのChatGPTプロジェクトと区別する。
- [Windows app](https://learn.chatgpt.com/docs/windows/windows-app)：WindowsネイティブPowerShellとsandboxの一般仕様。
- [Plugins](https://learn.chatgpt.com/docs/plugins)：スキルとMCP等の構成要素を区別。一般対応から当該会話での利用可否を推測しない。

公式一般仕様は実機試験を代替しない。現在の対象名・版・利用ツールと各会話の入出力を対応づけてT01-022の最終再評価に引き継ぐ。
