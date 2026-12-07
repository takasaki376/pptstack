# 開発全体のタスク一覧（初期13件詳細化版）

版：0.2／2026-12-07。正本は[task-index.yaml](task-index.yaml)とdetailedのtask-contract。全102件、詳細13件・概要89件、進捗はT00-001 DONE・残り101件TODO。T00-004導入前のため状態を手作業で同期。実装・PoCは未実施。

[開始方法](../HANDOFF-README.md)／[依存関係](dependencies.md)／[管理方針](../docs/planning/task-management-policy.md)／[今回の整合確認](../docs/planning/initial-wave-review.md)

詳細化済みでも前提・入力・環境・必要承認を満たしてから、指定された1件だけを実行する。outlineの未作成指示書へリンクは張らない。出力の集合表記は詳細化時に具体化する。

## T00 環境・共通ルール

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| [T00-001 新規リポジトリと引き継ぎ資料の配置](instructions/T00/T00-001.md) | detailed・DONE（[結果](results/T00-001/attempt-001.md)） | チャット非依存で作業を開始できる資料配置と最小共通指示を用意する<br>出力：`README.md`、`AGENTS.md`、`docs/sources/manifest.yaml`、`docs/sources/path-mapping.md`、`tasks/results/T00-001/attempt-NNN.md` | 指定ルート・同梱資料 | 入力資料と原文の範囲が出所・hash付きで追跡できる。最小AGENTS・README・旧新パス対応が存在し指定1タスク入口を説明する。原資料・既存変更を保全し、PoC/設計/環境構築を先走っていない |
| [T00-002 要件のファイル化と確定状態の整理](instructions/T00/T00-002.md) | detailed・TODO | F下位要件・NF・合意・提案・対象外を出所付きで整理する<br>出力：`docs/requirements/requirements.yaml`、`docs/requirements/requirements.md`、`docs/requirements/open-items.md` | T00-001 | F/NFと主要集合が取得範囲・出所・確定状態付きでファイル化されている。未収録・不完全原文・承認不明が明示されている。閲覧文書が正本と一致し、正式仕様や採用技術を創作していない |
| [T00-003 タスク台帳・テンプレート・共通ルールの導入](instructions/T00/T00-003.md) | detailed・TODO | 本一覧を実運用の正本へ移行し1タスク実行規約を整える<br>出力：`tasks/README.md`、`tasks/task-index.yaml（管理項目・導入情報のみ）`、`tasks/templates/（3様式の導入確認・必要な意味不変調整）`、`AGENTS.md（導入後共通参照の整備）` | T00-001 | 正本・生成物・実行結果・承認の役割が一意になっている。102件台帳のID/依存を保持し詳細13件と本文契約を解決できる。未作成ツールに依存せず初期運用でき、後続を実行していない |
| [T00-004 台帳検査・一覧生成・対応表生成の最小実装](instructions/T00/T00-004.md) | detailed・TODO | 管理情報の二重更新と依存の破綻を検出する<br>出力：`tools/task-management/`、`tasks/task-index.md`、`tasks/dependencies.md`、`docs/traceability.md`、`tools/task-management/tests/`、`tools/task-management/README.md` | T00-002、T00-003 | 台帳と詳細/概要の両形式を読み同じ正本から閲覧物を生成できる。依存・決定・状態・正本不整合を検出し予定成果物/outlineを誤失敗にしない。正式要件とPoC22対象への対応・未解決を追跡できる。実行可能なコマンドと検査限界が記録されている |
| [T00-005 開発運用・環境・証跡保存ルールの整備](instructions/T00/T00-005.md) | detailed・TODO | Git・秘密情報・依存固定・証跡保管・コミット運用を記録する<br>出力：`docs/development/environment-and-git.md`、`docs/development/evidence-policy.md` | T00-003 | 環境/Git/依存と未決定が明記され未承認の操作を実施していない。証跡保管・原本保全・情報許可の運用が後続で参照できる。commit担当/保存条件等の未決定が実資料利用や後続開始と対応する |

