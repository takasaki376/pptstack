# 取得済み要件と確定状態

2026-12-07／T00-006更新（初期整理T00-002）。[requirements.yaml](requirements.yaml)が正本。本書はbuild-requirements.mjsで生成する。

現在の開発指針は[段階ロードマップ](../planning/development-roadmap.md)とCR01〜19。旧原文のMVP表記は履歴として保持し、全件をv1必須とはしない。

取得済み範囲の整理。原統合回答・PLANの記録を新規明示承認とみなさない。技術採用・設計・機能検証は未実施。

F/NF/P/R/Q/M/SK/Dは原資料ID。local_keyは本整理だけの識別子でBR/Eの代替ではない。

F16末尾・BR全原文・E詳細・NF元詳細は未収録。[不足と解決時点](open-items.md)を参照する。

## 取得範囲と件数

大分類38（F16＋NF22）。F下位129行（末尾1行切断）、P7、R8、Q14、M10、SK13、仮置きD7、図解37（6分類）。

F下位129行のうち完結128行・F16-09は切断。F13はR01〜R08で記述され、F13-xxを新規付番しない。

M/SKは分類案。件数の一致は原会話全文の網羅・受入完了・正式承認を意味しない。

## 入力の版追跡

- [docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)：SHA-256 `0392402f7d0477245f94ddcf8244bdf9c334bac3262376cc258de0b14ed93199`、42453 bytes
- [docs/sources/開発引き継ぎ依頼_提供原文.md](../../docs/sources/開発引き継ぎ依頼_提供原文.md)：SHA-256 `e4cf0d93e59a3314285fdc69104b432479f26591adc2d66bd5150d7d7302954a`、39793 bytes
- [docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)：SHA-256 `5e7f0a25a7865e6ec78074c46f3b0ae68eb5de7a39cd25f1c548ddf86d5cbd24`、61636 bytes
- [docs/planning/session-agreements.md](../../docs/planning/session-agreements.md)：SHA-256 `7db612c531494432a1b6739b2cb2e2e817c583ed73b05033ea6e8eda7800690d`、1237 bytes
- [docs/planning/source-notes.md](../../docs/planning/source-notes.md)：SHA-256 `9ba5c939f1cb4431761f3fd36121ff28e181bf0fec37a26334a34d7de220b4fc`、1904 bytes
- [docs/requirements/direction-changes.json](../../docs/requirements/direction-changes.json)：SHA-256 `50b7fcd7db86514945212769980de502096dc0811665ac235515fd24437f9dd2`、20622 bytes
- [docs/sources/development-direction-change-2026-12-07.md](../../docs/sources/development-direction-change-2026-12-07.md)：SHA-256 `6e24842658c8c485b238bb005163b67a21b567568e58b3694ff3deeaf95e4653`、42633 bytes
- [docs/sources/manifest.yaml](../../docs/sources/manifest.yaml)：SHA-256 `60ef69fddbe14f8a4f1e57d3501d76c2a6f572c776f3b6e661657b59b1119f41`、16745 bytes
- [docs/planning/task-management-policy.md](../../docs/planning/task-management-policy.md)：SHA-256 `33094e4fd6e4b9cb615224c876ad28ffbf63bd600c061f5224ad233cd10f9fe4`、26106 bytes
- [tasks/results/T00-001/attempt-001.md](../../tasks/results/T00-001/attempt-001.md)：SHA-256 `bba366e92b14c181e3578bce23fb65a896bbc8b78e7741877bc4f78f0311a421`、5768 bytes

## CR（19件）

### CR01 OS対応

Windows＋PowerPointをMVPとしmacOSを将来対象に保持。生成・編集・解析・レンダリング・ファイル操作のOS境界を分離する。macOS実装は現PoC/v1必須外。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T02-001、T09-001、T01-028

出所：[docs/sources/development-direction-change-2026-12-07.md:23-57](../../docs/sources/development-direction-change-2026-12-07.md) §2

関連ID：F01、NF22

### CR02 AI環境

Codex初期対応、ChatGPT Desktop既存方針維持。Claude Code/Desktop、Cursor、Devin Desktopは将来候補。能力・権限・接続は各環境で独立検証し共通エンジンを再利用する。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T02-001、T10-008、T01-029

出所：[docs/sources/development-direction-change-2026-12-07.md:58-102](../../docs/sources/development-direction-change-2026-12-07.md) §3

関連ID：F15

### CR03 段階的MVP

v1は比較・評価中心のディスカッションペーパーを編集可能PowerPointまで一貫作成。既存要件を削除せずv2/v3以降へ段階化。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T05-006、T13-010、T14-004

出所：[docs/sources/development-direction-change-2026-12-07.md:103-243](../../docs/sources/development-direction-change-2026-12-07.md) §4

関連ID：F04、F16

### CR04 v1候補

ST01〜07、図解5〜10種（現10候補）、レイアウト6候補を優先。件数・具体的採用範囲は未確定。表紙・目次・章扉は別枠。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T05-006、T06-017、T07-001

出所：[docs/sources/development-direction-change-2026-12-07.md:103-243](../../docs/sources/development-direction-change-2026-12-07.md) §4

関連ID：F04、F07、F08

### CR05 ハイブリッド設計

定義済みパターン優先、適合しなければAI自由設計を共通設計データへ変換し共通描画・品質検査を適用。表現不能は代替または理由報告。毎回任意描画コード生成を基本としない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T06-001、T06-009、T06-016

出所：[docs/sources/development-direction-change-2026-12-07.md:103-243](../../docs/sources/development-direction-change-2026-12-07.md) §4

関連ID：F07、F10

### CR06 論理仕様の粒度

対象数を絞り製品同等の論理仕様を検討。機能実装と個別パターンの成熟度を分離。L0〜L3は暫定分類で正式契約ではない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T08-001、T08-002、T05-006

出所：[docs/sources/development-direction-change-2026-12-07.md:103-243](../../docs/sources/development-direction-change-2026-12-07.md) §4

関連ID：F14

### CR07 マスタ拡張

M01〜M17は今回の仮分類。既存M01〜10を改番せず対応表と関係性、共通定義、必要部分読込、標準/個人/チーム/プロジェクト、版・成熟度・独自追加を整理する。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T08-001、T08-002、T08-003

出所：[docs/sources/development-direction-change-2026-12-07.md:244-277](../../docs/sources/development-direction-change-2026-12-07.md) §5

関連ID：F14

### CR08 候補規模

利用7、ストーリー18程度、図解81以上、目的16、論点20、分析64、レイアウト21程度、構成要素28、部品48以上、ピクト68程度、表技法18、表ツール24、グラフツール20以上、複合12、文章24、イラスト28。重複・粒度未整理でv1件数ではない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T08-001、T06-008、T07-002

出所：[docs/sources/development-direction-change-2026-12-07.md:278-320](../../docs/sources/development-direction-change-2026-12-07.md) §6

関連ID：F07、F08、F14

### CR09 表現技法

基本図解と再利用可能な技法を分離。適用/非適用、入力、判断・分岐、自由設計、品質・拡張の検討タスクを設ける。目標線・逆転点・予実区別・セル/行列強調・変更強調等を候補とする。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T07-004、T09-002、T06-017

出所：[docs/sources/development-direction-change-2026-12-07.md:321-351](../../docs/sources/development-direction-change-2026-12-07.md) §7

関連ID：F07、F08、F10

### CR10 ディスカッション論理仕様

UC01〜06、上位15原則・個別53判断基準の仮定義、25検討対象と14共通定義項目を計画へ反映。53基準の本文は添付にないため補作しない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T05-006、T10-001

出所：[docs/sources/development-direction-change-2026-12-07.md:352-437](../../docs/sources/development-direction-change-2026-12-07.md) §8

関連ID：F04、F05、F06

### CR11 Marp構成確認

共通データから簡易Marp Markdownを生成。構成/主張/必要ボディを確認し安定ID・承認を対応。直接PowerPoint生成も可能でMarpを常時強制しない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T10-009、T01-026、T10-010

出所：[docs/sources/development-direction-change-2026-12-07.md:438-499](../../docs/sources/development-direction-change-2026-12-07.md) §9

関連ID：F03、F04、F05

### CR12 Marpのみ完了・再開

構成Markdown、Marp Markdown、Marp由来HTML/PDFでの終了と、保存データから後日PowerPoint生成を再開するモードを検討。Markdown手編集の同期・衝突は未確定。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T10-009、T10-010、T04-001

出所：[docs/sources/development-direction-change-2026-12-07.md:438-499](../../docs/sources/development-direction-change-2026-12-07.md) §9

関連ID：F03、F11

### CR13 HTML視覚確認

必要時に対象/複数スライド・複数案の自己完結単一HTMLを出力。スライドID/案ID/変更理由/特徴/長短/推奨を本体と分離し、自然言語で選択。外部送信不要が基本、専用UI/承認ボタン必須外。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T09-007、T01-027、T09-008

出所：[docs/sources/development-direction-change-2026-12-07.md:500-605](../../docs/sources/development-direction-change-2026-12-07.md) §10

関連ID：F08、F09

### CR14 共通設計データ

資料/スライド論理・詳細描画・図解・レイアウト・技法・安定ID/案ID・承認・依存・履歴を共通の正本とし各形式を派生出力。Marp/HTMLからの直接PPT変換は基本方式にしない。物理構成・言語・APIは未選定。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T02-001、T03-001、T09-007、T10-009

出所：[docs/sources/development-direction-change-2026-12-07.md:658-752](../../docs/sources/development-direction-change-2026-12-07.md) §12

関連ID：F03、F11

### CR15 AI/プログラム分担

AIは意図/ヒアリング/論理/選択/定性レビュー/修正判断、プログラムは管理/計算/読込/形式出力/座標描画/操作/レンダリング/定量検査/差分履歴を担当。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T02-001、T10-004

出所：[docs/sources/development-direction-change-2026-12-07.md:658-752](../../docs/sources/development-direction-change-2026-12-07.md) §12

関連ID：F01、F15

### CR16 効率化と品質

対象と関連スライド・必要マスタ・差分のみを読み更新。未採用PPT生成や画像レビューを削減。ただし承認/数値/整合/影響/はみ出し重なり/最終PPTレビュー/手編集保護/未確定識別を省略しない。品質A/B/Cとの関係を整理。削減率は仮説。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T11-003、T01-026、T01-027、T12-002

出所：[docs/sources/development-direction-change-2026-12-07.md:753-793](../../docs/sources/development-direction-change-2026-12-07.md) §13

関連ID：F10、F11

### CR17 継続議論と変更表現

合意済みスライド再利用・合意追記、変更前後/理由/影響管理。「変更あり」は上部表示内、案1/案2は作成者向け表示外。経緯・比較軸を別スライドに記載。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T12-001、T12-008

出所：[docs/sources/development-direction-change-2026-12-07.md:794-813](../../docs/sources/development-direction-change-2026-12-07.md) §14

関連ID：F12、F13

### CR18 追加検証

既存18PoC＋横断4を維持し、同一条件でMarp対PPT、HTML対PPTを比較。入力/出力/画像トークン、取得可能なキャッシュ、呼出数、初回/修正/案作成時間、品質、確認容易性、内容整合、描画差、保守費を記録。未取得は0にしない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T01-026、T01-027

出所：[docs/sources/development-direction-change-2026-12-07.md:814-867](../../docs/sources/development-direction-change-2026-12-07.md) §15

関連ID：F10、NF17、NF18

### CR19 変更管理と境界

現PoCを中断せず既存証跡を活用。今回対象は差分/計画/依存/追加検証案/後送り整理のみ。論理詳細・実装・技術正式採用や未承認閾値を確定しない。

状態：利用者の変更依頼として計画へ反映。候補・未確定の限定を維持。2026-12-07の添付・依頼に基づく方針更新。重要な実装契約/技術採用は別途承認。取得範囲：添付の該当節全文を参照。未提供の詳細は補作しない。

計画担当：T00-006、T13-010

出所：[docs/sources/development-direction-change-2026-12-07.md:953-980](../../docs/sources/development-direction-change-2026-12-07.md) §17

関連ID：F16


## F（16件）

### F01 プロジェクト管理

