# W04実行手順001

cwd C:/Users/takas/llmPlugin/pptstack。Codex直接実行、通常レビューの追加承認不要。順序は保存物回収→after10表示→最終機能監査→索引/負例→親AC→DONE管理。

1. `node tmp/task-workfiles/tasks/planning/T01-016/recover-final-user-edit.mjs`（回収済み、再実行しない。出力衝突）
2. `powershell.exe -NoLogo -NoProfile -File poc/src/adapters/text-overflow/review-images.ps1 -Root poc/runs/RUN-PoC15-20261220-001/PoC15/W03/user-return-001 -CaptureUI -SlideNumbers '2,4,6,8,10,12,14,16,18,20' -CaptureName ui-001`（今回のafter10を取得。既存PPあれば停止）
3. Codexが10画面の指定語/全文/元file/slide IDを保存PPTXと直接照合。所見をW04のfunctional-auditへ記録する。
4. `node tmp/task-workfiles/tasks/planning/T01-016/finalize-task.mjs`：保存済みの機能結果を再読し索引・実負例・親AC照合。正常資料/必須証跡欠落なら停止。全条件を満たした場合だけfinish移動/台帳同期/管理CLIを実行し、最終全hash再計算。

各ログ/終了コード/実体hashはW04-final-001内へ保存。新番号で出力衝突を防ぐ。原本/利用者物/既知失敗/過去attemptは上書きしない。時間/トークン/費用削減は測定していない。実行後の索引を事前固定の正解と混同しない。
