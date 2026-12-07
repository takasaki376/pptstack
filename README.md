# pptstack

AIを活用して、PowerPoint資料の企画・論理構成・図解・レイアウト・生成・品質レビュー・修正・再利用を支援するプラグインを開発する。設計書を中心に論理品質と変更管理を維持する。

MVPはWindows＋インストール済みPowerPoint。VS CodeのCodexとChatGPTデスクトップアプリを対象とし、専用UIは開発しない。macOSは将来対応。言語・COM等の操作方式・接続方式の正式採用は未決定。

## 現在の状態

T00-001〜T00-005とT01-001〜T01-002を完了。全102タスク中DONE 7件、TODO 95件。詳細指示書13件、概要89件。FX01とPoC01最小CLIを実装し、正常3回・異常5条件・中断再開・通常PowerPoint編集保存を確認。提案基準に対して暫定合格。正式技術採用・本番実装は未実施。証跡はpoc/runsへローカル保存しGit除外。今回commit・pushは行っていない。

## 主要資料

- [共通作業ルール](AGENTS.md)
- [タスク台帳（正本）](tasks/task-index.yaml)／[閲覧一覧](tasks/task-index.md)／[依存関係](tasks/dependencies.md)
- [実行ルール](tasks/README.md)／[管理方針](docs/planning/task-management-policy.md)
- [引き継ぎの開始説明](HANDOFF-README.md)／[明示合意](docs/planning/session-agreements.md)
- [資料manifest](docs/sources/manifest.yaml)／[旧新パス対応](docs/sources/path-mapping.md)
- [取得範囲と不足](docs/planning/source-notes.md)／[引き継ぎ時点のhash一覧](handoff-manifest.json)
- [T00-001の実行結果](tasks/results/T00-001/attempt-001.md)
- [要件正本](docs/requirements/requirements.yaml)／[閲覧用要件](docs/requirements/requirements.md)／[不足・未確定事項](docs/requirements/open-items.md)
- [T00-002の実行結果](tasks/results/T00-002/attempt-001.md)
- [T00-003の実行結果](tasks/results/T00-003/attempt-001.md)
- [タスク管理ツール](tools/task-management/README.md)／[要件・PoC対応表](docs/traceability.md)／[T00-004の実行結果](tasks/results/T00-004/attempt-001.md)
- [開発環境・Git運用](docs/development/environment-and-git.md)／[証跡保存・情報許可](docs/development/evidence-policy.md)／[T00-005の実行結果](tasks/results/T00-005/attempt-001.md)
- [PoC準備設定](poc/config/README.md)／[環境と未確認事項](poc/environment/environment.json)／[必要な人手作業](poc/environment/manual-actions.md)／[T01-001の実行結果](tasks/results/T01-001/attempt-001.md)

manifestに同梱8資料の出所・SHA-256・サイズ・取得範囲を記録した。要件会話は先頭20,000文字のみで末尾が切れている。BR-001〜183全原文・一対一対応やE01〜26等の詳細は未収録。正式要件・承認を推測で補わない。引き継ぎmanifestは導入時の固定記録であり、管理更新後の台帳・一覧との差は実行結果を参照する。

## 1タスクずつの実行方法

このルートをVS Codeで開き、Codexに例えば次のように依頼する。

> AGENTS.mdを読み、tasks/instructions/T01/T01-003.mdだけを実行してください。台帳の前提・入力・必要決定と最新結果を確認し、成果物・新しいattempt結果・当該進捗を保存してください。後続は実行せず終了してください。

完了指示書は[T00-001](tasks/finish/T00-001.md)・[T00-002](tasks/finish/T00-002.md)・[T00-003](tasks/finish/T00-003.md)・[T00-004](tasks/finish/T00-004.md)・[T00-005](tasks/finish/T00-005.md)・[T01-001](tasks/finish/T01-001.md)・[T01-002](tasks/finish/T01-002.md)。[PoC01報告](poc/reports/PoC01.md)／[実行方法](poc/README.md)／[T01-002結果](tasks/results/T01-002/attempt-001.md)。次候補は[T01-003](tasks/instructions/T01/T01-003.md)であり、対象ChatGPTアプリの能力・接続環境は別途確認が必要。後続は未実行。outlineタスクは指示書の詳細化前に実行しない。

利用者の指示により、完了した指示書はtasks/finish/<ID>.mdへ移動する。結果記録はtasks/results/<ID>/に保持し、現在の指示書所在は台帳で解決する。原資料・導入時manifest・過去結果の旧パスは履歴として保全する。

要件は38大分類、F下位129行（128行完結・F16-09切断）、7利用シーン・37図解・14レビュー観点などを出所と状態付きで整理した。再生成は `node docs/requirements/build-requirements.mjs`、整合検査は `node docs/requirements/build-requirements.mjs --check`。この補助処理は文書専用で、製品の採用言語を決めるものではない。

結果はtasks/results/<ID>/attempt-NNN.mdへ新規保存し、通常は完了条件を満たせばDONEとする。重要な技術選定・仕様確定・要件変更は明示承認を別途記録する。旧一括プロンプトは参照資料。台帳更新後は `node tools/task-management/cli.mjs check`、`node tools/task-management/cli.mjs generate`、`node tools/task-management/cli.mjs generate --check` を実行する。PoC01専用CLIは実装済み、製品CLIは未実装。