## T01 技術検証

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| [T01-001 PoCケース分担・基準台帳・環境調査](instructions/T01/T01-001.md) | detailed・TODO | 18PoC・4横断確認の入力・試行・承認状態を固定する<br>出力：`poc/config/criteria.yaml`、`poc/config/execution.yaml`、`poc/cases/manifest.yaml`、`poc/fixtures/manifest.json`、`poc/environment/environment.json`、`poc/environment/manual-actions.md`、`poc/config/README.md` | T00-002、T00-004、T00-005 | 18PoC＋横断4項目、FX01〜14が担当・基準・証跡・依存付きで登録されている。閾値・反復・母数・期待動作がPLAN由来で承認状態を保持する。採取環境と未確保環境・手作業を分離し後続への阻害が分かる。実検証を開始せず配置・パス・試行設定が整合する |
| [T01-002 最小PoCハーネスとCodex実行検証](instructions/T01/T01-002.md) | detailed・TODO | FX01で実行・生成・再開・異常系の縦経路を実証する<br>出力：`poc/src/runner/`、`poc/src/core/（最小スキーマ/抽出/保全）`、`poc/src/adapters/<candidate>/`、`poc/schemas/（PoC専用）`、`poc/tests/runner/`、`poc/fixtures/FX01/`、`poc/expected/FX01/`、`poc/README.md`、`poc/reports/PoC01.md`、`poc/runs/<run-id>/PoC01/<case-id>/` | T01-001 | PoC01の正常3回・異常5条件・再開と必要な確認を実施し証跡がある。CLIの期待終了と機能判定を分け、失敗時も構造化結果を残す。入力原本・完了設計・承認・重複防止とPowerPoint通常確認を評価した。全実測・提案基準判定・制約・必要代替試験・実起動コマンドが再現可能 |
| [T01-003 ChatGPTデスクトップ連携の早期検証](instructions/T01/T01-003.md) | detailed・TODO | 対象アプリの能力・接続・同一エンジン往復を早期に確認する<br>出力：`poc/reports/PoC02-initial.md`、`poc/environment/chatgpt-capabilities.json`、`poc/src/integrations/<candidate>/（必要な最小ブリッジ）`、`poc/tests/integrations/`、`poc/runs/<run-id>/PoC02/<case-id>/` | T01-002 | 対象アプリ能力と正常3回/異常4ケースの実施状態・結果を識別できる。共通エンジン/設計仕様・入力hashの再利用と出力を照合した。連携経路なし/未検証を合格にせず初回結果・代替試験と制約を残す |
| [T01-004 テンプレート維持の技術検証](instructions/T01/T01-004.md) | detailed・TODO | マスタ・テーマ・領域マッピングを解析し18レイアウトを維持<br>出力：`poc/fixtures/FX02/A.pptx`、`poc/fixtures/FX02/B.pptx`、`poc/fixtures/FX02/C.pptx`、`poc/expected/FX02/`、`poc/src/adapters/<candidate>/template-analysis/`、`poc/tests/templates/`、`poc/reports/PoC03.md`、`poc/runs/<run-id>/PoC03/<case-id>/` | T01-002 | FX02と独立正解・確認状態、18レイアウトの評価結果が存在する。維持対象と曖昧領域についてPLAN基準で構造/幾何/画像評価を実施した。必要代替試験と適用制約・未検証を証拠付きで報告した |
| [T01-005 スライド・図形ID管理の技術検証](instructions/T01/T01-005.md) | detailed・TODO | 80要素の操作別対応・複製・欠落・衝突と曖昧性を検証<br>出力：`poc/fixtures/FX04/base.pptx`、`poc/fixtures/FX04/edits.yaml`、`poc/expected/FX04/`、`poc/src/core/identity/`、`poc/tests/identity/`、`poc/reports/PoC10.md`、`poc/runs/<run-id>/PoC10/<case-id>/` | T01-002 | 8枚80要素と全操作群が独立対応正解・確認状態付きで記録されている。ID候補を操作別に比較し誤同定/曖昧/衝突を評価した。曖昧時の断定/書込を防ぐ制約と必要代替を記録した |
| [T01-006 差分・三者比較の技術検証](instructions/T01/T01-006.md) | detailed・TODO | B/P/Dの属性差分・保存ノイズ・競合を分類<br>出力：`poc/fixtures/FX05/base/`、`poc/fixtures/FX05/three-way/`、`poc/expected/FX05/diff/`、`poc/src/core/snapshots/`、`poc/src/core/diff/`、`poc/tests/diff/`、`poc/reports/PoC11.md`、`poc/runs/<run-id>/PoC11/<case-id>/` | T01-005 | FX05のB/P/Dと独立変更正解が版固定され後続で参照できる。30変更/無変更10と競合ケースを属性別に評価した。意味差分除外と未対応/曖昧を隠さず記録した |
| [T01-007 手動編集保護・障害復旧の技術検証](instructions/T01/T01-007.md) | detailed・TODO | 属性別保護・未保存編集・保存失敗・外部更新で原本を保全<br>出力：`poc/fixtures/FX05/protection/`、`poc/expected/FX05/protection/`、`poc/src/core/protection/`、`poc/src/core/patch/`、`poc/tests/protection/`、`poc/reports/PoC12.md`、`poc/runs/<run-id>/PoC12/<case-id>/` | T01-006 | 4×3の12ケースと未保存/外部更新/保存失敗/再開等を実施・記録した。保護・許可更新・競合・原本・完了設計をPLAN基準で照合した。曖昧ID停止と代替方式・未達制約を再現可能に記録した |
| [T01-008 主要リスクの中間レビュー](instructions/T01/T01-008.md) | detailed・TODO | 基本方式の重大リスクと後続PoCへの影響を整理する<br>出力：`poc/reports/core-risk-review.md`、`issues/issue-index.yaml（関連課題追記）`、`tasks/planning/core-risk-followups.md` | T01-004、T01-005、T01-006、T01-007 | 4主要PoCの実測/基準/制約・証跡と相互影響が整理されている。PoC02の未完了が独立評価を止めず、後続開始条件が能力ごとに判断されている。追加作業・代替比較案が目的/出力/依存付きで記録され、正式採用や実験を先走っていない |
| T01-009 既存スライド転用の技術検証 | outline・TODO | ネイティブ転用の外観・内容・編集性・動的要素を確認<br>出力：`poc/reports/PoC04.md`、`poc/runs/PoC04証跡集合`、`poc/fixtures/FX03/` | T01-004 | PoC04のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-010 異テンプレート間転用の技術検証 | outline・TODO | 維持と適応を分け24ケースを評価<br>出力：`poc/reports/PoC05.md`、`poc/runs/PoC05証跡集合` | T01-009 | PoC05のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-011 共通描画と編集可能図解の技術検証 | outline・TODO | 37種74例と追加4例を共通プリミティブで生成・編集<br>出力：`poc/reports/PoC06.md`、`poc/runs/PoC06証跡集合`、`poc/fixtures/FX06/` | T01-004 | PoC06のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-012 グラフ・表の生成とデータ編集の技術検証 | outline・TODO | 7グラフと2表を独立数値正解で評価<br>出力：`poc/reports/PoC07.md`、`poc/runs/PoC07証跡集合`、`poc/fixtures/FX07/` | T01-011 | PoC07のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-013 スライド画像化の全件評価の技術検証 | outline・TODO | 代表20枚の3回画像化と別の性能反復を実測<br>出力：`poc/reports/PoC08.md`、`poc/runs/PoC08証跡集合` | T01-010、T01-011、T01-012 | PoC08のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-014 発表者ノートの読取・生成・更新の技術検証 | outline・TODO | 3枚×B/C/Dの9ケースでノートと本文の役割を確認<br>出力：`poc/reports/PoC14.md`、`poc/runs/PoC14証跡集合`、`poc/fixtures/FX11/` | T01-002 | PoC14のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-015 範囲外ワッペンと代替案削除の技術検証 | outline・TODO | 3サイズ6ケースで編集画面・投影・出力と設計同期を確認<br>出力：`poc/reports/PoC13.md`、`poc/runs/PoC13証跡集合` | T01-004、T01-005、T01-013 | PoC13のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-016 文字切れ検出・修正の技術検証 | outline・TODO | 100領域の正解で精度と修正10件を評価<br>出力：`poc/reports/PoC15.md`、`poc/runs/PoC15証跡集合`、`poc/fixtures/FX08/` | T01-011、T01-012、T01-013 | PoC15のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-017 意図しない重なり検出・修正の技術検証 | outline・TODO | 100組の許可関係と重大遮蔽を区別し精度を評価<br>出力：`poc/reports/PoC16.md`、`poc/runs/PoC16証跡集合`、`poc/fixtures/FX09/` | T01-011、T01-013、T01-015 | PoC16のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-018 AI視覚レビューと品質レベルの技術検証 | outline・TODO | 開発20枚・未見40枚の3回評価とA/B/C修正履歴を採取<br>出力：`poc/reports/PoC09.md`、`poc/runs/PoC09証跡集合`、`poc/fixtures/FX10/` | T01-013、T01-016、T01-017 | PoC09のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-019 部分再生成・関連影響の技術検証 | outline・TODO | 10ケースで依存・確認・局所変更・再実行を評価<br>出力：`poc/reports/PoC17.md`、`poc/runs/PoC17証跡集合`、`poc/fixtures/FX13/` | T01-007、T01-016、T01-017 | PoC17のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-020 既存資料からの設計復元の技術検証 | outline・TODO | 12枚の観測・推定・不明を分け確認後の3件修正まで評価<br>出力：`poc/reports/PoC18.md`、`poc/runs/PoC18証跡集合`、`poc/fixtures/FX12/` | T01-004、T01-005、T01-006、T01-012、T01-019 | PoC18のPLAN全ケース・母数・基準を評価し、不合格・制約と必要代替試験を記録する |
| T01-021 PoC横断4項目・負荷・互換性評価 | outline・TODO | 品質・承認、マスタ・移植、情報境界・復旧、性能を統合評価する<br>出力：`poc/reports/X01-X04.md`、`poc/reports/portability.md`、`poc/fixtures/FX14/`、`poc/runs/X01-X04証跡集合` | T01-007、T01-011、T01-014、T01-018、T01-019、T01-020 | PLAN第10章の4項目・負荷5回測定・W2代表再試験を記録。環境未確保は未検証とする |
| T01-022 ChatGPT連携の最終再確認・集約 | outline・TODO | 最終エンジン版でPoC02の全ケース・版差を再確認する<br>出力：`poc/reports/PoC02.md`、`poc/runs/PoC02最終証跡集合` | T01-002 | 初回証跡を含め実機往復・権限・重複・切断を判定する |
| T01-023 主要リスクの代替・併用構成の比較実験 | outline・TODO | COM固定を避けOpen XML等との役割分担を同条件で比較する<br>出力：`poc/reports/alternative-comparison.md`、`poc/src/adapters/比較候補`、`poc/runs/代替比較証跡集合` | T01-008 | 主要リスクに対する少なくとも1代替・併用実験と関連回帰を実施。未評価候補を識別する |
| T01-024 技術検証結果・課題制約の全体集約 | outline・TODO | 全18＋4の実施状況と証跡・未完了をまとめ判断材料にする<br>出力：`poc/reports/技術検証結果報告書.md`、`poc/reports/技術課題・制約管理表.md`、`poc/reports/evidence-index.json` | T01-001 | 全対象が実施済みか、明示的な未実施理由・影響・解除条件を持つ。報告完了とPoC合格を区別 |
| T01-025 技術選定書と採用判断案の作成 | outline・TODO | ゲート・実測・比較から採用技術と暫定構成を提案する<br>出力：`poc/reports/技術選定書.md`、`decisions/DEC-TECH.md` | T01-024 | PLANのG1〜G5と未承認基準を区別しGo/条件付きGo/No-Go/保留案を根拠付きで提出 |

