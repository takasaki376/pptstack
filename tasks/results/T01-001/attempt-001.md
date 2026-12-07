# T01-001 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書版：0.1／SHA-256：62c3c14b5e6f6aaf4e8b99a370329afd0023aff3c05358df6c38bb15622eaa6b
- 実行時指示書：tasks/instructions/T01/T01-001.md。現在：[tasks/finish/T01-001.md](../../finish/T01-001.md)。本文不変で移動。
- 入力版・hash／開始時刻／コード版：[input-snapshot.json](input-snapshot.json)に開始時台帳・既存ファイルhash・Git HEAD/状態を保存。開始時HEADはabdf8ab5a1c9d2d897aee07fc24e7318a90c2a39、作業ツリーはクリーンだった。
- 終了日時（Asia/Tokyo）：verification.jsonの最終観測時刻を参照。
- 作業者／確認者：Codex／Codexセルフレビュー
- 前提：T00-002・T00-004・T00-005の台帳latest_resultと出力を確認。全てDONE、必要決定なし。実験・人手確認成立までDONEから推測しない。
- 入力PLAN版0.1、原文/節/行・SHA-256と抽出範囲は各manifest/criteriaにも保持。原資料・要件本文を変更していない。
- 証跡：[verification.json](verification.json)、[準備検査ログ](preparation-check.txt)、[独立照合](independent-check.json)、[管理検査](check.json)、[生成比較](generation.txt)。

## 出力・変更ファイル

指定7ファイル：

- [poc/config/criteria.yaml](../../../poc/config/criteria.yaml)：150 criterion-ID。原文/節/行/hash・版・指標・値・単位・比較式・対象母数、機能/性能目安/測定手順等の区分。全件未承認提案、実測null・未評価。
- [poc/config/execution.yaml](../../../poc/config/execution.yaml)：作業ルート・出力先・候補方式・タイムアウト・反復/終了コード・情報/保存条件と実行前ゲート。実験有効化はしていない。
- [poc/cases/manifest.yaml](../../../poc/cases/manifest.yaml)：18PoC＋横断4の22対象、担当/集約・依存・FX/独立正解・母数/操作群/算定規則・期待挙動/終了コード・必要証跡・手作業。
- [poc/fixtures/manifest.json](../../../poc/fixtures/manifest.json)：FX01〜14の作成担当・予定パス・独立正解作成方法・未作成/確認待ち。実データ・hashは未作成なのでnull。
- [poc/environment/environment.json](../../../poc/environment/environment.json)：W1/C1の取得メタデータ、未確認/未確保のW1/C1/C2/W2、将来M1を分離。
- [poc/environment/manual-actions.md](../../../poc/environment/manual-actions.md)：共通10項目＋FX14件の24手作業項目。対象画面/ファイル、操作・期待値、解決時点、担当未定を記録。
- [poc/config/README.md](../../../poc/config/README.md)：設定の読み方・再現/検査方法・未承認/未実施声明・限界。

付随更新：

- 当該attemptと証跡。build-preparation.mjsは当該結果内の準備データ生成補助、verify-preparation.mjsは独立した読取検証用。PoCエンジン・実験ランナー・本番Schemaではない。
- 台帳の当該行status/latest_result/instruction_path/contract_refと進捗要約、3派生物を既存管理ツールで再生成。
- ルートREADMEの成果物・現在状態・次候補を同期。
- tasks/instructions/T01/T01-001.md → tasks/finish/T01-001.md。ルート内・衝突なしを確認し本文hashを保全。

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 18PoC＋4横断とFX14を担当・基準・証跡・依存付きで登録 | PLAN§5/7/8/10とEXEC§3〜8、台帳poc_mapping/fixture_ownershipを照合。全ID/担当/FX/criterion/手作業参照を検査 | 22対象・FX14件、150基準、24人手項目。PoC02初回T01-003/最終T01-022、PoC08最小T01-002/全件T01-013。FX05初期T01-006/保護追加T01-007を分離 | criteria/cases/fixtures、preparation-check.txt、independent-check.json | 全FX実体/独立正解未作成。担当はタスク単位、人手の実担当は未定 |
| AC02 | PLAN由来の閾値・反復・母数・期待動作と承認状態 | 元節の全文/基準原文/出所hashを保持し、独立30閾値サンプル・6算術期待値確認と全ID/状態照合 | 全150基準がproposed_unapproved・承認記録null・実測null。正常試行と性能の予熱1＋5測定、AI未見40枚×3評価を別管理。未知の独立ケース数はnullと算定規則を保持 | verify-preparation.mjs、independent-check.json、各原文参照 | 原PLANで不明なPoC01異常第5名称等は局所具体化案/実行前確認として残す。正式な基準承認は未実施 |
| AC03 | 採取環境・未確保環境・人手作業と後続阻害を分離 | 非秘密のOS/CIM・レジストリ・ファイル版・プロセスパス・フォント登録・既存ツールを読取調査し、null/理由と実行前ゲートを確認 | Windows11 Home/10.0.26300/x64、メモリ33009656KiB、CPU Ultra7 255H。Office登録/ファイル版16.0.20625.20174 x64、373フォント登録。VS Code1.149.0/拡張26.1201.41126等はメタデータ確認。通常起動/ライセンス/有効DPI・C1実起動経路・C2対象アプリは未確認、W2未確保 | environment.json、manual-actions.md、execution.yaml | Office/ChatGPT画面の操作・実往復や別Office環境の確保は未実施。準備は完了可能だが実験READYではない |
| AC04 | 実験なしで配置・パス・試行設定が整合 | 7出力JSON/Markdownの生成比較、準備スクリプト照合、管理検査、原資料/台帳の保全比較、リンク・差異検査 | 7指定出力成立。実験0・アプリ起動0、FX実データ/PPTX/PoCコード/正式Schemaなし。タイムアウト300/900/600秒は局所暫定のハング防止と明示 | 準備/管理ログ、verification.json | 能力/性能/編集性の合否を確認したものではない |

