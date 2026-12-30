# pptstack

PowerPoint資料の企画・構成・生成・編集・品質レビューを支援する、本番用skillsを管理するリポジトリです。現在、本番用のSKILL.mdは未作成です。

## ブランチの役割

- `master`：本番用skillsと、その実行に必要なコード・仕様・リソースを管理します。
- `poc`：技術検証、ケース、検証コード、実行結果、旧タスク管理を継続します。

PoCの変更は、本番で必要なものを選んでmasterへ取り込みます。検証成功と技術の正式採用・仕様承認は区別します。

## 保持している資料

- [作業ルール](AGENTS.md)
- [要件](docs/requirements/requirements.yaml)と[閲覧用要件](docs/requirements/requirements.md)
- [未確定事項](docs/requirements/open-items.md)
- [アーキテクチャ方針](docs/planning/architecture-direction.md)
- [初回編集の共通仕様案](docs/planning/presentation-initialization-proposal.md)
- [PowerPointベースライン](resources/presentation-baselines/README.md)

`docs/`と`issues/`には既存の要件、出所、方針、既知の制約を保持しています。過去時点の進捗や提案も含むため、全記述を現在の確定仕様として扱わないでください。旧`tasks/`・`poc/`・管理ツールへの履歴参照は、`poc`ブランチで確認します。旧タスク台帳に依存する要件生成スクリプトはmasterから除外しており、既存の要件資料は参照用スナップショットです。

## ローカル資料の保管

Git除外のPoC生証跡、PPTX、画像、作業ファイル、ベースライン本体はローカルに保持しています。ブランチには保存されないため、Git cloneだけでは復元できません。`.gitignore`は引き続き保持し、これらを誤って追跡しないようにします。

PoCの通常作業はpocブランチで行ってください。masterへの切替後も、Git除外ファイルがあるため`poc/`などのローカルディレクトリが残る場合があります。これらを一括削除しないでください。

2026-12-30の整理時点の共通コミット：`54c74dcdeef93c1e01ce2167306a7db964aec2dc`。旧管理構成と検証コードは、このコミットおよびpocブランチで参照できます。