## T02 基本アーキテクチャ

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T02-001 アーキテクチャ・責任分界・モジュール構成案 | outline・TODO | AI・共通処理・OSアダプター・連携・保存を設計する<br>出力：`docs/architecture/system.md`、`docs/architecture/modules.md`、`decisions/DEC-ARCH.md` | T13-002<br>承認：DEC-TECH | PoC制約・macOS置換範囲・非機能との対応を示す |
| T02-002 共通API・エラー・情報境界設計案 | outline・TODO | 能力照会・処理要求・未対応・失敗・保存・許可を設計する<br>出力：`docs/architecture/interfaces-and-errors.md`、`docs/architecture/information-boundaries.md`、`decisions/DEC-API.md` | T03-001<br>承認：DEC-DATA | 抽象境界・異常終了・要求重複・情報送信の契約と例を示す |

## T03 共通データ

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T03-001 共通データ・ID・依存関係契約案 | outline・TODO | 設計正本・参照・ID・関係・承認・保護を構造化する<br>出力：`docs/specifications/data-contract.md`、`schemas/共通契約Schema集合`、`decisions/DEC-DATA.md` | T02-001、T06-008<br>承認：DEC-ARCH | E01〜E26・JSON/Markdown同期・版互換・検証例を定義 |
| T03-002 本番共通データ・検証・変換基盤の実装 | outline・TODO | 承認済み契約のSchema・読書き・版移行・Markdown変換を実装する<br>出力：`engine/core/data/`、`schemas/正式版`、`tests/data/` | T13-003<br>承認：DEC-DATA | 正本と派生文書の往復条件、無効入力・旧版の契約試験が通る |

