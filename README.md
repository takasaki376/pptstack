# pptstack

AIを活用して、PowerPoint資料の企画・論理構成・図解・レイアウト・生成・品質レビュー・修正・再利用を支援するプラグインを開発する。設計書を中心に論理品質と変更管理を維持する。

MVP-v1はWindows＋インストール済みPowerPointで、比較・評価中心のディスカッションペーパーを編集可能PowerPointまで作成する。Codex初期対応・ChatGPT Desktopの方針を維持し、macOSとClaude Code/Desktop・Cursor・Devin Desktop等は将来対象。構成確認にMarp、必要時の視覚確認にHTMLを追加する。詳細は[段階ロードマップ](docs/planning/development-roadmap.md)。言語・COM等の正式採用は未決定。

## 現在の状態

T00-001〜T00-007とT01-001〜T01-008を完了。全121タスク中DONE 15件、TODO 106件。詳細指示書19件、概要102件。T00-006で計画更新を完了し、追加タスクの実行は未着手。PoC01、ChatGPT Work連携のPoC02初回、テンプレート維持のPoC03を実証。提案基準に対して暫定合格。正式技術採用・本番実装は未実施。生証跡・FX02/FX04の入力PPTXはローカル保存しGit除外。今回commit・pushは行っていない。

T01-003はWorkの承認付き実行で正常3回・異常4件、同じ入力/エンジンとCodex比較、通常PowerPoint編集保存を確認。[初期報告](poc/reports/PoC02-initial.md)／[実行手順](poc/src/integrations/file-handoff/README.md)／[結果](tasks/results/T01-003/attempt-002.md)。初期権限失敗とBLOCKED時点のattempt-001は保持。Spacesへの保存や実行ポリシー変更は行っていない。T01-022で最終再評価する。

T01-004は3テンプレート×6の18レイアウトを評価し、ネイティブ複製＋確認済み領域対応で構造・幾何・固定領域画像の提案基準を満たした。利用者の通常保存・PNG取得・出力編集・表示確認も実施。[PoC03報告](poc/reports/PoC03.md)／[結果](tasks/results/T01-004/attempt-001.md)。新規レイアウト適用だけではスライド側要素が失われる制約を記録した。

T01-005は8枚80要素・通常16操作＋自動5操作を完了。追跡1,593/1,594、誤同定0、重複UUID12/12群を検出。複製の自動確定と追跡100%の基準案は未達で、曖昧時の書込停止と初回ID付与代替を確認。[PoC10報告](poc/reports/PoC10.md)／[結果](tasks/results/T01-005/attempt-002.md)。

T01-006は30変更/無変更10と三者境界8を評価し、31属性のprecision/recall各100%、無変更の意味差分0。通常操作の確認も完了。[PoC11報告](poc/reports/PoC11.md)／[結果](tasks/results/T01-006/attempt-001.md)。固定合成集合の暫定評価であり、未対応属性・実保護適用は後続へ引き継ぐ。T01-007で保護/復旧を追加検証済み。

T01-007は自動検証と通常操作確認を完了。基本12/12、保護属性717/717、許可更新4/4、追加10/10、代替8/8。原本/完了設計喪失・強制保存・重複反映0。[PoC12報告](poc/reports/PoC12.md)／[実行結果](tasks/results/T01-007/attempt-002.md)／[確認手順](poc/expected/FX05/protection/manual-review.md)。利用者が全て問題なしと回答しDONE。T01-008で中間レビュー済み。

T01-008で主要リスクの中間レビューを完了。G2の正式Goは保留し、固定集合の成果とID未達・静的な追加評価3件を分離した。[中間レビュー](poc/reports/core-risk-review.md)／[後続案](tasks/planning/core-risk-followups.md)／[課題索引](issues/issue-index.yaml)。T00-007でT01-023/009/011/014の4件を詳細化済み。次候補はT01-023の実行前確認。追加実験・正式採用は未実施。

## 主要資料

- [2026-12-07変更依頼](docs/sources/development-direction-change-2026-12-07.md)／[段階ロードマップ](docs/planning/development-roadmap.md)／[アーキテクチャ方針](docs/planning/architecture-direction.md)／[追加PoC方針](docs/planning/additional-poc-plan.md)
- [T00-006結果・タスク変更一覧](tasks/results/T00-006/attempt-001.md)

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

> AGENTS.mdとtasks/instructions/T01/T01-023.mdを読み、台帳の前提/入力/環境を確認してT01-023だけ実行してください。後続は実行しないでください。

完了指示書は[T00-001](tasks/finish/T00-001.md)・[T00-002](tasks/finish/T00-002.md)・[T00-003](tasks/finish/T00-003.md)・[T00-004](tasks/finish/T00-004.md)・[T00-005](tasks/finish/T00-005.md)・[T01-001](tasks/finish/T01-001.md)・[T01-002](tasks/finish/T01-002.md)・[T01-003](tasks/finish/T01-003.md)・[T01-004](tasks/finish/T01-004.md)・[T01-005](tasks/finish/T01-005.md)・[T01-006](tasks/finish/T01-006.md)・[T01-007](tasks/finish/T01-007.md)・[T01-008](tasks/finish/T01-008.md)。[PoC01報告](poc/reports/PoC01.md)／[実行方法](poc/README.md)／[T01-002結果](tasks/results/T01-002/attempt-001.md)。次候補は[T01-023](tasks/instructions/T01/T01-023.md)。同時にT01-009/011/014も詳細化済み。後続は未実行。outlineタスクは指示書の詳細化前に実行しない。

利用者の指示により、完了した指示書はtasks/finish/<ID>.mdへ移動する。結果記録はtasks/results/<ID>/に保持し、現在の指示書所在は台帳で解決する。原資料・導入時manifest・過去結果の旧パスは履歴として保全する。

要件は38大分類、F下位129行（128行完結・F16-09切断）、7利用シーン・37図解・14レビュー観点などの当初範囲を保持し、CR01〜19で現在の段階方針を追加した。旧原文のMVP表記を全件v1必須とは扱わない。再生成は `node docs/requirements/build-requirements.mjs`、整合検査は `node docs/requirements/build-requirements.mjs --check`。この補助処理は文書専用で、製品の採用言語を決めるものではない。

結果はtasks/results/<ID>/attempt-NNN.mdへ新規保存し、通常は完了条件を満たせばDONEとする。重要な技術選定・仕様確定・要件変更は明示承認を別途記録する。旧一括プロンプトは参照資料。台帳更新後は `node tools/task-management/cli.mjs check`、`node tools/task-management/cli.mjs generate`、`node tools/task-management/cli.mjs generate --check` を実行する。PoC01専用CLIは実装済み、製品CLIは未実装。
