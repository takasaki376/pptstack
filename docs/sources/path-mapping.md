# 旧PoC専用構成と開発リポジトリのパス対応

2026-12-07／T00-001。旧構成案は[技術検証用リポジトリ構成](技術検証用リポジトリ構成.md)。以下は後続で使う配置対応であり、ディレクトリや実装が作成済みという意味ではない。旧資料本文は変更しない。

| 旧ppt-plugin-poc/基準 | この開発ルート基準 | 扱い |
|---|---|---|
| src/、tests/、scripts/ | poc/src/、poc/tests/、poc/scripts/ | 検証用コード・検査・補助操作 |
| runs/ | poc/runs/ | 実測・証跡。再実行は新attempt、過去証跡を保存 |
| config/、schemas/ | poc/config/、poc/schemas/ | PoC用設定・スキーマ。本番共通仕様と区別 |
| fixtures/、expected/、cases/ | poc/fixtures/、poc/expected/、poc/cases/ | 合成入力・独立正解・ケース |
| masters/、prompts/ | poc/masters/、poc/prompts/ | 検証用マスタと入力 |
| status/、reports/、work/ | poc/status/、poc/reports/、poc/work/ | 網羅状態・PoC集約・再生成可能な中間物 |
| README.md、POC_ONLY.md、依存・ロック | poc/README.md、poc/POC_ONLY.md、poc/配下の依存・ロック | 後続で実在・確認済み手順を記載 |
| .gitignore | ルート.gitignore（必要ならpoc/.gitignore） | T00-005等で保存方針を整備。今回未作成 |
| docs/PLAN.md | docs/sources/PowerPointプラグイン_技術検証計画書.md | 同梱正本を参照。固定コピーは今回未作成 |
| docs/EXECUTION.md | docs/sources/技術検証実行指示書.md | 旧指示は参照用。指定タスク範囲を優先 |
| docs/source-manifest.json | docs/sources/manifest.yaml | 同梱資料の出所・hashを記録 |
| docs/templates/ | docs/sources/検証結果記録テンプレート.md | PoC様式。開発タスク様式はtasks/templates/ |
| decisions/ | decisions/ | 開発全体の決定記録。旧DEC-001は自動採番・承認しない |

旧一括入口[Codex技術検証実行プロンプト](Codex_技術検証実行プロンプト.md)のS0〜S6を一括実行しない。現行入口は利用者が指定したtasks/instructions/<分類>/<ID>.mdの1件のみ。開発タスク結果はtasks/results/<ID>/attempt-NNN.md、PoC実測はpoc/runs/と分ける。旧資料内のruns/への出力制限はPoCにおいてpoc/runs/と読み替える。

ルートREADME・AGENTS・tasks/は開発運用を担当する。利用者が完成品で資料を作るプロジェクトフォルダとは区別する。上記は採用言語・本番構成の正式選定ではない。