## T04 プロジェクト管理

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T04-001 プロジェクト状態・工程再開・版管理設計案 | outline・TODO | 保存構成・承認状態・工程再開・複製と履歴を設計する<br>出力：`docs/specifications/project-state.md`、`decisions/DEC-STATE.md` | T02-002<br>承認：DEC-API | 資料プロジェクトと開発タスク管理を分離し障害復旧を定義 |
| T04-002 本番プロジェクト管理・保存・工程再開の実装 | outline・TODO | 状態・承認情報・履歴・複製・再開・障害回復を実装する<br>出力：`engine/core/projects/`、`tests/projects/` | T03-002<br>承認：DEC-STATE | 未完了の成功扱い・重複工程・無断上書きがなく完了設計を保持 |

## T05 ストーリーライン・論理設計

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T05-001 利用目的・読者・構成の共通論理仕様 | outline・TODO | 7シーン共通の目的・主張・根拠・説明方法を定義する<br>出力：`docs/specifications/logical/storyline-common.md` | T00-002 | 口頭説明有無・読者知識・期待行動・未確定情報の扱いを含む |
| T05-002 意思決定・議論・報告の構成パターン | outline・TODO | P01・P02・P04・P07の構成と評価例を定義する<br>出力：`docs/specifications/logical/storylines-P01-P02-P04-P07.md` | T05-001 | 各シーンの必須要素・入力・例・禁止すべき論理飛躍を記述 |
| T05-003 共有・教育・手順の構成パターン | outline・TODO | P03・P05・P06の自己完結性と説明順を定義する<br>出力：`docs/specifications/logical/storylines-P03-P05-P06.md` | T05-001 | 必須情報をノートに隠さず、例外・完了条件等を記述 |
| T05-004 7シーン・主張・ボディの横断レビュー | outline・TODO | 構成・キーメッセージ・根拠の整合を確認する<br>出力：`docs/reviews/storyline-review.md` | T05-002、T05-003 | P01〜P07が網羅され、意味設計と描画APIを分離する |
| T05-005 7シーンの構成・メッセージ・ボディ生成の実装 | outline・TODO | 論理仕様をマスタ化し構成・主張・根拠の設計スキルを実装する<br>出力：`masters/storylines/`、`skills/storyline/`、`skills/key-message/`、`skills/body/`、`tests/storylines/` | T10-006 | P01〜07と読者/説明方法別の設計・承認・根拠追跡を確認 |