フォルダ管理、設計書、作業再開 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:136-136](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F02 ヒアリング

依頼分析、不足情報確認 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:137-137](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F03 情報管理・調査

資料分析、Web調査、仮置き | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:138-138](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F04 全体構成設計

利用シーン別ストーリーライン | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:139-139](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F05 キーメッセージ設計

スライドごとの主張設計 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:140-140](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F06 ボディ設計

根拠・説明・論理構造の設計 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:141-141](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F07 図解設計

標準図解・独自図解・自由設計 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:142-142](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F08 レイアウト・デザイン

配置・部品・デザインルール | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:143-143](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F09 PowerPoint生成

テンプレート・描画・ノート | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:144-144](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F10 品質管理

レビュー・検査・自動修正 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:145-145](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F11 変更管理

影響分析・修正・履歴管理 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:146-146](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F12 既存資料取り込み

設計書復元・差分検出・同期 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:147-147](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F13 資料再利用

転用・派生・スクリーンショット | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:148-148](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F14 マスタ管理

標準・個人・チーム共通マスタ | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:149-149](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F15 スキル管理・実行

統括スキル・個別スキル | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:150-150](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化

### F16 成果物・報告管理

完成資料・変更点・レビュー報告 | ○

状態：提供原文の主要方針として提示・詳細は別管理。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:151-151](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧／[docs/sources/開発引き継ぎ依頼_提供原文.md:371-397](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ## 5. 既存の機能要件分類

関連ID：未具体化


## F-child（129件）

### F01-01 プロジェクト指定

利用者が作業対象フォルダを指定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:157-157](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-02 新規プロジェクト作成

必要なフォルダ・管理ファイルを生成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:158-158](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-03 プロジェクト状態確認

設計書やPowerPointの存在から作業状態を判断する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:159-159](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-04 設計書管理

各工程の設計情報をファイルとして保存する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:160-160](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-05 承認状態管理

利用者が承認した設計情報を保持する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:161-161](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-06 工程単位の再開

最後に完了した工程から再開する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:162-162](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-07 プロジェクト設定

利用目的、品質レベル、承認範囲などを保持する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:163-163](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F01-08 プロジェクト複製・派生

既存資料を基に別の資料を作成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:164-164](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

関連ID：F01

### F02-01 依頼内容分析

自然言語の依頼から作成目的を理解する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:174-174](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-02 提供済み情報分析

指定フォルダの資料や設定を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:175-175](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-03 不足情報判定

設計に必要な情報の不足を判断する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:176-176](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-04 初回ヒアリング

重要な不足情報を会話形式で確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:177-177](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-05 追加ヒアリング

各設計工程で必要になった情報を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:178-178](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-06 サンプル用途確認

提供された参考資料の利用目的を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:179-179](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-07 承認範囲確認

利用者がどこまで設計を確認するか決定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:180-180](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-08 品質レベル確認

A・B・Cから品質レベルを決定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:181-181](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F02-09 発表者ノート確認

B・C・Dから生成レベルを決定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:182-182](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

関連ID：F02

### F03-01 入力資料分析

PowerPoint、文書、表計算、画像などを分析する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:210-210](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-02 情報抽出

資料作成に必要な事実・数値・条件を抽出する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:211-211](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-03 外部情報調査

許可された範囲でWeb検索を実施する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:212-212](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-04 出典管理

取得元・取得日・利用箇所を管理する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:213-213](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-05 未確定情報管理

不明な情報を未確定として扱う

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:214-214](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-06 仮置き

サンプル値や一般的な構成を利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:215-215](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-07 情報の一般化

実際の情報を使わず一般的な表現で説明する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:216-216](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-08 数値計算

提供されたデータから計算・集計する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:217-217](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F03-09 手動入力箇所管理

利用者が後から修正する箇所を明確にする

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:218-218](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

関連ID：F03

### F04-01 利用シーン判定

P01〜P07から適切な構成方針を決定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:252-252](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-02 ストーリーライン設計

資料全体の論理的な流れを設計する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:253-253](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-03 セクション設計

資料の章立てを設計する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:254-254](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-04 スライド構成設計

各スライドのタイトル・役割を定義する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:255-255](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-05 読者適合

読者の知識レベルに合わせる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:256-256](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-06 説明方法適合

口頭説明の有無に合わせる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:257-257](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-07 参考資料設計

補足情報・FAQ・用語集などを構成に含める

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:258-258](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F04-08 構成レビュー

論理の飛躍・重複・不足を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:259-259](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

関連ID：F04

### F05-01 メッセージ設計

各スライドで伝える主張を定義する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:279-279](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

関連ID：F05

### F05-02 タイトル設計

スライドのテーマを明確にする

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:280-280](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

関連ID：F05

### F05-03 メッセージ連続性確認

スライド間の論理的なつながりを確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:281-281](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

関連ID：F05

### F05-04 主張・事実の区別

事実、意見、推奨、仮説を区別する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:282-282](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

関連ID：F05

### F05-05 メッセージ承認

利用者による確認・修正を受け付ける

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:283-283](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

関連ID：F05

### F05-06 承認内容の維持

後続工程で主張を意図せず変更しない

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:284-284](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

関連ID：F05

### F06-01 説明内容設計

キーメッセージを裏付ける説明を設計する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:292-292](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F06-02 根拠設計

必要な事実・数値・事例を整理する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:293-293](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F06-03 論理構造設計

比較、因果、階層、時系列などを定義する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:294-294](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F06-04 情報不足確認

主張を裏付ける情報が不足していないか確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:295-295](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F06-05 情報量調整

本文と参考資料への情報配分を決定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:296-296](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F06-06 ボディ承認

選択した承認範囲に応じて確認を受ける

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:297-297](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F06-07 スライド分割・統合

情報量や論理構造に応じて調整する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:298-298](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

関連ID：F06

### F07-01 論理構造分析

ボディの内容から適切な表現方法を判断する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:312-312](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-02 標準図解選択

登録済みの図解パターンを選択する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:313-313](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-03 図解組み合わせ

複数の図解・グラフを組み合わせる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:314-314](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-04 自由図解設計

適切なパターンがない場合にAIが設計する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:315-315](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-05 独自図解利用

利用者が定義した図解を利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:316-316](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-06 図解案比較

複数の表現案を比較する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:317-317](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-07 図解単独生成

資料全体を作成せず図解のみ生成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:318-318](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F07-08 図解パターン登録

再利用可能な図解をマスタに登録する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:319-319](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

関連ID：F07

### F08-01 標準レイアウト選択

登録済みのレイアウトを利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:397-397](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-02 自由レイアウト設計

AIが独自の配置を設計する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:398-398](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-03 独自レイアウト利用

利用者が登録した配置を利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:399-399](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-04 複数部品配置

図解・グラフ・表・文章を組み合わせる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:400-400](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-05 自動配置調整

サイズ、座標、余白、整列を調整する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:401-401](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-06 情報密度調整

読みやすさを維持する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:402-402](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-07 デザインルール適用

配色、フォント、強調方法を統一する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:403-403](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F08-08 デザイン単独改善

内容を維持したまま表現を改善する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:404-404](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

関連ID：F08

### F09-01 新規PPTX生成

設計書からPowerPointを生成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:480-480](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-02 テンプレート適用

指定された既存テンプレートを利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:481-481](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-03 スライドマスタ利用

既存のマスタ・テーマ・レイアウトを利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:482-482](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-04 編集可能な図解生成

PowerPointの図形・接続線として生成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:483-483](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-05 グラフ・表生成

原則として編集可能な状態で生成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:484-484](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-06 画像配置

スクリーンショットなどを配置する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:485-485](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-07 発表者ノート生成

指定されたレベルのノートを作成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:486-486](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-08 代替案生成

必要に応じて複数のスライド案を含める

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:487-487](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-09 スライド画像化

品質レビューや転用のために画像化する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:488-488](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F09-10 部分再生成

修正対象のスライドを再生成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:489-489](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

関連ID：F09

### F10-01 品質レベル選択

A・B・Cから選択する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:541-541](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-02 論理レビュー

資料全体の論理構造を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:542-542](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-03 専門的レビュー

複数の専門的観点から確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:543-543](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-04 想定読者レビュー

読者の立場から理解しやすさを確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:544-544](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-05 定量的品質検査

重なり、はみ出し、計算などを検査する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:545-545](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-06 視覚的レビュー

生成したスライド画像を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:546-546](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-07 指摘事項管理

問題と対応内容を管理する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:547-547](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-08 自動修正

AIが自主的に問題を修正する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:548-548](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-09 再レビュー

修正後の品質と整合性を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:549-549](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F10-10 未解決事項報告

解決できない問題を利用者に報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:550-550](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

関連ID：F10

### F11-01 修正依頼受付

自然言語で修正指示を受け付ける

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:635-635](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-02 修正意図分析

変更対象と変更目的を理解する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:636-636](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-03 直接影響分析

指示された箇所への影響を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:637-637](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-04 間接影響分析

関連するスライド・数値・主張を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:638-638](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-05 変更計画

変更対象・理由・対応方法を整理する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:639-639](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-06 関連変更確認

関連箇所も変更するか利用者に確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:640-640](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-07 設計書更新

承認された変更を設計書へ反映する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:641-641](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-08 PowerPoint部分修正

対象スライドを修正する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:642-642](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-09 整合性再確認

資料全体の矛盾を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:643-643](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F11-10 変更履歴管理

変更内容・理由・対象を記録する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:644-644](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

関連ID：F11

### F12-01 既存PPTX取り込み

プラグイン以外で作成された資料を取り込む

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:676-676](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-02 スライド構造解析

図形、文章、グラフ、表などを解析する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:677-677](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-03 論理構造復元

全体構成・メッセージ・ボディを推定する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:678-678](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-04 設計書復元

既存資料から設計書を作成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:679-679](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-05 復元内容確認

不明な設計意図を利用者に確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:680-680](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-06 差分検出

PowerPointの直接編集内容を検出する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:681-681](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-07 差分分析

文章・図形・配置・構成の変更を分析する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:682-682](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-08 設計書同期

PowerPointの変更を設計書に反映する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:683-683](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-09 手動編集保護

利用者が修正した箇所を意図せず上書きしない

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:684-684](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-10 変更競合検出

設計書とPowerPointの競合を検出する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:685-685](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F12-11 代替案選択反映

利用者による不要スライド削除を設計書に反映する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:686-686](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

関連ID：F12

### F14-01 マスタ参照

登録済みマスタを利用する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:759-759](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-02 一覧表示

利用可能なマスタを確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:760-760](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-03 独自マスタ登録

利用者独自の図解・レイアウト・ルールを登録する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:761-761](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-04 マスタ変更

登録内容を変更する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:762-762](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-05 マスタ複製

既存マスタを基に独自マスタを作成する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:763-763](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-06 プレビュー

登録内容の表現を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:764-764](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-07 個人マスタ管理

利用者の環境で管理する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:765-765](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F14-08 チーム共通マスタ管理

Gitリポジトリなどで共有する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:766-766](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

関連ID：F14

### F15-01 意図理解

利用者の自然言語による依頼を理解する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:790-790](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-02 状態確認

プロジェクトフォルダの状態を確認する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:791-791](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-03 スキル選択

適切な個別スキルを選択する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:792-792](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-04 スキル組み合わせ

複数スキルを組み合わせる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:793-793](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-05 実行順序制御

必要な工程を適切な順序で実行する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:794-794](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-06 承認制御

利用者への確認タイミングを管理する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:795-795](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-07 成果物集約

設計書・PowerPoint・報告書をまとめる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:796-796](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F15-08 拡張対応

将来追加されたスキルを利用できる

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:797-797](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

関連ID：F15

### F16-01 PowerPoint出力

完成資料を出力する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:844-844](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-02 設計書出力

後から修正できる設計情報を出力する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:845-845](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-03 完了報告

作成結果を利用者に報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:846-846](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-04 構成変更報告

承認後の構成変更と理由を報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:847-847](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-05 ページ増減報告

ページ数変更と理由を報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:848-848](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-06 代替案報告

複数案の対象ページと違いを報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:849-849](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-07 品質レビュー報告

指摘内容・対応・未解決事項を報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:850-850](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-08 手動修正事項報告

仮置き情報や差し替え対象を報告する

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:851-851](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16

### F16-09 変更履歴出力

修正時の変更内容

状態：不完全原文・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：truncated。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:852-852](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

関連ID：F16


## NF（22件）

### NF01 Windows対応

Windows対応

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:658-658](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF02 PowerPoint必須

PowerPoint必須

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:659-659](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF03 VS Code / Codex利用

VS Code / Codex利用

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:660-660](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF04 ChatGPTデスクトップ利用

ChatGPTデスクトップ利用

状態：確定・PoC必要。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:661-661](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF05 自然言語操作

自然言語操作

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:662-662](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF06 専用UI不要

専用UI不要

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:663-663](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF07 スキル追加

スキル追加

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:664-664](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF08 図解・レイアウト・ルール追加

図解・レイアウト・ルール追加

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:665-665](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF09 将来macOS対応構造

将来macOS対応構造

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:666-666](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF10 AIと描画エンジン分離

AIと描画エンジン分離

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:667-667](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF11 標準・独自マスタ分離

標準・独自マスタ分離

状態：設計案。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:668-668](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF12 工程単位再開

工程単位再開

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:669-669](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF13 元資料の意図しない上書き防止

元資料の意図しない上書き防止

状態：設計案。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:670-670](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF14 手動編集保護

手動編集保護

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:671-671](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF15 使用マスタ・設計保持

使用マスタ・設計保持

状態：設計案。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:672-672](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF16 変更理由・影響・出典追跡

変更理由・影響・出典追跡

状態：確定・詳細設計必要。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:673-673](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF17 全品質レベルで基本定量検査

全品質レベルで基本定量検査

状態：設計方針。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:674-674](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF18 品質レベルに応じた負荷調整

品質レベルに応じた負荷調整

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:675-675](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF19 AI提供可否は利用者判断

AI提供可否は利用者判断

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:676-676](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF20 未許可情報を外部調査に使わない

未許可情報を外部調査に使わない

状態：確定方針。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:677-677](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF21 エラー時の完了済み設計書維持

エラー時の完了済み設計書維持

状態：設計案。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:678-678](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化

### NF22 PowerPointで通常編集可能

PowerPointで通常編集可能

状態：確定。PLANによる原統合表の要約。直接承認の追加確認なし。取得範囲：PLANの要約取得。元会話のNF詳細は未収録。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:679-679](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) 14.2 NF01〜NF22

関連ID：未具体化


## P（7件）

### P01 意思決定・承認

判断・承認を得る | 結論、推奨案、判断根拠、承認事項

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:63-63](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04

### P02 ディスカッション

意見を集める | 論点、選択肢、比較軸、メリット・デメリット

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:64-64](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04

### P03 周知・情報共有

内容を理解してもらう | 自己完結性、読者別説明、FAQ、参考資料

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:65-65](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04

### P04 状況報告

状況と課題を把握してもらう | 計画、実績、差異、原因、今後の対応

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:66-66](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04

### P05 説明・教育

知識やスキルを習得してもらう | 学習目標、基礎知識、具体例、応用

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:67-67](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04

### P06 作業指示・手順説明

正しく作業してもらう | 前提条件、役割、手順、例外、完了条件

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:68-68](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04

### P07 調査・分析結果報告

調査結果と示唆を理解してもらう | 調査方法、事実、分析、示唆、限界、出典

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:69-69](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン／[docs/sources/開発引き継ぎ依頼_提供原文.md:107-118](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.4 資料作成の利用シーン

関連ID：F04


## R（8件）

### R01 情報再利用

調査結果・数値・説明内容

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:706-706](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R02 構成再利用

ストーリーライン

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:707-707](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R03 図解再利用

構成図・業務フロー

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:708-708](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R04 デザイン再利用

配色・配置・表現

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:709-709](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R05 スライド転用

既存スライドをそのまま利用

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:710-710](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R06 部分修正

既存スライドの一部を変更

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:711-711](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R07 文章表現再利用

用語・文体・説明表現

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:712-712](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13

### R08 スクリーンショット転用

既存資料の外観を画像として利用

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:713-713](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用／[docs/sources/開発引き継ぎ依頼_提供原文.md:267-281](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.10 資料再利用

関連ID：F13


## Q（14件）

### Q01 利用目的

資料の目的を達成できるか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:558-558](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q02 ストーリーライン

論理の流れが適切か

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:559-559](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q03 キーメッセージ

主張が明確か

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:560-560](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q04 説明内容

主張を裏付ける説明が十分か

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:561-561](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q05 正確性

事実・数値・計算が正しいか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:562-562](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q06 整合性

スライド間に矛盾がないか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:563-563](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q07 読者適合性

読者の知識や関心に適合するか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:564-564](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q08 図解

内容を正しく表現しているか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:565-565](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q09 可読性

文字・情報量・配置が適切か

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:566-566](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q10 描画品質

重なり、文字切れなどがないか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:567-567](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q11 デザイン

ルールやテンプレートに準拠するか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:568-568](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q12 編集可能性

必要なオブジェクトを編集できるか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:569-569](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q13 変更管理

承認内容や保護対象が維持されているか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:570-570](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10

### Q14 未確定情報

仮置きや未確定情報が識別できるか

状態：提供原文でMVP対象と明示。下位の説明は統合回答から取得。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:571-571](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

関連ID：F10


## M（10件）

### M01 ストーリーライン

利用シーン別の構成ルール

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:742-742](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M02 図解パターン

標準37種類・独自図解

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:743-743](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M03 レイアウト

定型配置・独自配置

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:744-744](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M04 ピクトグラム

人・PC・AIなど

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:745-745](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M05 ビジュアル部品

強調・矢印・注釈など

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:746-746](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M06 デザインルール

色・文字・余白・強調

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:747-747](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M07 PowerPointテンプレート

マスタ・テーマ・レイアウト

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:748-748](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M08 品質レビュー

レビュー観点・判定基準

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:749-749](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M09 ヒアリング

確認項目・確認条件

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:750-750](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14

### M10 発表者ノート

生成ルール

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:751-751](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象／[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

関連ID：F14


## SK（13件）

### SK01 資料新規作成

ヒアリングから完成まで

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:803-803](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK02 資料構成設計

全体構成・ストーリーライン

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:804-804](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK03 キーメッセージ設計

スライドごとの主張

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:805-805](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK04 ボディ設計

説明内容・根拠

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:806-806](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK05 資料修正

影響分析・修正

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:807-807](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK06 既存資料取り込み

PowerPointから設計書を復元

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:808-808](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK07 資料レビュー

品質評価・改善

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:809-809](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK08 図解作成

図解・グラフ単独作成

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:810-810](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK09 デザイン改善

内容を維持した表現改善

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:811-811](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK10 資料派生

既存資料から別用途の資料を作成

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:812-812](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK11 マスタ管理

登録・変更・確認

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:813-813](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK12 設計書同期

直接編集内容の反映

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:814-814](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15

### SK13 作業再開

工程単位で再開

状態：分類案・未承認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:815-815](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル／[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

関連ID：F15


## D（7件）

### D01 未確定表示

金額：TBD

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:238-238](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

### D02 サンプル数値

仮の導入費用500万円

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:239-239](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

### D03 匿名化

A社、Bシステム

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:240-240](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

### D04 一般化

社内認証基盤

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:241-241](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

### D05 サンプル構成

FW・DMZ・内部NWによる一般的構成

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:242-242](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

### D06 空欄・差し替え領域

実際の構成図を後から貼り付ける

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:243-243](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

### D07 変数・計算式

対象台数×単価

状態：統合回答のベースライン候補・個別承認未確認。今回の整理による新規明示承認なし。取得範囲：取得した行は完結。

原文のMVP記述は当初範囲。現在の実施時期はCR01〜19とdevelopment-roadmap.md、台帳release_targetを参照。削除・受入済みを意味しない

出所：[docs/sources/workshop-requirements-preview.md:244-244](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

関連ID：F03

## 標準図解37種（原資料に個別IDなし）

- diagram-01／比較・評価／比較表：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:141-141](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-02／比較・評価／As-Is／To-Be：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:142-142](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-03／比較・評価／2×2マトリクス：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:143-143](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-04／比較・評価／メリット／デメリット：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:144-144](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-05／比較・評価／選択肢比較：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:145-145](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-06／比較・評価／スコアカード：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:146-146](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-07／時系列・プロセス／プロセスフロー：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:150-150](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-08／時系列・プロセス／スイムレーン：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:151-151](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-09／時系列・プロセス／ロードマップ：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:152-152](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-10／時系列・プロセス／ガントチャート：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:153-153](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-11／時系列・プロセス／サイクル：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:154-154](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-12／時系列・プロセス／分岐フロー：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:155-155](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-13／階層・論理構造／ロジックツリー：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:159-159](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-14／階層・論理構造／ピラミッド：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:160-160](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-15／階層・論理構造／レイヤー構造：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:161-161](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-16／階層・論理構造／原因／結果：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:162-162](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-17／階層・論理構造／課題／対策：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:163-163](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-18／階層・論理構造／特性要因図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:164-164](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-19／関係性・システム構成／NW構成図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:168-168](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-20／関係性・システム構成／システム構成図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:169-169](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-21／関係性・システム構成／データフロー：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:170-170](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-22／関係性・システム構成／組織図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:171-171](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-23／関係性・システム構成／関係図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:172-172](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-24／関係性・システム構成／シーケンス図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:173-173](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-25／定量データ・グラフ／棒グラフ：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:177-177](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-26／定量データ・グラフ／折れ線グラフ：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:178-178](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-27／定量データ・グラフ／積み上げグラフ：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:179-179](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-28／定量データ・グラフ／円／ドーナツグラフ：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:180-180](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-29／定量データ・グラフ／ウォーターフォール：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:181-181](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-30／定量データ・グラフ／散布図：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:182-182](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-31／定量データ・グラフ／ヒストグラム：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:183-183](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-32／要点・補足情報／KPI表示：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:187-187](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-33／要点・補足情報／要点整理：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:188-188](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-34／要点・補足情報／注釈付き図解：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:189-189](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-35／要点・補足情報／チェックリスト：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:190-190](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-36／要点・補足情報／用語集：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:191-191](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現
- diagram-37／要点・補足情報／FAQ：提供原文の明示MVP範囲。[docs/sources/開発引き継ぎ依頼_提供原文.md:192-192](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.6 図解・ビジュアル表現

## 独立した3設定

### approval_scope 利用者の承認範囲

状態：提供原文4.5でBを標準と明示

選択肢：{"A":"全体構成まで","B":"キーメッセージまで","C":"ボディまで"}。既定値：B。

利用者が確認する範囲を選択できるようにする。

| 工程 | A：全体構成まで | B：キーメッセージまで | C：ボディまで |
|--------|--------|--------|--------|
| ヒアリング | 確認 | 確認 | 確認 |
| 全体構成 | 確認 | 確認 | 確認 |
| キーメッセージ | AI | 確認 | 確認 |
| ボディ設計 | AI | AI | 確認 |
| 図解設計 | AI | AI | AI |
| レイアウト設計 | AI | AI | AI |
| PowerPoint生成 | AI | AI | AI |
| 品質レビュー | AI | AI | AI |
| 指摘対応 | AI | AI | AI |
| 完成資料 | 確認 | 確認 | 確認 |

**Bを標準とする。**

承認後は、原則として利用者に追加確認を求めず、PowerPointの作成完了まで自律的に実行する。ただし、承認済みの主張や結論を変更する必要がある場合などは例外とする。

出所：[docs/sources/workshop-requirements-preview.md:107-127](../../docs/sources/workshop-requirements-preview.md) ## 2.3 利用者の関与／[docs/sources/開発引き継ぎ依頼_提供原文.md:119-134](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.5 利用者の関与

### quality_level 品質レベル

状態：選択肢は合意記録あり。Bという名称は標準だが既定値の正式合意ではない（PLAN1.1）

選択肢：{"A":"簡易","B":"標準","C":"高品質"}。既定値：未確定・指定が必要。

| 項目 | A：簡易 | B：標準 | C：高品質 |
|--------|--------|--------|--------|
| 論理レビュー | 基本 | 全観点 | 詳細 |
| 読者レビュー | 簡易 | 実施 | 複数読者像 |
| 図解案比較 | 必要最低限 | 実施 | 積極的 |
| 定量検査 | 全件 | 全件 | 全件 |
| 視覚的レビュー | 主要ページ | 全ページ | 全ページ・再確認 |
| 自動修正 | 重大な問題 | 主要な問題 | 軽微な問題も含む |
| 再レビュー | 重大箇所 | 修正・関連箇所 | 全体 |

出所：[docs/sources/workshop-requirements-preview.md:586-597](../../docs/sources/workshop-requirements-preview.md) ## 6.3 品質レベル／[docs/sources/開発引き継ぎ依頼_提供原文.md:208-240](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.7 品質管理

### speaker_notes_level 発表者ノート

状態：最初の依頼時に利用者が指示。既定値の記載なし

選択肢：{"B":"説明ポイント","C":"詳細説明・補足・想定質問","D":"読み上げ原稿"}。既定値：未確定・指定が必要。

以下の3種類をMVPに含め、最初の作成依頼時に利用者の指示を受ける。

| レベル | 内容 |
|--------|--------|
| B：説明ポイント | 説明すべき要点、強調事項 |
| C：詳細説明 | B＋補足情報、想定質問・回答、説明の流れ |
| D：読み上げ原稿 | C＋そのまま読み上げられる説明原稿 |

資料単体で共有する場合、理解に不可欠な情報を発表者ノートだけに記載しない。

出所：[docs/sources/workshop-requirements-preview.md:509-520](../../docs/sources/workshop-requirements-preview.md) ## 5.2 発表者ノート／[docs/sources/開発引き継ぎ依頼_提供原文.md:241-248](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.8 発表者ノート


## 明示合意の引き継ぎ

### agreement-01 リポジトリは新規

状態：ユーザー明示合意の引き継ぎ記録

「既存リポジトリはありません。今から作ります。」

出所：[docs/planning/session-agreements.md:7-7](../../docs/planning/session-agreements.md)

### agreement-02 このチャットは方針・指示書準備

状態：ユーザー明示合意の引き継ぎ記録

実際の要件ファイル整備・設計・検証・実装はVS CodeのCodexが出力するという理解への同意

出所：[docs/planning/session-agreements.md:8-8](../../docs/planning/session-agreements.md)

### agreement-03 通常タスクは条件充足で完了

状態：ユーザー明示合意の引き継ぎ記録

「通常タスクは完了条件を満たしたら完了」

出所：[docs/planning/session-agreements.md:9-9](../../docs/planning/session-agreements.md)

### agreement-04 重要判断だけ明示承認

状態：ユーザー明示合意の引き継ぎ記録

「技術選定・重要な仕様確定・要件変更だけ明示承認」

出所：[docs/planning/session-agreements.md:10-10](../../docs/planning/session-agreements.md)

### agreement-05 指定1タスクずつ進める

状態：ユーザー明示合意の引き継ぎ記録

提供された開発引き継ぎ依頼の6.2節・17節。後続を勝手に実行しない

出所：[docs/planning/session-agreements.md:11-11](../../docs/planning/session-agreements.md)

### agreement-06 今回の作成範囲

状態：ユーザー明示合意の引き継ぎ記録

テンプレート、AGENTS案、初期タスク詳細化。実検証の実行依頼ではない

出所：[docs/planning/session-agreements.md:12-12](../../docs/planning/session-agreements.md)


## 提供原文・PLANの補足と限定

### supplement-01 4.1 プロダクトの目的

状態：提供原文の主要方針

AIを活用して、PowerPoint資料の企画、論理構成設計、図解設計、レイアウト設計、資料生成、品質レビュー、修正、再利用までのライフサイクル全体を支援するプラグインを開発します。

単なるAIスライド生成ツールではなく、設計書を中心として、資料の論理品質と継続的な変更管理を実現することを重視します。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:59-64](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.1 プロダクトの目的

### supplement-02 4.2 利用環境

状態：提供原文の主要方針

- VS Code上のCodex
- ChatGPTデスクトップアプリ
- 専用UIは開発しない
- MVPはWindows＋PowerPointインストール済み環境
- 将来的にmacOSへ対応する
- PowerPointアドインは技術的に必要な場合に検討する

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:65-73](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.2 利用環境

### supplement-03 4.3 基本アーキテクチャ

状態：役割分担は主要方針。具体技術は未選定

AIとプログラムのハイブリッド方式を採用します。

AIは以下を担当します。

- 利用者の意図理解
- ヒアリング
- ストーリーライン設計
- キーメッセージ設計
- ボディ設計
- 図解・レイアウトの表現方法の設計
- 定性的な品質レビュー
- 意味的な変更影響分析
- スキルの選択・組み合わせ

プログラムは以下を担当します。

- 数値計算・集計
- 構造化データの管理
- 描画・配置計算
- PowerPointファイルの生成・解析・編集
- 差分検出
- 定量的な品質検査
- ファイル操作
- 設計情報の整合性検証

AIとプログラムは共通データ仕様を介して連携します。

PowerPoint操作エンジンは、将来的なmacOS対応を考慮し、OS固有の処理と共通処理を分離する方針です。

PowerPoint COMは第一候補ですが、採用技術として確定していません。技術検証結果に基づいて決定します。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:74-106](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.3 基本アーキテクチャ

### supplement-04 4.9 ライフサイクル管理

状態：提供原文のMVP・対象外

以下をMVPの対象とします。

- 新規資料作成
- 作成済み資料の修正
- 変更影響分析
- 既存PowerPointの取り込み
- 既存資料からの設計書復元
- PowerPoint直接編集の差分検出
- 設計書への同期
- 手動編集箇所の保護
- 資料再利用
- 派生資料作成
- 工程単位の作業再開

別のプロジェクトフォルダに存在するPowerPointへの変更伝播や横断的な影響分析は不要です。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:249-266](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.9 ライフサイクル管理

### supplement-05 4.11 情報管理

状態：提供原文の主要方針

AIに提供できない機密情報は、利用者が提供しないことを前提とします。

情報が不足する場合は、情報の性質に応じて、以下の対応を行います。

- 利用者への確認
- Web調査
- 未確定情報として管理
- サンプル値による仮置き
- 一般化した構成による仮置き
- 利用者による後からの差し替え

例えば、実際のNW構成を提供できない場合は、一般的なFWやNW構成を用いて仮置きします。

自動的な機密情報検出・マスキングは必須機能としません。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:282-298](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.11 情報管理

### supplement-06 4.12 マスタ管理

状態：10分類は案。個人・Git共有はMVP

以下の10分類を管理対象とする案があります。

- M01：ストーリーライン
- M02：図解パターン
- M03：レイアウト
- M04：ピクトグラム
- M05：ビジュアル部品
- M06：デザインルール
- M07：PowerPointテンプレート
- M08：品質レビュー
- M09：ヒアリング
- M10：発表者ノート

個人マスタ管理とGitリポジトリによるチーム共通マスタ管理をMVPの対象とします。

専用の中央管理サーバーは不要です。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:299-317](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.12 マスタ管理

### supplement-07 4.13 スキル管理

状態：ハイブリッド方式。13分類は論理的な案

統括スキルと個別スキルを併用するハイブリッド方式を採用します。

統括スキルは自然言語の依頼から必要な個別スキルを選択・組み合わせて実行します。

個別スキルについては、以下の論理的な分類案があります。

- SK01：資料新規作成
- SK02：資料構成設計
- SK03：キーメッセージ設計
- SK04：ボディ設計
- SK05：資料修正
- SK06：既存資料取り込み
- SK07：資料レビュー
- SK08：図解作成
- SK09：デザイン改善
- SK10：資料派生
- SK11：マスタ管理
- SK12：設計書同期
- SK13：作業再開

実際のスキルファイル数やモジュール構成は技術設計で決定します。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:318-341](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.13 スキル管理

### supplement-08 4.14 ヒアリング

状態：提供原文の主要方針

固定的な質問票を毎回提示する方式ではなく、AIが提供済みの情報を分析し、不足している情報だけを会話形式で確認します。

初回ヒアリングと工程ごとの追加ヒアリングを組み合わせます。

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:342-347](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.14 ヒアリング

### supplement-09 4.15 プロジェクト管理

状態：提供原文の主要方針・対象外

利用者がフォルダを指定して資料作成・修正を依頼します。

PowerPointだけでなく、以下の設計情報をファイルとして保存します。

- 資料作成要件
- ストーリーライン
- キーメッセージ
- ボディ設計
- 図解設計
- レイアウト設計
- 共通情報・根拠
- 依存関係
- 未確定情報
- 品質レビュー結果
- 変更履歴
- 作成完了報告

作業再開は工程単位とし、スライド単位・内部タスク単位の細かな再開管理は不要です。

---

出所：[docs/sources/開発引き継ぎ依頼_提供原文.md:348-370](../../docs/sources/開発引き継ぎ依頼_提供原文.md) ### 4.15 プロジェクト管理

### supplement-10 1.1 前提・合意・未確定の区別

状態：PLANが記録した合意・候補・設計案・未確定

| 区分 | 内容 |
|---|---|
| ユーザー合意 | MVPはWindows＋PowerPointインストール済み。macOSは将来対応。品質A・B・Cを選択可能。AIが意味・論理・表現設計、プログラムが描画・計算・ファイル操作・定量検査を担当 |
| 統合要件のベースライン候補 | F01〜F16、NF01〜NF22、7利用シーン、37図解、14レビュー観点、8再利用方法、10マスタ分類、承認範囲A/B/C、ノートB/C/D |
| 技術検証対象 | COM等の方式、ChatGPTデスクトップからの実行、テンプレート維持、ID・差分・保護、復元精度 |
| 設計案 | JSONを設計正本としMarkdownを生成、ID埋め込み、三者比較、マスタ階層、共通API、採点重み、本書のCLI仕様 |
| 未確定 | 言語、配布方式、対応Office版、最大枚数、処理時間、AI利用量、各閾値の正式承認 |

承認範囲A/B/C（構成／キーメッセージ／ボディまで確認）、品質A/B/C（簡易／標準／高品質）、発表者ノートB/C/Dを別設定として保持する。品質Bの標準設定は原会話で提案を含むため、検証では明示指定し、正式な既定値の合意とは扱わない。

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:17-28](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) ### 1.1 前提・合意・未確定の区別

### supplement-11 2. 対象範囲と対象外

状態：PoC計画の範囲。製品全体の承認と区別

対象は18の技術PoCと、それを評価する共通基盤の最小試作。専用UIを作らず自然言語とファイルを介して利用する。設計情報、承認内容、出典、未確定・仮置き、変更理由、保護範囲を処理間で保持する。

macOS実機対応、Linux対応、PowerPointなし環境の完成保証、中央マスタサーバー、独自インポート・エクスポートUI、スライド／タスク単位の中断復元、AI内部状態の復元、プロジェクト横断の影響分析、別フォルダ資料への変更伝播は対象外。機密自動検出・マスキングは必須としない。

PoC合格は全機能の実装完了を意味しない。7シーンの論理品質、37図解の全組合せ、14観点の業務受入、Git運用・配布・全スキル統合は後続の製品テストでも確認する。PoC用の代表サンプル合格を「任意の資料で完全再現」と表現しない。

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:29-36](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) ## 2. 対象範囲と対象外

### supplement-12 15. 文書レビュー・実施前の決定欄

状態：未決定・提案・未承認

本書を用いた実検証の着手時に次を埋める。今回の文書作成を技術検証の承認・完了に読み替えない。

| 決定事項 | 現状 | 決定内容・責任者・日付 |
|---|---|---|
| 各合格閾値・サンプル数・ゲート | 提案・未承認 | 未記入 |
| 対応Windows／Office版 | 未決定 | 未記入 |
| 初回実装言語・COM呼出し方式 | 未決定 | 未記入 |
| ChatGPTデスクトップ連携候補 | 未検証 | 未記入 |
| JSON／Markdown正本と同期規則 | 設計案 | 未記入 |
| 情報提供・外部送信・証跡保存期限 | 合成データ前提 | 未記入 |
| 判断責任者・実施担当・レビュー担当 | 未定 | 未記入 |

**本書作成時の実績**：参照会話の要件確認、公式仕様の机上確認、計画文書の整合確認のみ。PowerPoint操作、エンジン連携、精度・性能、macOS互換性の実績はない。

出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md:681-696](../../docs/sources/PowerPointプラグイン_技術検証計画書.md) ## 15. 文書レビュー・実施前の決定欄


## 統合回答の文脈・非ID要件

### context-001 1.1 目的

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

AIを活用して、PowerPoint資料の企画・構成設計・作成・品質レビュー・修正・再利用までのライフサイクル全体を支援するプラグインを開発する。

単に見栄えのよいスライドを生成するのではなく、利用目的や想定読者に適した論理構成を設計し、利用者が伝えたい内容を正確かつ効果的に表現することを目的とする。

出所：[docs/sources/workshop-requirements-preview.md:27-32](../../docs/sources/workshop-requirements-preview.md) ## 1.1 目的

### context-002 1.2 提供価値

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| 提供価値 | 内容 |
|--------|--------|
| 資料作成時間の短縮 | 構成・図解・レイアウト・描画・レビューを自動化 |
| 論理品質の向上 | 利用目的に適した構成と一貫した主張 |
| 表現品質の向上 | 図解パターン、デザインルール、テンプレートの活用 |
| 修正作業の効率化 | 変更影響分析と関連スライドの修正 |
| 資料の再利用 | 過去資料・図解・構成・デザインの活用 |
| 属人化の解消 | 設計書とマスタによるノウハウの蓄積 |
| 継続的な品質改善 | 専門的観点と想定読者によるレビュー |
| 拡張性 | 新しいスキル・図解・レイアウトの追加 |

出所：[docs/sources/workshop-requirements-preview.md:33-45](../../docs/sources/workshop-requirements-preview.md) ## 1.2 提供価値

### context-003 1.3 基本方針

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

- 専用UIは開発せず、VS CodeのCodexやChatGPTデスクトップから利用する。
- プロジェクトフォルダを指定して作業する。
- 標準ではキーメッセージまで利用者が確認し、その後はAIが完成まで自律的に作業する。
- PowerPointと併せて設計書を保存し、修正や再利用に活用する。
- AIは意味・論理・表現を設計し、プログラムは描画・計算・ファイル操作・定量的品質検査を担当する。
- MVPはWindows＋PowerPointインストール済み環境を対象とし、将来的にmacOSへ対応する。

出所：[docs/sources/workshop-requirements-preview.md:46-54](../../docs/sources/workshop-requirements-preview.md) ## 1.3 基本方針

### context-004 2.1 資料の利用シーン

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

以下の7種類すべてをMVPの対象とする。

| ID | 利用シーン | 達成目的 | 構成上の重点 |
|--------|--------|--------|--------|
| P01 | 意思決定・承認 | 判断・承認を得る | 結論、推奨案、判断根拠、承認事項 |
| P02 | ディスカッション | 意見を集める | 論点、選択肢、比較軸、メリット・デメリット |
| P03 | 周知・情報共有 | 内容を理解してもらう | 自己完結性、読者別説明、FAQ、参考資料 |
| P04 | 状況報告 | 状況と課題を把握してもらう | 計画、実績、差異、原因、今後の対応 |
| P05 | 説明・教育 | 知識やスキルを習得してもらう | 学習目標、基礎知識、具体例、応用 |
| P06 | 作業指示・手順説明 | 正しく作業してもらう | 前提条件、役割、手順、例外、完了条件 |
| P07 | 調査・分析結果報告 | 調査結果と示唆を理解してもらう | 調査方法、事実、分析、示唆、限界、出典 |

利用シーンとは別に、口頭説明の有無、想定読者の知識レベル、期待する行動などを考慮する。

例えば、意思決定資料であっても、会議で説明する場合とSharePointで資料だけを共有する場合では、説明の詳細度を変更する。

出所：[docs/sources/workshop-requirements-preview.md:57-74](../../docs/sources/workshop-requirements-preview.md) ## 2.1 資料の利用シーン

### context-005 2.2 資料のライフサイクル

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

**企画・ヒアリング**

利用目的・読者・入力資料・制約条件

**論理設計**

全体構成・キーメッセージ・ボディ

**表現設計・PowerPoint生成**

図解・レイアウト・発表者ノート

**品質レビュー・自動修正**

専門家・想定読者・定量検査

**完成資料・設計書・完了報告**

**修正・影響分析**

AIへの修正指示

**差分検出・同期**

PowerPointの直接編集

**再利用・派生資料作成**

新規作成だけでなく、既存PowerPointの取り込みからライフサイクル管理を開始することも可能とする。

出所：[docs/sources/workshop-requirements-preview.md:75-106](../../docs/sources/workshop-requirements-preview.md) ## 2.2 資料のライフサイクル

### context-006 2.3 利用者の関与

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

利用者が確認する範囲を選択できるようにする。

| 工程 | A：全体構成まで | B：キーメッセージまで | C：ボディまで |
|--------|--------|--------|--------|
| ヒアリング | 確認 | 確認 | 確認 |
| 全体構成 | 確認 | 確認 | 確認 |
| キーメッセージ | AI | 確認 | 確認 |
| ボディ設計 | AI | AI | 確認 |
| 図解設計 | AI | AI | AI |
| レイアウト設計 | AI | AI | AI |
| PowerPoint生成 | AI | AI | AI |
| 品質レビュー | AI | AI | AI |
| 指摘対応 | AI | AI | AI |
| 完成資料 | 確認 | 確認 | 確認 |

**Bを標準とする。**

承認後は、原則として利用者に追加確認を求めず、PowerPointの作成完了まで自律的に実行する。ただし、承認済みの主張や結論を変更する必要がある場合などは例外とする。

出所：[docs/sources/workshop-requirements-preview.md:107-127](../../docs/sources/workshop-requirements-preview.md) ## 2.3 利用者の関与

### context-007 3\. 機能要件

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

機能要件を16の大分類に整理する。以下では、従来のBR番号とは別に、体系化した機能IDを付与する。

出所：[docs/sources/workshop-requirements-preview.md:128-131](../../docs/sources/workshop-requirements-preview.md) # 3\. 機能要件

### context-008 3.1 機能全体一覧

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 大分類 | 主な機能 | MVP |
|--------|--------|--------|--------|
| F01 | プロジェクト管理 | フォルダ管理、設計書、作業再開 | ○ |
| F02 | ヒアリング | 依頼分析、不足情報確認 | ○ |
| F03 | 情報管理・調査 | 資料分析、Web調査、仮置き | ○ |
| F04 | 全体構成設計 | 利用シーン別ストーリーライン | ○ |
| F05 | キーメッセージ設計 | スライドごとの主張設計 | ○ |
| F06 | ボディ設計 | 根拠・説明・論理構造の設計 | ○ |
| F07 | 図解設計 | 標準図解・独自図解・自由設計 | ○ |
| F08 | レイアウト・デザイン | 配置・部品・デザインルール | ○ |
| F09 | PowerPoint生成 | テンプレート・描画・ノート | ○ |
| F10 | 品質管理 | レビュー・検査・自動修正 | ○ |
| F11 | 変更管理 | 影響分析・修正・履歴管理 | ○ |
| F12 | 既存資料取り込み | 設計書復元・差分検出・同期 | ○ |
| F13 | 資料再利用 | 転用・派生・スクリーンショット | ○ |
| F14 | マスタ管理 | 標準・個人・チーム共通マスタ | ○ |
| F15 | スキル管理・実行 | 統括スキル・個別スキル | ○ |
| F16 | 成果物・報告管理 | 完成資料・変更点・レビュー報告 | ○ |

出所：[docs/sources/workshop-requirements-preview.md:132-152](../../docs/sources/workshop-requirements-preview.md) ## 3.1 機能全体一覧

### context-009 F01. プロジェクト管理

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F01-01 | プロジェクト指定 | 利用者が作業対象フォルダを指定する |
| F01-02 | 新規プロジェクト作成 | 必要なフォルダ・管理ファイルを生成する |
| F01-03 | プロジェクト状態確認 | 設計書やPowerPointの存在から作業状態を判断する |
| F01-04 | 設計書管理 | 各工程の設計情報をファイルとして保存する |
| F01-05 | 承認状態管理 | 利用者が承認した設計情報を保持する |
| F01-06 | 工程単位の再開 | 最後に完了した工程から再開する |
| F01-07 | プロジェクト設定 | 利用目的、品質レベル、承認範囲などを保持する |
| F01-08 | プロジェクト複製・派生 | 既存資料を基に別の資料を作成する |

プロジェクトは独立した管理単位とする。他のフォルダに格納されたPowerPointへの変更伝播や横断的な影響分析は行わない。

出所：[docs/sources/workshop-requirements-preview.md:153-167](../../docs/sources/workshop-requirements-preview.md) ## F01. プロジェクト管理

### context-010 F02. ヒアリング

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

ハイブリッド方式を採用し、初回ヒアリングと工程ごとの追加ヒアリングを組み合わせる。

| ID | 機能 | 要件 |
|--------|--------|--------|
| F02-01 | 依頼内容分析 | 自然言語の依頼から作成目的を理解する |
| F02-02 | 提供済み情報分析 | 指定フォルダの資料や設定を確認する |
| F02-03 | 不足情報判定 | 設計に必要な情報の不足を判断する |
| F02-04 | 初回ヒアリング | 重要な不足情報を会話形式で確認する |
| F02-05 | 追加ヒアリング | 各設計工程で必要になった情報を確認する |
| F02-06 | サンプル用途確認 | 提供された参考資料の利用目的を確認する |
| F02-07 | 承認範囲確認 | 利用者がどこまで設計を確認するか決定する |
| F02-08 | 品質レベル確認 | A・B・Cから品質レベルを決定する |
| F02-09 | 発表者ノート確認 | B・C・Dから生成レベルを決定する |

出所：[docs/sources/workshop-requirements-preview.md:168-183](../../docs/sources/workshop-requirements-preview.md) ## F02. ヒアリング

### context-011 ヒアリング項目

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| 大分類 | 確認内容 |
|--------|--------|
| 基本情報 | 資料名、テーマ、作成背景 |
| 利用目的 | P01〜P07、達成したい目的 |
| 想定読者 | 役職、業務知識、専門知識 |
| 期待する行動 | 承認、議論、理解、作業実施など |
| 説明方法 | 口頭説明、資料単体、両方 |
| 時間・分量 | 発表時間、希望枚数、上限枚数 |
| 入力情報 | 元資料、データ、議事録 |
| サンプル資料 | ファイルごとの利用目的 |
| 外部調査 | Web検索の可否、調査範囲 |
| 未確定情報 | 仮置き、一般化、手動入力 |
| テンプレート | 使用するPowerPointテンプレート |
| デザイン | 適用するデザインルール |
| 承認範囲 | 全体構成、キーメッセージ、ボディ |
| 品質レベル | A・B・C |
| 発表者ノート | B・C・D |

固定的な質問票は毎回提示しない。提供済みの情報を分析し、不足している項目だけを確認する。

出所：[docs/sources/workshop-requirements-preview.md:184-205](../../docs/sources/workshop-requirements-preview.md) ### ヒアリング項目

### context-012 F03. 情報管理・調査

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F03-01 | 入力資料分析 | PowerPoint、文書、表計算、画像などを分析する |
| F03-02 | 情報抽出 | 資料作成に必要な事実・数値・条件を抽出する |
| F03-03 | 外部情報調査 | 許可された範囲でWeb検索を実施する |
| F03-04 | 出典管理 | 取得元・取得日・利用箇所を管理する |
| F03-05 | 未確定情報管理 | 不明な情報を未確定として扱う |
| F03-06 | 仮置き | サンプル値や一般的な構成を利用する |
| F03-07 | 情報の一般化 | 実際の情報を使わず一般的な表現で説明する |
| F03-08 | 数値計算 | 提供されたデータから計算・集計する |
| F03-09 | 手動入力箇所管理 | 利用者が後から修正する箇所を明確にする |

出所：[docs/sources/workshop-requirements-preview.md:206-219](../../docs/sources/workshop-requirements-preview.md) ## F03. 情報管理・調査

### context-013 情報の取り扱い方針

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

AIに提供できない情報は、利用者が提供しないことを前提とする。

| 情報の種類 | 対応 |
|--------|--------|
| 公開情報 | 許可された範囲で調査可能 |
| AIへの提供が許可された情報 | 提供資料から利用可能 |
| AIへの提供が禁止された情報 | 未確定・仮置き・一般化で対応 |
| 現時点で不明な情報 | 調査、質問、仮置きなどを判断 |
| 外部検索への利用が禁止された情報 | Web検索の検索条件などに使用しない |

AIへの提供許可と、外部サービスへの情報送信許可は別のものとして扱う。

出所：[docs/sources/workshop-requirements-preview.md:220-233](../../docs/sources/workshop-requirements-preview.md) ### 情報の取り扱い方針

### context-014 仮置き方法

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 方法 | 例 |
|--------|--------|--------|
| D01 | 未確定表示 | 金額：TBD |
| D02 | サンプル数値 | 仮の導入費用500万円 |
| D03 | 匿名化 | A社、Bシステム |
| D04 | 一般化 | 社内認証基盤 |
| D05 | サンプル構成 | FW・DMZ・内部NWによる一般的構成 |
| D06 | 空欄・差し替え領域 | 実際の構成図を後から貼り付ける |
| D07 | 変数・計算式 | 対象台数×単価 |

仮置きした情報を事実として扱わない。実際の情報への差し替えによって結論が変わる可能性がある場合は、その点を明示する。

出所：[docs/sources/workshop-requirements-preview.md:234-247](../../docs/sources/workshop-requirements-preview.md) ### 仮置き方法

### context-015 F04. 全体構成設計

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F04-01 | 利用シーン判定 | P01〜P07から適切な構成方針を決定する |
| F04-02 | ストーリーライン設計 | 資料全体の論理的な流れを設計する |
| F04-03 | セクション設計 | 資料の章立てを設計する |
| F04-04 | スライド構成設計 | 各スライドのタイトル・役割を定義する |
| F04-05 | 読者適合 | 読者の知識レベルに合わせる |
| F04-06 | 説明方法適合 | 口頭説明の有無に合わせる |
| F04-07 | 参考資料設計 | 補足情報・FAQ・用語集などを構成に含める |
| F04-08 | 構成レビュー | 論理の飛躍・重複・不足を確認する |

出所：[docs/sources/workshop-requirements-preview.md:248-260](../../docs/sources/workshop-requirements-preview.md) ## F04. 全体構成設計

### context-016 利用シーン別の標準構成

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

以下は固定的なページ構成ではなく、ストーリーラインを設計する際の基本パターンとする。

| 利用シーン | 標準的な構成要素 |
|--------|--------|
| P01 意思決定 | 結論 → 背景 → 課題 → 選択肢 → 比較 → 推奨案 → 効果・リスク → 承認事項 |
| P02 ディスカッション | 目的 → 前提 → 論点 → 選択肢 → 比較軸 → メリット・デメリット → 未決事項 |
| P03 周知 | 概要 → 対象者 → 背景 → 変更内容 → 対応事項 → スケジュール → FAQ・参考資料 |
| P04 状況報告 | サマリー → 計画 → 実績 → 差異 → 原因 → 課題・リスク → 今後の対応 |
| P05 教育 | 学習目標 → 前提知識 → 全体像 → 基本概念 → 具体例 → 応用 → 理解度確認 |
| P06 作業指示 | 目的 → 適用範囲 → 前提条件 → 役割 → 全体手順 → 詳細手順 → 例外 → 完了条件 |
| P07 調査・分析 | 目的 → 調査範囲 → 方法 → 結果 → 分析 → 示唆 → 限界 → 出典 |

出所：[docs/sources/workshop-requirements-preview.md:261-274](../../docs/sources/workshop-requirements-preview.md) ### 利用シーン別の標準構成

### context-017 F05. キーメッセージ設計

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F05-01 | メッセージ設計 | 各スライドで伝える主張を定義する |
| F05-02 | タイトル設計 | スライドのテーマを明確にする |
| F05-03 | メッセージ連続性確認 | スライド間の論理的なつながりを確認する |
| F05-04 | 主張・事実の区別 | 事実、意見、推奨、仮説を区別する |
| F05-05 | メッセージ承認 | 利用者による確認・修正を受け付ける |
| F05-06 | 承認内容の維持 | 後続工程で主張を意図せず変更しない |

キーメッセージは、単なるスライドタイトルではなく、読み手に理解してもらいたい内容や主張として定義する。

出所：[docs/sources/workshop-requirements-preview.md:275-287](../../docs/sources/workshop-requirements-preview.md) ## F05. キーメッセージ設計

### context-018 F06. ボディ設計

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F06-01 | 説明内容設計 | キーメッセージを裏付ける説明を設計する |
| F06-02 | 根拠設計 | 必要な事実・数値・事例を整理する |
| F06-03 | 論理構造設計 | 比較、因果、階層、時系列などを定義する |
| F06-04 | 情報不足確認 | 主張を裏付ける情報が不足していないか確認する |
| F06-05 | 情報量調整 | 本文と参考資料への情報配分を決定する |
| F06-06 | ボディ承認 | 選択した承認範囲に応じて確認を受ける |
| F06-07 | スライド分割・統合 | 情報量や論理構造に応じて調整する |

ボディ設計では、まず何を説明するかを決定する。どのような図形やグラフを使うかは、後続の図解設計で決定する。

---

出所：[docs/sources/workshop-requirements-preview.md:288-303](../../docs/sources/workshop-requirements-preview.md) ## F06. ボディ設計

### context-019 4.1 図解生成機能

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F07-01 | 論理構造分析 | ボディの内容から適切な表現方法を判断する |
| F07-02 | 標準図解選択 | 登録済みの図解パターンを選択する |
| F07-03 | 図解組み合わせ | 複数の図解・グラフを組み合わせる |
| F07-04 | 自由図解設計 | 適切なパターンがない場合にAIが設計する |
| F07-05 | 独自図解利用 | 利用者が定義した図解を利用する |
| F07-06 | 図解案比較 | 複数の表現案を比較する |
| F07-07 | 図解単独生成 | 資料全体を作成せず図解のみ生成する |
| F07-08 | 図解パターン登録 | 再利用可能な図解をマスタに登録する |

出所：[docs/sources/workshop-requirements-preview.md:308-320](../../docs/sources/workshop-requirements-preview.md) ### 4.1 図解生成機能

### context-020 4.2 標準図解パターン

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

**6分類・37種類すべてをMVPの対象とする。**

**分類1：比較・評価（6種類）**

（SVG例は出所ファイルを参照）

比較表・As-Is／To-Be・2×2マトリクス・メリット／デメリット・選択肢比較・スコアカード

---

**分類2：時系列・プロセス（6種類）**

プロセスフロー・スイムレーン・ロードマップ・ガントチャート・サイクル・分岐フロー

---

**分類3：階層・論理構造（6種類）**

ロジックツリー・ピラミッド・レイヤー構造・原因／結果・課題／対策・特性要因図

---

**分類4：関係性・システム構成（6種類）**

（SVG例は出所ファイルを参照）

NW構成図・システム構成図・データフロー・組織図・関係図・シーケンス図

---

**分類5：定量データ・グラフ（7種類）**

棒グラフ・折れ線グラフ・積み上げグラフ・円／ドーナツグラフ・ウォーターフォール・散布図・ヒストグラム

---

**分類6：要点・補足情報（6種類）**

KPI表示・要点整理・注釈付き図解・チェックリスト・用語集・FAQ

出所：[docs/sources/workshop-requirements-preview.md:321-366](../../docs/sources/workshop-requirements-preview.md) ### 4.2 標準図解パターン

### context-021 4.3 図解パターンの選択方針

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

キーメッセージ・ボディ設計

論理構造・表現目的の分析

標準・利用者独自パターンを検索

適切なパターンあり

**登録パターン利用**

単独利用・組み合わせ

適切なパターンなし

**AIによる自由設計**

共通図解データ仕様を利用

共通描画エンジンによる生成

登録済みパターンを優先的に検討するが、無理に既存パターンへ当てはめない。

出所：[docs/sources/workshop-requirements-preview.md:367-390](../../docs/sources/workshop-requirements-preview.md) ### 4.3 図解パターンの選択方針

### context-022 4.4 レイアウト機能

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F08-01 | 標準レイアウト選択 | 登録済みのレイアウトを利用する |
| F08-02 | 自由レイアウト設計 | AIが独自の配置を設計する |
| F08-03 | 独自レイアウト利用 | 利用者が登録した配置を利用する |
| F08-04 | 複数部品配置 | 図解・グラフ・表・文章を組み合わせる |
| F08-05 | 自動配置調整 | サイズ、座標、余白、整列を調整する |
| F08-06 | 情報密度調整 | 読みやすさを維持する |
| F08-07 | デザインルール適用 | 配色、フォント、強調方法を統一する |
| F08-08 | デザイン単独改善 | 内容を維持したまま表現を改善する |

出所：[docs/sources/workshop-requirements-preview.md:393-405](../../docs/sources/workshop-requirements-preview.md) ### 4.4 レイアウト機能

### context-023 標準レイアウト候補

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

9種類を初期候補とする。図解37種類とは異なり、標準レイアウトの具体的な種類数は設計段階で確定する。

出所：[docs/sources/workshop-requirements-preview.md:406-409](../../docs/sources/workshop-requirements-preview.md) ### 標準レイアウト候補

### context-024 4.5 ピクトグラム

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

図解パターンとは独立したビジュアル部品として管理する。

| 分類 | 登録候補 |
|--------|--------|
| 人・役割 | 人、利用者、管理者、顧客、チーム、組織 |
| ITインフラ | PC、スマートフォン、サーバー、DB、クラウド、FW、NW |
| AI・自動化 | AI、エージェント、API、自動処理、検索、分析 |
| セキュリティ | 認証、脆弱性、監視、ロック、監査、リスク |
| ファイル・情報 | 文書、Excel、PowerPoint、コード、フォルダ、メール |
| 業務・状態 | 完了、失敗、時間、費用、目標、合意、未確定 |

ピクトグラムは装飾ではなく、処理主体、役割、対象物、状態などを読み手に伝えるために使用する。

従来提案した68種類を初期ライブラリ候補とする。

出所：[docs/sources/workshop-requirements-preview.md:410-426](../../docs/sources/workshop-requirements-preview.md) ### 4.5 ピクトグラム

### context-025 4.6 ビジュアル部品

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| 分類 | 部品候補 |
|--------|--------|
| 強調 | 枠線、ハイライト、下線、吹き出し、番号、グレーアウト、部分拡大 |
| 関係性 | 矢印、双方向矢印、破線、分岐、合流、循環、遮断 |
| 状態・評価 | ◎○△×、信号色、Yes／No、進捗、増減、追加・削除・変更 |
| グループ化 | グループ枠、境界線、背景、セクション見出し、凡例 |
| マイクログラフ | データバー、スパークライン、割合リング、ヒートマップセル |
| 注釈・根拠 | 脚注、出典、リンク、注意事項、仮説、TBD、サンプル構成、計算式 |

これらをAIがピンポイントで利用できる共通部品とする。

出所：[docs/sources/workshop-requirements-preview.md:427-439](../../docs/sources/workshop-requirements-preview.md) ### 4.6 ビジュアル部品

### context-026 4.7 共通描画・編集ツール

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

以下はプログラム側の共通機能候補であり、個別スキルから再利用する。

| 分類 | 主な操作 |
|--------|--------|
| 生成 | 図形、文章、画像、アイコン、矢印、表、グラフ |
| 編集 | 文章変更、書式変更、置換、複製、削除 |
| 配置 | 移動、サイズ変更、整列、均等配置、グループ化 |
| 調整 | テキスト収容、領域収容、重なり解消、接続線調整 |
| 強調 | ハイライト、グレーアウト、吹き出し、番号、拡大 |
| 比較 | 差分表示、変更マーク、ステータス表示 |
| 補足 | 凡例、出典、注釈 |

出所：[docs/sources/workshop-requirements-preview.md:440-453](../../docs/sources/workshop-requirements-preview.md) ### 4.7 共通描画・編集ツール

### context-027 4.8 デザインルール

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

利用者がデザインルールを登録・変更できるようにする。

| 分類 | 管理内容 |
|--------|--------|
| カラーパレット | 基本色、補助色、背景色 |
| 色の意味 | 強調、リスク、変更、対象外、未確定 |
| フォント | 書体、文字サイズ、太字 |
| レイアウト | 余白、間隔、整列、情報密度 |
| 図形 | 枠線、角丸、背景、サイズ |
| 接続線 | 矢印、線種、太さ、意味 |
| ピクトグラム | サイズ、色、使用条件 |
| グラフ・表 | 配色、軸、凡例、単位 |
| 注釈 | 出典、脚注、注意事項 |

AIは可能な限り具体的な色コードではなく、色の意味を指定し、描画エンジンが適用するデザインルールに従って具体的な色へ変換する方式を設計案とする。

---

出所：[docs/sources/workshop-requirements-preview.md:454-473](../../docs/sources/workshop-requirements-preview.md) ### 4.8 デザインルール

### context-028 F09. PowerPoint生成

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F09-01 | 新規PPTX生成 | 設計書からPowerPointを生成する |
| F09-02 | テンプレート適用 | 指定された既存テンプレートを利用する |
| F09-03 | スライドマスタ利用 | 既存のマスタ・テーマ・レイアウトを利用する |
| F09-04 | 編集可能な図解生成 | PowerPointの図形・接続線として生成する |
| F09-05 | グラフ・表生成 | 原則として編集可能な状態で生成する |
| F09-06 | 画像配置 | スクリーンショットなどを配置する |
| F09-07 | 発表者ノート生成 | 指定されたレベルのノートを作成する |
| F09-08 | 代替案生成 | 必要に応じて複数のスライド案を含める |
| F09-09 | スライド画像化 | 品質レビューや転用のために画像化する |
| F09-10 | 部分再生成 | 修正対象のスライドを再生成する |

出所：[docs/sources/workshop-requirements-preview.md:476-490](../../docs/sources/workshop-requirements-preview.md) ## F09. PowerPoint生成

### context-029 5.1 テンプレート対応

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

既存のPowerPointテンプレートを利用し、以下の情報を可能な限り維持する。

| 対象 | 内容 |
|--------|--------|
| スライドサイズ | 16:9、4:3、独自サイズ |
| スライドマスタ | 既存マスタ |
| レイアウト | 表紙、目次、本文、セクションなど |
| テーマ | テーマカラー、テーマフォント |
| プレースホルダー | タイトル、本文、フッターなど |
| 固定要素 | ロゴ、ページ番号、背景 |
| デザインルール | 企業固有の書式や配置ルール |

テンプレートの物理的な情報を取得するだけでなく、どの領域がタイトル・キーメッセージ・ボディに該当するかを識別する必要がある。

任意のテンプレートで完全に自動識別できるかは未検証であるため、テンプレート登録時の利用者確認を設計案とする。

出所：[docs/sources/workshop-requirements-preview.md:491-508](../../docs/sources/workshop-requirements-preview.md) ## 5.1 テンプレート対応

### context-030 5.2 発表者ノート

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

以下の3種類をMVPに含め、最初の作成依頼時に利用者の指示を受ける。

| レベル | 内容 |
|--------|--------|
| B：説明ポイント | 説明すべき要点、強調事項 |
| C：詳細説明 | B＋補足情報、想定質問・回答、説明の流れ |
| D：読み上げ原稿 | C＋そのまま読み上げられる説明原稿 |

資料単体で共有する場合、理解に不可欠な情報を発表者ノートだけに記載しない。

出所：[docs/sources/workshop-requirements-preview.md:509-520](../../docs/sources/workshop-requirements-preview.md) ## 5.2 発表者ノート

### context-031 5.3 代替スライド案

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

基本はAIが内部で複数案を比較し、最適と判断した案を採用する。

ただし、表現方法によって伝わり方が異なる場合など、利用者が比較する価値があると判断したときは、複数案を同一PowerPointファイルに含める。

スライドの範囲外に「案1」「案2」のワッペンを配置する。利用者はPowerPointを確認し、不要なスライドを削除する。

作成完了報告では、代替案の存在、対象ページ、表現方法の違いを説明する。

代替案の追加によるページ数増加と、品質改善によるページ数増加は区別する。

---

出所：[docs/sources/workshop-requirements-preview.md:521-534](../../docs/sources/workshop-requirements-preview.md) ## 5.3 代替スライド案

### context-032 F10. 品質管理

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F10-01 | 品質レベル選択 | A・B・Cから選択する |
| F10-02 | 論理レビュー | 資料全体の論理構造を確認する |
| F10-03 | 専門的レビュー | 複数の専門的観点から確認する |
| F10-04 | 想定読者レビュー | 読者の立場から理解しやすさを確認する |
| F10-05 | 定量的品質検査 | 重なり、はみ出し、計算などを検査する |
| F10-06 | 視覚的レビュー | 生成したスライド画像を確認する |
| F10-07 | 指摘事項管理 | 問題と対応内容を管理する |
| F10-08 | 自動修正 | AIが自主的に問題を修正する |
| F10-09 | 再レビュー | 修正後の品質と整合性を確認する |
| F10-10 | 未解決事項報告 | 解決できない問題を利用者に報告する |

出所：[docs/sources/workshop-requirements-preview.md:537-551](../../docs/sources/workshop-requirements-preview.md) ## F10. 品質管理

### context-033 6.1 品質レビュー観点

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

14種類すべてをMVPのレビュー対象とする。

| ID | 観点 | 確認内容 |
|--------|--------|--------|
| Q01 | 利用目的 | 資料の目的を達成できるか |
| Q02 | ストーリーライン | 論理の流れが適切か |
| Q03 | キーメッセージ | 主張が明確か |
| Q04 | 説明内容 | 主張を裏付ける説明が十分か |
| Q05 | 正確性 | 事実・数値・計算が正しいか |
| Q06 | 整合性 | スライド間に矛盾がないか |
| Q07 | 読者適合性 | 読者の知識や関心に適合するか |
| Q08 | 図解 | 内容を正しく表現しているか |
| Q09 | 可読性 | 文字・情報量・配置が適切か |
| Q10 | 描画品質 | 重なり、文字切れなどがないか |
| Q11 | デザイン | ルールやテンプレートに準拠するか |
| Q12 | 編集可能性 | 必要なオブジェクトを編集できるか |
| Q13 | 変更管理 | 承認内容や保護対象が維持されているか |
| Q14 | 未確定情報 | 仮置きや未確定情報が識別できるか |

出所：[docs/sources/workshop-requirements-preview.md:552-572](../../docs/sources/workshop-requirements-preview.md) ## 6.1 品質レビュー観点

### context-034 6.2 レビュー担当の観点

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| レビュー担当 | 主な責務 |
|--------|--------|
| ITコンサルタント | 論理、構成、結論、判断材料 |
| 想定読者 | 理解しやすさ、必要情報、疑問点 |
| UI/UX・資料デザイナー | 図解、視線誘導、可読性 |
| 情報検証担当 | 事実、数値、出典、計算 |
| 品質管理担当 | 全体整合性、指摘対応、未解決事項 |
| プログラム | 定量的・機械的な検査 |

AIがそれぞれの観点を切り替えてレビューする。必ずしも複数のAIモデルや独立したエージェントを用意することまでは要求しない。

出所：[docs/sources/workshop-requirements-preview.md:573-585](../../docs/sources/workshop-requirements-preview.md) ## 6.2 レビュー担当の観点

### context-035 6.3 品質レベル

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| 項目 | A：簡易 | B：標準 | C：高品質 |
|--------|--------|--------|--------|
| 論理レビュー | 基本 | 全観点 | 詳細 |
| 読者レビュー | 簡易 | 実施 | 複数読者像 |
| 図解案比較 | 必要最低限 | 実施 | 積極的 |
| 定量検査 | 全件 | 全件 | 全件 |
| 視覚的レビュー | 主要ページ | 全ページ | 全ページ・再確認 |
| 自動修正 | 重大な問題 | 主要な問題 | 軽微な問題も含む |
| 再レビュー | 重大箇所 | 修正・関連箇所 | 全体 |

出所：[docs/sources/workshop-requirements-preview.md:586-597](../../docs/sources/workshop-requirements-preview.md) ## 6.3 品質レベル

### context-036 品質レベル別の処理イメージ

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

- A：簡易
- B：標準
- C：高品質
現在の選択内容は利用できません。

処理の相対的な深さを表した概念図。実測した処理時間や品質スコアではない。

出所：[docs/sources/workshop-requirements-preview.md:598-606](../../docs/sources/workshop-requirements-preview.md) ## 品質レベル別の処理イメージ

### context-037 6.4 条件付き自動変更

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

品質改善やレイアウト調整のため、承認済みの内容を維持できる範囲でAIによる自動変更を認める。

| 変更内容 | 利用者への事前確認 |
|--------|--------|
| 図解・レイアウト変更 | 不要 |
| アイコン・強調方法変更 | 不要 |
| 意味を維持した文章調整 | 不要 |
| 意味を維持したスライド分割 | 不要 |
| 論理を維持したスライド統合 | 不要 |
| 参考資料の追加 | 原則不要 |
| 承認済みの主張変更 | 必要 |
| 結論・推奨案の変更 | 必要 |
| 必要な説明内容の削除 | 必要 |
| 指定された上限枚数の超過 | 必要 |
| 保護された手動編集箇所の変更 | 必要 |

自動変更によって構成やページ数が変わった場合は、完成時に変更点と理由を報告する。

---

出所：[docs/sources/workshop-requirements-preview.md:607-628](../../docs/sources/workshop-requirements-preview.md) ## 6.4 条件付き自動変更

### context-038 F11. 変更管理

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F11-01 | 修正依頼受付 | 自然言語で修正指示を受け付ける |
| F11-02 | 修正意図分析 | 変更対象と変更目的を理解する |
| F11-03 | 直接影響分析 | 指示された箇所への影響を確認する |
| F11-04 | 間接影響分析 | 関連するスライド・数値・主張を確認する |
| F11-05 | 変更計画 | 変更対象・理由・対応方法を整理する |
| F11-06 | 関連変更確認 | 関連箇所も変更するか利用者に確認する |
| F11-07 | 設計書更新 | 承認された変更を設計書へ反映する |
| F11-08 | PowerPoint部分修正 | 対象スライドを修正する |
| F11-09 | 整合性再確認 | 資料全体の矛盾を確認する |
| F11-10 | 変更履歴管理 | 変更内容・理由・対象を記録する |

出所：[docs/sources/workshop-requirements-preview.md:631-645](../../docs/sources/workshop-requirements-preview.md) ## F11. 変更管理

### context-039 変更影響分析の例

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

例えば、導入費用を500万円から800万円へ変更する指示を受けた場合。

**共通情報：導入費用**

~~500万円~~

出所：[docs/sources/workshop-requirements-preview.md:646-653](../../docs/sources/workshop-requirements-preview.md) ### 変更影響分析の例

### context-040 800万円

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

P1

**サマリー**

影響確認

P7

**推奨案**

影響確認

数値の直接参照だけでなく、結論や評価への意味的な影響も確認する。

変更影響分析は、プログラムによる依存関係の追跡とAIによる意味的な判断を組み合わせる。

出所：[docs/sources/workshop-requirements-preview.md:654-671](../../docs/sources/workshop-requirements-preview.md) # 800万円

### context-041 F12. 既存資料取り込み・設計書同期

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F12-01 | 既存PPTX取り込み | プラグイン以外で作成された資料を取り込む |
| F12-02 | スライド構造解析 | 図形、文章、グラフ、表などを解析する |
| F12-03 | 論理構造復元 | 全体構成・メッセージ・ボディを推定する |
| F12-04 | 設計書復元 | 既存資料から設計書を作成する |
| F12-05 | 復元内容確認 | 不明な設計意図を利用者に確認する |
| F12-06 | 差分検出 | PowerPointの直接編集内容を検出する |
| F12-07 | 差分分析 | 文章・図形・配置・構成の変更を分析する |
| F12-08 | 設計書同期 | PowerPointの変更を設計書に反映する |
| F12-09 | 手動編集保護 | 利用者が修正した箇所を意図せず上書きしない |
| F12-10 | 変更競合検出 | 設計書とPowerPointの競合を検出する |
| F12-11 | 代替案選択反映 | 利用者による不要スライド削除を設計書に反映する |

出所：[docs/sources/workshop-requirements-preview.md:672-687](../../docs/sources/workshop-requirements-preview.md) ## F12. 既存資料取り込み・設計書同期

### context-042 機密情報に関する前提

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

利用者がAIに提供したPowerPointは、AIによる取り扱いが許可されたファイルであることを前提とする。

AIに提供できない機密情報を含む場合は、利用者がそのファイルを提供しない。

したがって、自動的な機密情報検出・マスキング・部分取り込みを必須機能とはしない。

手動編集箇所の保護は、機密情報かどうかにかかわらず、利用者が行った編集を意図せず失わないための機能として実装する。

出所：[docs/sources/workshop-requirements-preview.md:690-699](../../docs/sources/workshop-requirements-preview.md) ### 機密情報に関する前提

### context-043 F13. 資料再利用

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

以下の8種類をMVPの対象とする。

| ID | 再利用方法 | 内容 |
|--------|--------|--------|
| R01 | 情報再利用 | 調査結果・数値・説明内容 |
| R02 | 構成再利用 | ストーリーライン |
| R03 | 図解再利用 | 構成図・業務フロー |
| R04 | デザイン再利用 | 配色・配置・表現 |
| R05 | スライド転用 | 既存スライドをそのまま利用 |
| R06 | 部分修正 | 既存スライドの一部を変更 |
| R07 | 文章表現再利用 | 用語・文体・説明表現 |
| R08 | スクリーンショット転用 | 既存資料の外観を画像として利用 |

提供されたサンプル資料については、利用目的を確認する。複数の利用目的を指定できる設計とする。

出所：[docs/sources/workshop-requirements-preview.md:700-716](../../docs/sources/workshop-requirements-preview.md) ## F13. 資料再利用

### context-044 スクリーンショットの利用

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

特に以下の用途を想定する。

| 用途 | 対応 |
|--------|--------|
| 過去の議論の振り返り | 見慣れた資料の外観を維持する |
| 関係者間の認識合わせ | 既存資料をそのまま提示する |
| 過去資料への注釈 | 元画像に強調枠・矢印を追加する |
| 前回・今回の比較 | 過去資料と新しい案を並べる |
| 部分拡大 | 議論対象の領域を拡大する |
| 操作画面・根拠資料 | 画像として引用する |

意図的に画像として転用したものは、編集可能性要件の例外とする。AIが勝手に再描画しない。

---

出所：[docs/sources/workshop-requirements-preview.md:717-733](../../docs/sources/workshop-requirements-preview.md) ### スクリーンショットの利用

### context-045 8.1 管理対象

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | マスタ | 管理内容 |
|--------|--------|--------|
| M01 | ストーリーライン | 利用シーン別の構成ルール |
| M02 | 図解パターン | 標準37種類・独自図解 |
| M03 | レイアウト | 定型配置・独自配置 |
| M04 | ピクトグラム | 人・PC・AIなど |
| M05 | ビジュアル部品 | 強調・矢印・注釈など |
| M06 | デザインルール | 色・文字・余白・強調 |
| M07 | PowerPointテンプレート | マスタ・テーマ・レイアウト |
| M08 | 品質レビュー | レビュー観点・判定基準 |
| M09 | ヒアリング | 確認項目・確認条件 |
| M10 | 発表者ノート | 生成ルール |

10種類を論理的な管理分類とする。物理的に10個の独立した管理機構を作る必要はない。

出所：[docs/sources/workshop-requirements-preview.md:738-754](../../docs/sources/workshop-requirements-preview.md) ### 8.1 管理対象

### context-046 8.2 管理機能

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F14-01 | マスタ参照 | 登録済みマスタを利用する |
| F14-02 | 一覧表示 | 利用可能なマスタを確認する |
| F14-03 | 独自マスタ登録 | 利用者独自の図解・レイアウト・ルールを登録する |
| F14-04 | マスタ変更 | 登録内容を変更する |
| F14-05 | マスタ複製 | 既存マスタを基に独自マスタを作成する |
| F14-06 | プレビュー | 登録内容の表現を確認する |
| F14-07 | 個人マスタ管理 | 利用者の環境で管理する |
| F14-08 | チーム共通マスタ管理 | Gitリポジトリなどで共有する |

出所：[docs/sources/workshop-requirements-preview.md:755-767](../../docs/sources/workshop-requirements-preview.md) ### 8.2 管理機能

### context-047 8.3 マスタ管理階層（設計案）

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

適用優先度：高

適用優先度：低。ただし組織の強制ルールは例外とする案。

プラグイン本体とチーム共通マスタを分離することを推奨する。

専用のインポート・エクスポート機能や中央管理サーバーはMVP対象外とする。Gitによるファイル管理・共有を利用する。

---

出所：[docs/sources/workshop-requirements-preview.md:768-779](../../docs/sources/workshop-requirements-preview.md) ### 8.3 マスタ管理階層（設計案）

### context-048 F15. スキル管理・実行

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

統括スキルと個別スキルを併用するハイブリッド方式とする。

出所：[docs/sources/workshop-requirements-preview.md:782-785](../../docs/sources/workshop-requirements-preview.md) ## F15. スキル管理・実行

### context-049 9.1 統括スキルの責務

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 内容 |
|--------|--------|--------|
| F15-01 | 意図理解 | 利用者の自然言語による依頼を理解する |
| F15-02 | 状態確認 | プロジェクトフォルダの状態を確認する |
| F15-03 | スキル選択 | 適切な個別スキルを選択する |
| F15-04 | スキル組み合わせ | 複数スキルを組み合わせる |
| F15-05 | 実行順序制御 | 必要な工程を適切な順序で実行する |
| F15-06 | 承認制御 | 利用者への確認タイミングを管理する |
| F15-07 | 成果物集約 | 設計書・PowerPoint・報告書をまとめる |
| F15-08 | 拡張対応 | 将来追加されたスキルを利用できる |

出所：[docs/sources/workshop-requirements-preview.md:786-798](../../docs/sources/workshop-requirements-preview.md) ### 9.1 統括スキルの責務

### context-050 9.2 個別スキル

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | スキル | 主な責務 |
|--------|--------|--------|
| SK01 | 資料新規作成 | ヒアリングから完成まで |
| SK02 | 資料構成設計 | 全体構成・ストーリーライン |
| SK03 | キーメッセージ設計 | スライドごとの主張 |
| SK04 | ボディ設計 | 説明内容・根拠 |
| SK05 | 資料修正 | 影響分析・修正 |
| SK06 | 既存資料取り込み | PowerPointから設計書を復元 |
| SK07 | 資料レビュー | 品質評価・改善 |
| SK08 | 図解作成 | 図解・グラフ単独作成 |
| SK09 | デザイン改善 | 内容を維持した表現改善 |
| SK10 | 資料派生 | 既存資料から別用途の資料を作成 |
| SK11 | マスタ管理 | 登録・変更・確認 |
| SK12 | 設計書同期 | 直接編集内容の反映 |
| SK13 | 作業再開 | 工程単位で再開 |

上記は利用者から見た論理的な機能単位であり、実際のスキルファイル数は技術設計で決定する。

出所：[docs/sources/workshop-requirements-preview.md:799-818](../../docs/sources/workshop-requirements-preview.md) ### 9.2 個別スキル

### context-051 9.3 将来の拡張性

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

スキル追加時に統括スキルを大幅に改修しなくても済むよう、以下の情報を持つスキルレジストリを設けることを設計案とする。

| 管理項目 | 内容 |
|--------|--------|
| スキルID・名称 | 一意な識別情報 |
| 機能説明 | 実現できること |
| 利用条件 | 適用する依頼 |
| 適用除外条件 | 適用しない依頼 |
| 入出力 | 必要情報・成果物 |
| 依存スキル | 組み合わせる機能 |
| 承認条件 | 利用者確認の条件 |
| 更新対象 | 変更するファイル |
| バージョン | スキルの版 |
| 有効状態 | 利用可否 |

---

出所：[docs/sources/workshop-requirements-preview.md:819-837](../../docs/sources/workshop-requirements-preview.md) ### 9.3 将来の拡張性

### context-052 F16. 成果物管理

状態：統合回答の原文。案・未確定等の限定を本文どおり保持。明示承認ではない

| ID | 機能 | 要件 |
|--------|--------|--------|
| F16-01 | PowerPoint出力 | 完成資料を出力する |
| F16-02 | 設計書出力 | 後から修正できる設計情報を出力する |
| F16-03 | 完了報告 | 作成結果を利用者に報告する |
| F16-04 | 構成変更報告 | 承認後の構成変更と理由を報告する |
| F16-05 | ページ増減報告 | ページ数変更と理由を報告する |
| F16-06 | 代替案報告 | 複数案の対象ページと違いを報告する |
| F16-07 | 品質レビュー報告 | 指摘内容・対応・未解決事項を報告する |
| F16-08 | 手動修正事項報告 | 仮置き情報や差し替え対象を報告する |
| F16-09 | 変更履歴出力 | 修正時の変更内容

出所：[docs/sources/workshop-requirements-preview.md:840-853](../../docs/sources/workshop-requirements-preview.md) ## F16. 成果物管理

## 台帳との突合

122件（詳細22・概要100）、分類T00〜T14の15分類。参照は受入完了とは区別する。

現行台帳の参照を列挙。CRは追加変更要求で旧M等を改番しない。下位要件の全受入対応は後続で具体化。BR183件・E26件の網羅性は保証しない。

| タスク | 分類 | 既存の要件参照 |
|---|---|---|
| T00-001 | T00 | なし |
| T00-002 | T00 | F01、F02、F03、F04、F05、F06、F07、F08、F09、F10、F11、F12、F13、F14、F15、F16 |
| T00-003 | T00 | なし |
| T00-004 | T00 | なし |
| T00-005 | T00 | なし |
| T01-001 | T01 | NF01、NF02、NF03、NF04、NF19、NF20 |
| T01-002 | T01 | F01、F09、F15、NF03、NF12、NF21 |
| T01-003 | T01 | F15、NF04、NF05、NF06 |
| T01-004 | T01 | F08、F09、F14、NF22 |
| T01-005 | T01 | F11、F12、NF14、NF16 |
| T01-006 | T01 | F11、F12、NF16 |
| T01-007 | T01 | F11、F12、NF13、NF14、NF21 |
| T01-009 | T01 | F12、F13、NF22 |
| T01-010 | T01 | F08、F09、F13 |
| T01-011 | T01 | F07、F08、F09、F14、NF08 |
| T01-012 | T01 | F03、F07、F09、NF22 |
| T01-013 | T01 | F09、F10、F13 |
| T01-014 | T01 | F02、F09、F16 |
| T01-015 | T01 | F09、F12、F16 |
| T01-016 | T01 | F08、F10、NF17 |
| T01-017 | T01 | F08、F10、NF17 |
| T01-018 | T01 | F10、NF17、NF18 |
| T01-019 | T01 | F09、F11、F12、F16 |
| T01-020 | T01 | F03、F04、F05、F06、F12、F13 |
| T01-008 | T01 | F09、F11、F12 |
| T01-021 | T01 | NF01、NF02、NF07、NF08、NF09、NF10、NF11、NF12、NF13、NF14、NF15、NF16、NF17、NF18、NF19、NF20、NF21、NF22 |
| T01-022 | T01 | NF04、F15 |
| T01-023 | T01 | F09、F11、F12、NF09、NF10、NF14、NF22 |
| T01-024 | T01 | F01、F02、F03、F04、F05、F06、F07、F08、F09、F10、F11、F12、F13、F14、F15、F16 |
| T01-025 | T01 | NF01、NF02、NF03、NF04、NF09、NF10、NF22 |
| T05-001 | T05 | F02、F04、F05、F06 |
| T05-002 | T05 | F04、F05、F06 |
| T05-003 | T05 | F04、F05、F06 |
| T05-004 | T05 | F04、F05、F06 |
| T06-001 | T06 | F07、CR05 |
| T06-002 | T06 | F07 |
| T06-003 | T06 | F07 |
| T06-004 | T06 | F07 |
| T06-005 | T06 | F07 |
| T06-006 | T06 | F07、F03 |
| T06-007 | T06 | F07 |
| T06-008 | T06 | F07、CR08 |
| T07-001 | T07 | F08、CR04 |
| T07-002 | T07 | F08、F14、CR08 |
| T10-001 | T10 | F02、F03、NF19、NF20、CR10 |
| T10-002 | T10 | F15、F01、F02 |
| T10-003 | T10 | F02、F09 |
| T11-001 | T11 | F10、NF17、NF18 |
| T11-002 | T11 | F10、F16、F09 |
| T12-001 | T12 | F11、F12、F13、CR17 |
| T08-001 | T08 | F14、NF07、NF08、NF11、CR06、CR07、CR08 |
| T13-001 | T13 | F01、F02、F03、F04、F05、F06、F07、F08、F09、F10、F11、F12、F13、F14、F15、F16 |
| T13-002 | T13 | なし |
| T02-001 | T02 | NF09、NF10、F01、F09、F15、CR01、CR02、CR14、CR15 |
| T03-001 | T03 | F01、F03、F07、F11、F12、NF15、NF16、CR14 |
| T02-002 | T02 | F03、F09、F15、NF09、NF10、NF19、NF20、NF21 |
| T04-001 | T04 | F01、F11、F16、NF12、NF13、NF15、NF21、CR12 |
| T08-002 | T08 | F14、NF07、NF08、NF11、NF15、CR06、CR07 |
| T09-001 | T09 | F09、F12、F13、NF09、NF22、CR01 |
| T09-002 | T09 | F07、F08、F09、CR09 |
| T06-009 | T06 | F07、F14、CR05 |
| T10-004 | T10 | F02、F03、F04、F05、F06、F15、CR15 |
| T11-003 | T11 | F10、F16、NF17、NF18、CR16 |
| T12-002 | T12 | F11、F12、NF14、NF16、CR16 |
| T12-003 | T12 | F12、F13 |
| T13-003 | T13 | なし |
| T13-004 | T13 | F01、F02、F03、F04、F05、F06、F07、F08、F09、F10、F11、F12、F13、F14、F15、F16、NF22 |
| T03-002 | T03 | F01、F03、F11、F12、NF10、NF15 |
| T09-003 | T09 | F09、F12、NF09、NF13、NF22 |
| T04-002 | T04 | F01、F11、F16、NF12、NF13、NF21 |
| T08-003 | T08 | F14、NF07、NF08、NF11、NF15、CR07 |
| T09-004 | T09 | F07、F08、F09 |
| T09-005 | T09 | F03、F07、F09 |
| T09-006 | T09 | F09、F13、F16 |
| T07-003 | T07 | F08、F14 |
| T06-010 | T06 | F07、F09、F14 |
| T06-011 | T06 | F07、F09、F14 |
| T06-012 | T06 | F07、F09、F14 |
| T06-013 | T06 | F07、F09、F14 |
| T06-014 | T06 | F07、F09、F14 |
| T06-015 | T06 | F07、F09、F14 |
| T06-016 | T06 | F07、F14、CR05 |
| T10-005 | T10 | F01、F02、F15、NF05、NF06、NF07 |
| T10-006 | T10 | F02、F03、NF19、NF20 |
| T05-005 | T05 | F04、F05、F06、F14 |
| T10-007 | T10 | F07、F08、F09、F15 |
| T11-004 | T11 | F10、NF17 |
| T11-005 | T11 | F10、NF17、NF18 |
| T11-006 | T11 | F09、F10、F16 |
| T12-004 | T12 | F11、F12、NF14、NF16 |
| T12-005 | T12 | F11、F12、NF13、NF14、NF16、NF21 |
| T12-006 | T12 | F12、F03 |
| T12-007 | T12 | F13、F01、F14、F15 |
| T10-008 | T10 | F01、F02、F03、F04、F05、F06、F07、F08、F09、F10、F11、F12、F13、F14、F15、F16、NF03、NF04、NF05、NF06、CR02 |
| T13-005 | T13 | なし |
| T13-006 | T13 | F02、F03、F04、F05、F06、F07、F08、F09、F10、F14、F15、F16、NF22 |
| T13-007 | T13 | F01、F11、F12、F13、NF12、NF13、NF14、NF16、NF21 |
| T13-008 | T13 | NF01、NF02、NF03、NF04、NF05、NF06、NF07、NF08、NF09、NF10、NF11、NF12、NF13、NF14、NF15、NF16、NF17、NF18、NF19、NF20、NF21、NF22、F10 |
| T14-001 | T14 | F01、F15、NF01、NF02、NF03、NF04、NF06 |
| T14-002 | T14 | NF01、NF02、NF03、NF04、NF06、NF22 |
| T13-009 | T13 | F01、F02、F03、F04、F05、F06、F07、F08、F09、F10、F11、F12、F13、F14、F15、F16 |
| T14-003 | T14 | F16、NF22 |
| T05-006 | T05 | F04、F05、F06、CR03、CR04、CR06、CR10 |
| T06-017 | T06 | F07、CR04、CR09 |
| T07-004 | T07 | F07、F08、F10、CR09 |
| T01-026 | T01 | F03、F10、CR11、CR16、CR18 |
| T01-027 | T01 | F08、F09、F10、CR13、CR16、CR18 |
| T01-028 | T01 | NF22、CR01 |
| T01-029 | T01 | F15、CR02 |
| T10-009 | T10 | F03、F04、CR11、CR12、CR14 |
| T09-007 | T09 | F08、F09、CR13、CR14 |
| T10-010 | T10 | F03、F04、CR11、CR12 |
| T09-008 | T09 | F08、F09、CR13 |
| T06-018 | T06 | F07、F10 |
| T13-010 | T13 | F04、F07、F14、CR03、CR19 |
| T13-011 | T13 | F04、F07、F09、F10、F16 |
| T14-004 | T14 | F16、CR03 |
| T12-008 | T12 | F12、F13、CR17 |
| T00-006 | T00 | CR01、CR02、CR03、CR04、CR05、CR06、CR07、CR08、CR09、CR10、CR11、CR12、CR13、CR14、CR15、CR16、CR17、CR18、CR19 |
| T08-004 | T08 | F14、CR07 |
| T00-007 | T00 | なし |
| T00-008 | T00 | なし |
