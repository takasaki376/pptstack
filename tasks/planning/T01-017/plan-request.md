# Devinへの計画作成依頼（送信前の具体化が必要）

状態：未送信。実委託時に対象Wxxと参照の版/hashを本文へ展開した `Wxx-plan-prompt-NNN.md` を作り、それを `--prompt-file` へ渡す。本ファイルのまま実行しない。

依頼内容：指定した1分割についてPLAN_ONLYで設計書と全コマンド手順書を作成してください。cwdは `C:\Users\takas\llmPlugin\pptstack`、モデルはSWE-2 Flash Medium（swe-2-flash-medium）。ルートAGENTS、tasks/AGENTS、poc/AGENTS、tasks/instructions/T01/T01-017.md（0.1）、tasks/planning/T01-017/delegation-plan.md、runbook-contract.md、指定したWxx.mdと前提受入記録を読んでください。過去チャットを前提にしないでください。

許可は安全な読取と `tasks/planning/T01-017/Wxx-design-NNN.md` / `Wxx-runbook-NNN.md` の新規作成だけです。ソース作成/変更、PowerPoint起動、スモーク/主実験、親管理更新はまだ禁止です。全作業をコマンド単位で計画し、作成する全ファイル、API/設定/単位の根拠、正常/実異常のデータと期待した理由、あなた自身の完了基準・検証方法、停止・保全・ログを記載してください。

Wxxの出力とCodex受入条件を満たすための全工程を、省略/未初期化変数/架空の導入済みツールがないコマンドへ展開してください。未確認APIはprobeと失敗時停止を計画へ入れ、主実験へ持ち込まないでください。スクリプトの実装方法と責務も計画しますが、この段階では実装しないでください。

文書を自己レビュー後、作成パス/版/hash、未確認事項、停止点を報告して終了してください。Codexが文書とコマンドをレビューし、具体的なEXECUTE指示を出すまで作業を開始しないでください。