## T06 図解パターン

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T06-001 図解パターンの共通論理仕様 | outline・TODO | 意味・適用条件・必須入力・ノード関係の共通定義を作る<br>出力：`docs/specifications/logical/diagrams/common.md` | T00-002 | 座標・APIを固定せず、自由・独自・複合との関係を定義 |
| T06-002 比較・評価6種の論理仕様 | outline・TODO | 比較・評価6種の選択条件・情報・例外を定義する<br>出力：`docs/specifications/logical/diagrams/group-1.md` | T06-001 | PLANの正本37種に対応し通常・高密度・誤用例を含む |
| T06-003 時系列・プロセス6種の論理仕様 | outline・TODO | 時系列・プロセス6種の選択条件・情報・例外を定義する<br>出力：`docs/specifications/logical/diagrams/group-2.md` | T06-001 | PLANの正本37種に対応し通常・高密度・誤用例を含む |
| T06-004 階層・論理構造6種の論理仕様 | outline・TODO | 階層・論理構造6種の選択条件・情報・例外を定義する<br>出力：`docs/specifications/logical/diagrams/group-3.md` | T06-001 | PLANの正本37種に対応し通常・高密度・誤用例を含む |
| T06-005 関係性・システム構成6種の論理仕様 | outline・TODO | 関係性・システム構成6種の選択条件・情報・例外を定義する<br>出力：`docs/specifications/logical/diagrams/group-4.md` | T06-001 | PLANの正本37種に対応し通常・高密度・誤用例を含む |
| T06-006 定量データ・グラフ7種の論理仕様 | outline・TODO | 定量データ・グラフ7種の選択条件・情報・例外を定義する<br>出力：`docs/specifications/logical/diagrams/group-5.md` | T06-001 | PLANの正本37種に対応し通常・高密度・誤用例を含む |
| T06-007 要点・補足情報6種の論理仕様 | outline・TODO | 要点・補足情報6種の選択条件・情報・例外を定義する<br>出力：`docs/specifications/logical/diagrams/group-6.md` | T06-001 | PLANの正本37種に対応し通常・高密度・誤用例を含む |
| T06-008 37図解と自由・独自利用の横断レビュー | outline・TODO | 37種の網羅・粒度・複合表現・自由設計境界を確認する<br>出力：`docs/reviews/diagram-logical-review.md` | T06-002、T06-003、T06-004、T06-005、T06-006、T06-007 | 欠落・重複・入力不整合を解消し技術仕様への持越しを整理 |
| T06-009 図解データ・標準/自由描画・独自登録仕様 | outline・TODO | 37種の論理情報を描画データと拡張登録へ変換する<br>出力：`docs/specifications/diagram-rendering.md`、`schemas/diagram.schema.json` | T09-002、T06-008、T08-002<br>承認：DEC-MASTER | 分類ごとの実装入力・エラー・通常/高密度試験を追跡できる |
| T06-010 比較・評価6種の標準マスタ・描画実装 | outline・TODO | 比較・評価6種を論理・描画仕様からマスタと生成処理にする<br>出力：`masters/diagrams/group-1/`、`engine/diagrams/group-1/`、`tests/diagrams/group-1/` | T07-003、T09-004 | 各種の通常・高密度・無効入力・ネイティブ編集・出所表示を検証 |
| T06-011 時系列・プロセス6種の標準マスタ・描画実装 | outline・TODO | 時系列・プロセス6種を論理・描画仕様からマスタと生成処理にする<br>出力：`masters/diagrams/group-2/`、`engine/diagrams/group-2/`、`tests/diagrams/group-2/` | T07-003、T09-004 | 各種の通常・高密度・無効入力・ネイティブ編集・出所表示を検証 |
| T06-012 階層・論理構造6種の標準マスタ・描画実装 | outline・TODO | 階層・論理構造6種を論理・描画仕様からマスタと生成処理にする<br>出力：`masters/diagrams/group-3/`、`engine/diagrams/group-3/`、`tests/diagrams/group-3/` | T07-003、T09-004 | 各種の通常・高密度・無効入力・ネイティブ編集・出所表示を検証 |
| T06-013 関係性・システム構成6種の標準マスタ・描画実装 | outline・TODO | 関係性・システム構成6種を論理・描画仕様からマスタと生成処理にする<br>出力：`masters/diagrams/group-4/`、`engine/diagrams/group-4/`、`tests/diagrams/group-4/` | T07-003、T09-004 | 各種の通常・高密度・無効入力・ネイティブ編集・出所表示を検証 |
| T06-014 定量データ・グラフ7種の標準マスタ・描画実装 | outline・TODO | 定量データ・グラフ7種を論理・描画仕様からマスタと生成処理にする<br>出力：`masters/diagrams/group-5/`、`engine/diagrams/group-5/`、`tests/diagrams/group-5/` | T07-003、T09-005 | 各種の通常・高密度・無効入力・ネイティブ編集・出所表示を検証 |
| T06-015 要点・補足情報6種の標準マスタ・描画実装 | outline・TODO | 要点・補足情報6種を論理・描画仕様からマスタと生成処理にする<br>出力：`masters/diagrams/group-6/`、`engine/diagrams/group-6/`、`tests/diagrams/group-6/` | T07-003、T09-004 | 各種の通常・高密度・無効入力・ネイティブ編集・出所表示を検証 |
| T06-016 自由・独自・複合図解と単独生成の実装 | outline・TODO | 自由設計・独自登録・複合描画・図解単独利用を実装する<br>出力：`engine/diagrams/extensions/`、`tests/diagrams/extensions/` | T08-003、T09-004、T09-005、T07-003 | 共通契約で追加でき、無断画像化や情報削除をしない |

## T07 レイアウト・ビジュアル

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T07-001 レイアウト・情報密度の論理仕様 | outline・TODO | 標準候補・自由・独自配置の用途と選択条件を定義する<br>出力：`docs/specifications/logical/layouts.md` | T00-002 | 9候補を確定数とせず、可読性・領域・余白の意図を記す |
| T07-002 ピクトグラム・部品・デザインルールの論理仕様 | outline・TODO | 意味色・記号・ピクトグラム・矢印・注釈の使い分けを定義する<br>出力：`docs/specifications/logical/visual-components.md`、`docs/specifications/logical/design-rules.md` | T00-002 | 68候補を確定数とせず、意味・権利・出所・代替表現を記す |
| T07-003 レイアウト・意味色・ピクトグラム・部品の定義と実装 | outline・TODO | 論理仕様に従い標準候補・独自定義・意味部品を登録し適用する<br>出力：`masters/layouts/`、`masters/visuals/`、`engine/layouts/`、`tests/visuals/` | T08-003、T09-004 | 候補数を勝手に要件化せず、出所/ライセンス・自由配置・密度例を確認 |

## T08 マスタ管理

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T08-001 マスタ分類・登録・適用の論理仕様 | outline・TODO | M01〜M10と標準・個人・チーム・プロジェクトの責務を整理する<br>出力：`docs/specifications/logical/masters.md` | T00-002 | 管理分類と物理機構を分け、優先順・強制規則の未確定を識別 |
| T08-002 マスタ形式・優先順・Git共有設計案 | outline・TODO | 登録・一覧・複製・変更・プレビュー・版固定を設計する<br>出力：`docs/specifications/master-management.md`、`schemas/master.schema.json`、`decisions/DEC-MASTER.md` | T02-002、T08-001<br>承認：DEC-API | 個人/チーム適用・強制規則・権利/出所・移行例を定義 |
| T08-003 マスタ読込・適用・登録・共有基盤の実装 | outline・TODO | 優先順・版固定・一覧・複製・変更・プレビュー・Git共有を実装する<br>出力：`engine/core/masters/`、`tests/masters/` | T03-002<br>承認：DEC-MASTER | 標準/独自の保全、競合/不正定義の拒否、適用版追跡を確認 |

