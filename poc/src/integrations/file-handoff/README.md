# PoC02 初期・ローカルファイル受渡し候補

T01-003の最小ラッパー。既存PoC01エンジンは変更せず、FX01と独立期待値、エンジン4ファイルのSHA-256をbaseline.jsonへ固定する。任意の入力・シェルコマンドは受け付けない。専用UI、アドイン、ネットワークサーバー、MCP接続登録は作成しない。

## 現在の成立範囲

ChatGPT Workの承認付き実行で正常3回・異常4件を実施し、利用者返却と監査ログを照合した。[初期報告](../../../reports/PoC02-initial.md)を参照。先行したCodex代替1回はWork側の成功数に算入しない。caller引数は自己申告であり、認証や実機画面の証明ではない。元エンジンのrequest.originはCodex固定文字列のため、呼出元の根拠にも使わない。

```powershell
node --test poc/tests/integrations/file-handoff.test.mjs
node poc/src/integrations/file-handoff/bridge.mjs --run-id RUN-unique --case-id codex-fallback --caller codex-fallback --permission synthetic-FX01-only --connected true
```

Windows PowerShell/PowerPoint COMの実行許可が必要。PowerPointで編集中の資料がある場合、既存エンジンが停止する。利用者の資料を閉じる・一括終了する処理はない。

外側の証跡は `poc/runs/<run>/PoC02/<case>/`。エンジンを同一hashで保持するため、内部呼出しは既存の `poc/runs/<run>-engine/PoC01/<case>/` を使い、生成PPTXをPoC02ケースへ作成専用コピーする。元resultへの相対参照、入力hash、エンジンhash、意味比較、出力hashを返す。PPTXバイナリの完全一致を期待せず、文字・表・IDの意味比較を使う。

同じcase/requestは成功記録と出力hashを確認して再送応答する。異なるcaller/requestは保全停止、失敗ケースは新IDで再試験する。未許可入力・ルート外・接続未確認はエンジン起動前に拒否する。`--connected false` はローカルの切断**注入**にすぎず、実際のChatGPT接続切断試験の代用にはしない。拒否時のCLI JSONは呼出側のローカル監査ログに保存する。

## 利用者による実機確認

1. ChatGPTデスクトップのProjectsでローカルプロジェクトとしてリポジトリを選び、ChatGPT側のWorkで新しい会話を開始する。Codex側とは区別する。
2. まず `poc/fixtures/FX01/design.json` をローカルから読み、タイトルと3枚であることを返せるか確認する。変更・アップロード・外部保存は依頼しない。
3. 読取が成立したら、以下の検証依頼をWorkへ渡す。台帳更新や別タスク実行は含めない。

```text
T01-003の連携検証として、既存のPoC専用CLIだけを実行してください。
作業ルートは C:\Users\takas\llmPlugin\pptstack です。
ファイル変更、台帳更新、インストール、アップロード、外部保存、commit/pushは禁止です。
PowerPointで編集中の資料を閉じず、既存プロセスがあれば停止してください。
まず以下を1回だけ実行し、終了コード、入力hash、engine_files、semantic_comparison、output_pathをローカルresult.jsonから読み返して報告してください。
node poc/src/integrations/file-handoff/bridge.mjs --run-id RUN-PoC02-work-20261207 --case-id normal-1 --caller desktop-work --permission synthetic-FX01-only --connected true
実行権限が不足する場合は、環境の承認手順に従い、設定を緩和しないでください。
利用できないツールがあれば、推測で実行済みにせず、その旨を報告してください。
```

その後、実際の返却と保存ログの対応を確認してからnormal-2/normal-3を別ケースで実施する。フォルダ外・無許可入力・実接続切断・重複要求も別々に確認する。実行権限/接続条件が未確認の段階で成功数を埋めない。

## 承認付き経路の残りケース（attempt-002）

Workのnormal-1は承認付きsandbox外実行で生成成功。初期の権限失敗runは保持し、成功runを使って次をWorkから実行する。実行ポリシー変更は不要。

```powershell
node poc/src/integrations/file-handoff/remaining-cases.mjs --run-id RUN-PoC02-work-authorized-20261207
```

正常2回、フォルダ外、無許可入力、接続pipe切断、同一要求再送を直列実施する。既存suiteは上書きしない。途中失敗時は再実行せず原因を調べ、別run/attemptを使う。元のnormal-1が成功済みであることを開始時に検証する。

追加の `stdio-server.mjs` はネットワークを開かないローカルpipe中継で、MCP登録ではない。入力検証→accepted（エンジン未起動）→同caseへのcommit→既存executeという限定プロトコル。任意のコード/コマンドは受け付けない。切断ケースはclientがaccepted受信後に実stdin pipeを閉じ、EOF終了5とエンジン未起動、原本不変を確認する。これはローカルブリッジ接続切断であり、Workアプリ全体の停止や生成途中/ネットワーク切断からの回復まで実証するものではない。

`remaining-suite/` に生のprotocol応答、request、終了状態、ケース期待判定、suiteを保存する。入力/期待値/エンジンのbaselineは維持。重複要求ではoutputとエンジンresultのhash不変・replayを照合し、再描画を防ぐ。callerは引き続き自己申告であり、Workでの利用者確認とログの一致が別途必要。

## 情報境界

合成FX01だけを既存ローカル実行に使用する。全生証跡はGit除外のpoc/runsのみ。クラウド添付、公開トンネル、外部MCP、プラグインへのファイル送信を許可したものではない。既存の保存期間・責任者・削除条件を継承。スキル文面の共有とローカル呼出経路の共通化は別評価。ChatGPTで本ラッパーを使えるかは実機確認が必要。
