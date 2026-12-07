# pptstack

AIを活用して、PowerPoint資料の企画・論理構成・図解・レイアウト・生成・品質レビュー・修正・再利用を支援するプラグインを開発する。設計書を中心に論理品質と変更管理を維持する。

MVPはWindows＋インストール済みPowerPoint。VS CodeのCodexとChatGPTデスクトップアプリを対象とし、専用UIは開発しない。macOSは将来対応。言語・COM等の操作方式・接続方式の正式採用は未決定。

## 現在の状態

T00-001の資料導入を完了。全102タスク中DONE 1件、TODO 101件。詳細指示書13件、概要89件。PoC・正式設計・本番実装・実ランタイムの導入は未実施。Gitはこのルートで初期化のみ実施し、remote追加・commit・pushは行っていない。

## 主要資料

- [共通作業ルール](AGENTS.md)
- [タスク台帳（正本）](tasks/task-index.yaml)／[閲覧一覧](tasks/task-index.md)／[依存関係](tasks/dependencies.md)
- [実行ルール](tasks/README.md)／[管理方針](docs/planning/task-management-policy.md)
- [引き継ぎの開始説明](HANDOFF-README.md)／[明示合意](docs/planning/session-agreements.md)
- [資料manifest](docs/sources/manifest.yaml)／[旧新パス対応](docs/sources/path-mapping.md)
- [取得範囲と不足](docs/planning/source-notes.md)／[引き継ぎ時点のhash一覧](handoff-manifest.json)
- [T00-001の実行結果](tasks/results/T00-001/attempt-001.md)

manifestに同梱8資料の出所・SHA-256・サイズ・取得範囲を記録した。要件会話は先頭20,000文字のみで末尾が切れている。BR-001〜183全原文・一対一対応やE01〜26等の詳細は未収録。正式要件・承認を推測で補わない。引き継ぎmanifestは導入時の固定記録であり、管理更新後の台帳・一覧との差は実行結果を参照する。

## 1タスクずつの実行方法

このルートをVS Codeで開き、Codexに例えば次のように依頼する。

> AGENTS.mdを読み、tasks/instructions/T00/T00-002.mdだけを実行してください。台帳の前提・入力・必要決定と最新結果を確認し、成果物・新しいattempt結果・当該進捗を保存してください。後続は実行せず終了してください。

今回の入口は[T00-001](tasks/instructions/T00/T00-001.md)。次候補は[T00-002](tasks/instructions/T00/T00-002.md)または[T00-003](tasks/instructions/T00/T00-003.md)であり、指定を受けてから各開始条件を確認する。outlineタスクは指示書の詳細化前に実行しない。

結果はtasks/results/<ID>/attempt-NNN.mdへ新規保存し、通常は完了条件を満たせばDONEとする。重要な技術選定・仕様確定・要件変更は明示承認を別途記録する。旧一括プロンプトは参照資料。管理ツールはT00-004で導入予定のため現在は手作業で台帳と閲覧一覧を整合する。動作確認済みのセットアップ・実行CLIはまだない。