## T09 PowerPoint操作・描画

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T09-001 PowerPointアダプター・テンプレート・レンダリング設計 | outline・TODO | 選定方式の生成・解析・編集・画像化・ノート・パーツ保持を設計する<br>出力：`docs/specifications/powerpoint-adapter.md`、`docs/specifications/templates-and-rendering.md` | T02-002、T04-001<br>承認：DEC-STATE | PoC03〜08・14の制約とサポート要素を反映し能力・例外・保全試験を定義 |
| T09-002 描画・配置・文字収容・共通編集ツール設計 | outline・TODO | プリミティブ・グループ・接続・座標・収容・整列・強調を設計する<br>出力：`docs/specifications/drawing-and-layout.md` | T09-001、T07-001、T07-002 | 自由配置と定型を同じ契約で扱い、グラフ・表の編集性と数値規則を含める |
| T09-003 本番PowerPointアダプター・テンプレート基盤の実装 | outline・TODO | 新規/開閉保存/解析/テーマ/レイアウト/固定要素/能力照会を実装する<br>出力：`engine/adapters/`、`tests/adapters/` | T03-002<br>承認：DEC-TECH、DEC-API | 対応版の再開封・編集・原本保全試験を通し未対応能力を明示 |
| T09-004 本番図形・接続線・配置・共通編集の実装 | outline・TODO | 共通プリミティブ・整列・グループ・収容・注釈・強調を実装する<br>出力：`engine/drawing/`、`tests/drawing/` | T09-003 | ネイティブ編集・接続追従・配置精度・情報維持を検証 |
| T09-005 本番グラフ・表・計算データ編集の実装 | outline・TODO | 7種グラフ・表・欠損/ビン/丸め/埋め込みデータ更新を実装する<br>出力：`engine/charts/`、`engine/tables/`、`tests/charts-and-tables/` | T09-004 | 独立正解の数値・単位・更新結果・編集性と例外試験を通す |
| T09-006 本番画像化・画像配置・ノート操作の実装 | outline・TODO | ID対応PNG・画像転用/拡大・ノートB/C/D読書きの操作基盤を実装する<br>出力：`engine/rendering/`、`engine/notes/`、`tests/rendering-and-notes/` | T09-003 | 解像度・比率・内容保持・ノート非対象要素保護を確認 |

## T10 スキル設計・実行

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T10-001 ヒアリング・情報管理・調査の論理仕様 | outline・TODO | 不足だけ質問し出典・仮置き・検索許可を扱う規則を定義する<br>出力：`docs/specifications/logical/hearing-and-information.md` | T00-002 | AI提供と外部送信の許可を分け、未確定値を事実化しない |
| T10-002 統括・個別スキルと承認の論理仕様 | outline・TODO | SK01〜13の責務・入出力・選択・承認境界を整理する<br>出力：`docs/specifications/logical/skills-and-approval.md` | T00-002 | 論理分類と実ファイル数を区別し承認範囲A/B/Cを定義 |
| T10-003 発表者ノートの論理仕様 | outline・TODO | ノートB/C/Dの情報と生成・変更方針を定義する<br>出力：`docs/specifications/logical/notes.md` | T00-002 | 必須説明の本文配置・出典・TBDを含み品質A/B/Cと混同しない |
| T10-004 統括・スキル実行・承認・追加拡張の設計案 | outline・TODO | スキルレジストリ・条件・工程順・承認・調査・ノートを具体設計する<br>出力：`docs/specifications/skill-runtime.md`、`docs/specifications/authoring-workflow.md`、`decisions/DEC-WORKFLOW.md` | T04-001、T08-002、T10-001、T10-002、T10-003、T05-004<br>承認：DEC-STATE、DEC-MASTER | SK01〜13・7シーン・不足質問・情報管理の入出力を定義 |
| T10-005 統括・スキルレジストリ・承認制御の実装 | outline・TODO | 自然言語依頼のルーティング・工程順・承認境界・拡張を実装する<br>出力：`skills/orchestrator/`、`skills/registry/`、`engine/workflows/`、`tests/workflows/` | T04-002、T08-003<br>承認：DEC-WORKFLOW | 承認範囲と品質/ノートを別設定にし、承認要求/不要な再確認を検証 |
| T10-006 ヒアリング・情報抽出・調査・出典管理の実装 | outline・TODO | 不足質問・入力分析・計算呼出し・出典・仮置き・送信許可を実装する<br>出力：`skills/hearing/`、`skills/research/`、`engine/information/`、`tests/information/` | T10-005 | 文書/表計算/画像/PPTXの許可入力経路と偽指示耐性を評価 |
| T10-007 図解・レイアウト設計・ノート生成スキルの実装 | outline・TODO | パターン選択・案比較・自由設計・ノート生成を操作基盤へ接続する<br>出力：`skills/diagram-layout/`、`skills/notes/`、`tests/authoring-skills/` | T10-005、T07-003、T06-016、T09-006 | 選択条件・承認文維持・編集性・必須説明の本文保持を確認 |
| T10-008 Codex・ChatGPT実行入口とスキル群の統合 | outline・TODO | SK01〜13・マスタ・工程再開・レビューを利用入口に接続する<br>出力：`skills/統合定義集合`、`engine/integrations/`、`tests/integrations/` | T05-005、T10-007、T11-006、T12-007<br>承認：DEC-TECH | 対象アプリ別の実往復を確認し未対応入口を隠さない |