## 観測事実

- 元PLANの18個別節と4横断、FX14仕様、共通手順、測定定義、未決定を読み、基準原文と出所を保持した。既存の一括実行指示をそのまま実行していない。
- PoC03は18レイアウト、PoC05は24、PoC06は78、PoC07は7種＋2表、PoC08は代表20枚×3出力、PoC09は開発20/未見40×3と各品質10修正、PoC11は30変更/無変更10、PoC12は基本12＋追加失敗群、PoC13は6、PoC14は9、PoC15/16は各100＋修正10、PoC17は10、PoC18は12＋確認後3修正を維持した。
- PoC10の各操作、PoC11/12の追加境界群、X01の設定割当等は独立ケース数が未定。操作群と列挙/重複確認規則を記録し、総数を架空値にしなかった。反復・phase・attemptをcase-idに識別可能な規約とした。
- PoC01の異常5枠は維持。原PLANの第5条件名は明確でないため、EXECのパス境界とT01-002のフォルダ逸脱防止を根拠にoutside_folderを局所案として記録した。正式要求の創作・承認とはせず、MAN-10で実行前に確定する。
- PoC18の抽出段階と、PoC12/17成立後の人手確認済3修正を分離。PoC07はPoC06の最小チャート基盤を使う条件とし、全件完了の循環を作らない。
- 環境CIMの通常権限取得はアクセス拒否。読取専用コマンドの権限確認後にOS版・ビルド・メモリを取得した。保護・設定・管理権限の変更は行っていない。
- CPUの全プロパティ読取では型変換警告があったため、必要値のみをレジストリGetValueで取得し直した。CPU名の採取結果と警告を環境成立の判定に混同していない。
- Officeの製品登録、更新チャネルURI、x64、実行ファイル版は読取のみ。PowerPoint通常起動・ライセンス・再開封・編集は未実施。有効画面DPIはnull、レジストリ保存DPI96とは別記。
- ChatGPT名のプロセスの一部はOpenAI.Codexパッケージ由来。C2の対象ChatGPTデスクトップとみなしていない。Codexパッケージ版26.1123.13983.0とバイナリのProductVersionは分けた。C1の複数経路から今回の起動元を推定していない。
- 保存期間・保管/削除担当・実保存先確認は未決定、実資料と外部送信は不可の既定。未導入候補を稼働済み/採用済みにしていない。

## 実施した検証

```text
node tasks/results/T01-001/build-preparation.mjs --check
node tasks/results/T01-001/verify-preparation.mjs
node tools/task-management/cli.mjs check --json
node tools/task-management/cli.mjs generate
node tools/task-management/cli.mjs generate --check
node docs/requirements/build-requirements.mjs --check
```

初回は準備用ビルダーを--checkなしで実行し6ファイルを生成。environment.jsonは実調査から別途記録し、ビルダーで上書きしない。後続で実際のケース/設定を具体化したら、現準備スナップショットを無条件再生成しない。

全22/14集合、150基準の提案/未測定、全参照・担当、30の独立閾値・6算術参照、phase/反復・FX05分担、実験なしの検査はPASS。管理台帳はエラー0・警告0、3派生物の2回生成hash一致と差異検査成功、既存要件検査とgit diff --checkもPASS。ローカルMarkdownファイルリンク1687件は欠落0。他101タスク行・決定情報・原資料8件を保全し、許可変更/移動以外の既存64ファイルが開始時hashと一致。実測はverification.jsonに保存した。これは準備内容の整合検査でありPoC機能の試験成功ではない。

## 推測・提案

PoC01第5異常条件の局所案と、ローカル監視300秒・負荷900秒・接続600秒を暫定設定として記録した。これらの監視値はPLANの60秒/180秒という性能目安を変更しない。COM＋Python/pywin32等は候補であり、正式選定・新規導入・基準承認は行っていない。

## 未完了・課題・制約

- 当該準備タスク内の未完了・阻害なし。未確保/未確認環境を列挙してDONEにできるという指示に従う。
- T01-002等の実験前に、W1の通常起動/ライセンス/通常操作、有効画面倍率・Office言語、C1実経路/実行権限、候補ランタイム/依存版、FX/独立正解の実在と人手確認、保管場所/期限/担当を充足する。C2/W2はそれぞれ依存する試験で独立確認する。
- 具体化前の操作群・期待終了コード候補・PoC01第5条件はMAN-10で確定。未作成FXのhash/確認者を埋めず、未確認正解を正式評価に使わない。FX10の2名採点は独立エージェントによる自己評価で代用しない。
- 元要件の未収録・下位の直接割当なし等の既存制約は維持。閾値・母数・ゲートの正式承認も未実施。
- PowerPoint起動・PPTX/FX実データ生成・実験コード・本番Schema・実験・外部送信・環境導入・Git commit/pushは未実施。

## PoCの場合

本タスクはPoC準備。18PoC/4横断は全てnot_run、measurements=null、verdict=not_evaluated。対象アプリでの実験0、機能合否・基準承認・macOS実機判定なし。

## 台帳更新と終了

T01-001 DONE、latest_resultは本attempt、指示書をfinishへ移動。全102件、DONE6・TODO96。3派生物を既存管理ツールで再生成・検査する。次候補T01-002は案内のみで、後続は実行せず終了する。