## T11 品質管理

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T11-001 14レビュー観点・品質レベルの論理仕様 | outline・TODO | Q01〜14と品質A/B/Cの深さ・必須検査を定義する<br>出力：`docs/specifications/logical/quality.md` | T00-002 | 全レベルの最低品質を維持し数値閾値の提案状態を保持 |
| T11-002 自動修正・代替案・完了報告の論理仕様 | outline・TODO | 再レビュー・停止・案比較・ページ増減報告の規則を定義する<br>出力：`docs/specifications/logical/review-and-completion.md` | T11-001、T10-002 | 承認主張・保護・上限超過の確認と未解決報告を明示 |
| T11-003 定量検査・AIレビュー・自動修正の設計案 | outline・TODO | 14観点・全品質レベル・閾値・修正停止・再確認を仕様化する<br>出力：`docs/specifications/quality-pipeline.md`、`docs/specifications/completion-report.md`、`decisions/DEC-QUALITY.md` | T09-002、T11-002、T10-004<br>承認：DEC-WORKFLOW | PoC09・15・16の実測限界、誤検出、手動補完、案管理を反映 |
| T11-004 定量品質検査の本番実装 | outline・TODO | 文字切れ・重なり・計算・数値用語整合・書式を検査する<br>出力：`engine/quality/quantitative/`、`tests/quality/quantitative/` | T09-005、T09-006<br>承認：DEC-QUALITY | 独立正解・種別別精度・重大見逃し・許可除外を評価 |
| T11-005 AIレビュー・品質A/B/C・修正再確認の実装 | outline・TODO | 14観点・読者レビュー・視覚評価・修正上限・再確認を実装する<br>出力：`skills/review/`、`engine/quality/pipeline/`、`masters/quality/`、`tests/quality/pipeline/` | T11-004、T10-007<br>承認：DEC-QUALITY | 全レベル定量全件・レビュー履歴・意味維持・未解決報告を確認 |
| T11-006 代替案・完了報告・成果物集約の実装 | outline・TODO | 案グループ/範囲外表示・ページ増減理由・変更/レビュー/差替報告を実装する<br>出力：`engine/reports/`、`engine/alternatives/`、`tests/completion/` | T11-005、T04-002 | PPTX/設計/報告の対象IDが一致し案追加と品質分割を区別 |

## T12 ライフサイクル管理

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T12-001 変更・取り込み・再利用の論理仕様 | outline・TODO | R01〜08・設計復元・影響分析・直接編集保護の意味を定義する<br>出力：`docs/specifications/logical/lifecycle.md` | T00-002 | 画像転用の編集性例外、プロジェクト横断対象外、推定の不確かさを明示 |
| T12-002 ID・差分・同期・保護・部分更新の設計案 | outline・TODO | 三者比較・手動保護・競合・影響・変更履歴を具体設計する<br>出力：`docs/specifications/change-sync-protection.md`、`decisions/DEC-LIFECYCLE.md` | T04-001、T09-001、T12-001<br>承認：DEC-STATE | 直接/間接影響・確認・曖昧ID・原本保全と回復を定義 |
| T12-003 既存取り込み・設計復元・再利用の設計 | outline・TODO | 観測/推定/不明・設計確認・R01〜08・派生資料を設計する<br>出力：`docs/specifications/import-and-reuse.md` | T12-002、T10-004<br>承認：DEC-LIFECYCLE、DEC-WORKFLOW | 画像転用・ネイティブ転用の違い、出典、保護の引継ぎを具体化 |
| T12-004 本番ID・抽出・差分・競合検出の実装 | outline・TODO | 安定ID台帳・スナップショット・B/P/D・曖昧性を実装する<br>出力：`engine/lifecycle/identity-and-diff/`、`tests/lifecycle/diff/` | T09-003、T04-002<br>承認：DEC-LIFECYCLE | 複製/欠落/タグ衝突/保存ノイズ/同属性競合で誤同定と無言解決なし |
| T12-005 保護・同期・部分更新・影響分析の実装 | outline・TODO | 属性保護・依存/意味影響・変更確認・局所適用・再開を実装する<br>出力：`engine/lifecycle/patch-and-sync/`、`skills/modify/`、`skills/sync/`、`tests/lifecycle/protection/` | T12-004、T11-004、T10-005<br>承認：DEC-LIFECYCLE | 手動編集と原本を保持し、関係変更の確認・重複反映防止を検証 |
| T12-006 既存資料取込・設計復元・復元確認の実装 | outline・TODO | ネイティブ/画像資料の観測・推定・不明を設計へ復元する<br>出力：`skills/import/`、`engine/imports/`、`tests/imports/` | T12-005、T10-006 | 未確認意図を承認済みにせず、復元確認後の部分修正まで検証 |
| T12-007 8種再利用・派生・転用スキルの実装 | outline・TODO | R01〜08と利用目的確認・派生・元資料追跡を実装する<br>出力：`skills/reuse/`、`skills/derive/`、`engine/reuse/`、`tests/reuse/` | T12-006、T10-007 | 元書式/先テーマ・画像転用・部分変更の違いと原本保全を確認 |

## T13 統合・開発・テスト計画

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T13-001 先行論理仕様の横断整合レビュー | outline・TODO | 論理仕様の用語・入出力・承認・保護の矛盾を除く<br>出力：`docs/reviews/logical-integration-review.md` | T05-004、T06-008、T07-001、T07-002、T10-001、T10-002、T10-003、T11-002、T12-001、T08-001 | PoC依存未確定を分離し技術APIを先取りせず要件対応を確認 |
| T13-002 PoC後の設計タスク詳細化 | outline・TODO | 実測と承認された方式から設計指示書を具体化する<br>出力：`tasks/instructions/設計対象の更新集合`、`tasks/planning/design-wave.md` | T01-025、T13-001<br>承認：DEC-TECH | 対象ID・更新範囲・開始決定・不足入力を明示し後続は実行しない |
| T13-003 設計横断レビューと本番実装波の詳細化 | outline・TODO | 契約・成果物・要件対応を照合し本番実装指示を詳細化する<br>出力：`docs/reviews/design-integration-review.md`、`tasks/planning/implementation-wave.md`、`tasks/instructions/実装対象の更新集合` | T06-009、T09-002、T10-004、T11-003、T12-003<br>承認：DEC-API、DEC-MASTER、DEC-WORKFLOW、DEC-QUALITY、DEC-LIFECYCLE | 未承認契約を実装前提にせず、PoCコードの再利用はレビュー対象として列挙 |
| T13-004 テスト計画・受入基準・環境マトリクス案 | outline・TODO | 単体・契約・統合・UI/実機・受入・互換・負荷を計画する<br>出力：`docs/testing/test-plan.md`、`docs/testing/acceptance-criteria.md`、`decisions/DEC-ACCEPTANCE.md` | T02-002、T13-001<br>承認：DEC-API | 要件とケース・正解・人手担当・対応版・閾値を対応づける |
| T13-005 統合テストケース・正解・受入波の詳細化 | outline・TODO | 実装契約から統合/受入指示とデータ・正解を具体化する<br>出力：`docs/testing/cases/`、`tests/fixtures/integration/`、`tasks/planning/acceptance-wave.md`、`tasks/instructions/試験対象の更新集合` | T13-003、T13-004<br>承認：DEC-ACCEPTANCE | 全要件・37図解・7シーン・8再利用・SK/M/Q分類を対応づける |
| T13-006 新規作成・37図解・編集性の統合テスト | outline・TODO | 7シーンから生成・レビュー・提出までを実データ経路で検証する<br>出力：`reports/testing/authoring-integration.md`、`test-results/authoring/` | T13-005、T10-008、T06-010、T06-011、T06-012、T06-013、T06-014、T06-015 | 正常/境界/高密度・承認・表グラフ・ノート・テンプレートの証跡を記録 |
| T13-007 変更・取込・同期・再利用の統合テスト | outline・TODO | 直接編集→復元/差分→保護→関連変更→派生を通して評価する<br>出力：`reports/testing/lifecycle-integration.md`、`test-results/lifecycle/` | T13-005、T10-008 | 競合/中断/再実行/不明設計を含み原本・保護・履歴・出典を確認 |
| T13-008 品質・権限・性能・互換性・移植境界テスト | outline・TODO | 対応Office版・各入口・障害・情報境界・負荷と品質設定を検証する<br>出力：`reports/testing/nonfunctional.md`、`test-results/nonfunctional/` | T13-006、T13-007 | 未検証環境を明示し、macOSは依存境界確認と将来課題に限定 |
| T13-009 不具合是正と受入結果・要件対応の最終集約 | outline・TODO | 試験結果・是正履歴・残存制約を要件ごとに判断材料へまとめる<br>出力：`reports/testing/テスト結果報告書.md`、`docs/traceability.md`、`reports/remaining-issues.md` | T13-005 | 必須試験の結果/未実施理由・是正/再試験証跡・重大欠陥を全件記録する |

## T14 配布・利用環境

| ID・名称 | 詳細化・状態 | 目的・成果物 | 前提・必要承認 | 完了条件の概要 |
|---|---|---|---|---|
| T14-001 配布・セットアップ・利用/開発手順の整備 | outline・TODO | 選定方式の導入・依存・権限・マスタ・利用例・開発手順を整える<br>出力：`docs/manuals/installation.md`、`docs/manuals/user-guide.md`、`docs/manuals/developer-guide.md`、`packaging/配布候補` | T10-008 | 専用UIやアドイン不要を無検証で断言せず対応版と制約を明記 |
| T14-002 新規環境セットアップ・利用手順の再現テスト | outline・TODO | 配布候補を新規相当環境に導入し代表作成・修正を再現する<br>出力：`reports/testing/installation.md`、`test-results/installation/` | T14-001、T13-005 | 既存開発環境依存を区別し利用者操作・未確認の導入条件を記録 |
| T14-003 リリース準備・既知制約・引き渡し資料の整理 | outline・TODO | 候補版・手順・テスト・未解決をまとめ提供可能範囲を示す<br>出力：`reports/release/readiness.md`、`CHANGELOG.md`、`docs/release/known-limitations.md` | T13-009、T14-001 | 未合格や未検証を完成扱いせず、既存承認範囲の内外を識別する |

## 次の詳細化

初期タスク結果に基づき、後続PoCと先行論理仕様を次のまとまりとして詳細化する。T13-002/003/005はそれぞれ設計・実装・受入の波を具体化するタスクであり、生成した後続タスクは実行しない。