# T01-007 実行結果 attempt-001

- 実行状態：自動実験・分析完了、通常操作確認待ち（自動作業は完了）
- タスク状態：BLOCKED
- 指示書：tasks/instructions/T01/T01-007.md、版0.1、hash 4ef129d02dbc40ad5b93034b426a2177c898ef0badc1452bcbe9b72672a33011
- 開始：2026-12-08T13:25:05.035Z／表示日2026-12-08（Asia/Tokyo）
- 作業者：Codex／通常操作確認者：利用者へ依頼中
- 入力版/hash・Git HEAD/既存変更：[input-snapshot.json](input-snapshot.json)
- 前提：T01-006 attempt-001と固定B/P/Dのhash一致。PoC10/11の制約を継承。必要決定なし。正式技術/閾値の承認なし。

## 完了条件ごとの確認

| AC | 条件 | 実測・証跡 | 状態 | 未確認 |
|---|---|---|---|---|
| AC01 | 基本12＋未保存/外部更新/失敗/再開等と必要手動確認 | 12/12、追加10/10、代替8/8、ネイティブ19/19。cases.json・final-001 | 自動部分充足 | 通常操作の前後比較/編集保存の回答待ち |
| AC02 | 保護/許可/競合/原本/完了設計を照合 | 保護717/717、許可4/4、拒否8/8、原本/完了D喪失0、強制保存0、復旧3経路と重複反映0 | 自動照合充足 | 任意資料の保証ではない |
| AC03 | 曖昧停止・代替・未達を記録 | UUID重複/欠落2/2停止、別版案8/8。限定書込みとアプリ/保存境界を課題に記録 | 充足 | 本番/全属性/全競合タイミングは未検証 |

## 観測事実・実施検証

[PoC12報告](../../../poc/reports/PoC12.md)／[コード手順](../../../poc/src/core/protection/README.md)。基本12＝4範囲×正常/競合/削除。4正常ケースだけ許可更新を適用し、残り8は要求全体を停止。717は保護属性値の累積で、要素数/ケース数とは異なる。追加10と代替8・復旧/再実行は別母数。

Pは以前利用者が通常編集した文字版・移動版を複写。許可パッチは別ファイルへステージング→全対応属性検査→hash再照合→P/DにOSロック→新出力へMove。4正常の全公開で競合書込みをOSが拒否。既存出力を上書きしない。

実COMで未保存編集を作り、Saved=falseとメモリ文字・ディスクhashを実測。ガードはコード4、保存せず状態を保持。所有した合成試験変更だけを破棄した。保存失敗/計画中断/検査後プロセス終了の3経路を別プロセスで再開し、完了Dの再生成なし・二重反映0を確認した。

初回layout/all正常は複数ランの文字で安全停止。attempt-001を保全し、同一見た目書式だけのラン構造維持を実装してattempt-002を採用した。未保存の初回は画像パスが相対で証跡失敗。native-001を保全して絶対パスでnative-002を取得。失敗を隠して成功に数えない。

- 保護/差分/IDテスト27件PASS：[poc-tests.txt](poc-tests.txt)。
- 管理テスト43件PASS：[management-tests.txt](management-tests.txt)。
- 前提入力38件hash不変：[preserved-inputs.json](preserved-inputs.json)。
- 自動の集計・固定出力/完了D保全：[interim-validation.json](interim-validation.json)。
- ローカル証跡：poc/runs/RUN-PoC12-20261208/PoC12/final-001/と各evidence-final-001。B/P/D、保護マップ、許可パッチ、前後JSON/画像、ログ/hash、部分ステージ、checkpoint、receiptを保持。

## 変更ファイル

FX05/protection・expected/FX05/protection、core/protection・core/patch、tests/protection、PoC12報告/生証跡、ISSUE-T01-007-01。ケースmanifestのPoC12、fixture manifestのFX05/protection、executionのPoC12試用記録、当該attempt/台帳/生成一覧等。前提の共通diff/snapshotsや既存FX05三者セットは不変。

## 推測・提案・未対応

[ISSUE-T01-007-01](../../../issues/ISSUE-T01-007-01.md)をOPENで引継ぐ。局所保護マップ、限定属性のパッチ、Windowsロック/同一ボリュームMoveで検証。表/グラフ書込・埋込ブック整合・テーマ/マスタ継承等は未対応。任意アプリの全未保存監視/起動競合、ネットワーク/クラウド/電源断/macOSは未検証。一般パッチ時はPowerPoint起動中なら未確認として止め、利用者資料へ接続しない。

追加導入・実行ポリシー変更・外部送信・commit/push・利用者プロセス一括終了なし。PPTX/PNG/生証跡はGit除外・ローカル保管。保存期間/保管削除担当/削除別途確認/バックアップ未確認は既存合意を継承。

## 現在の再開点・終了条件

通常操作の確認用2組をpoc/fixtures/FX05/protection/reviewへ準備し、manual-review.mdを添えて回答依頼済み。回答前にDONE/正式合格としない。確認後に結果/台帳・一覧を確定し、DONEなら指示書をfinishへhash不変で移動する。次候補T01-008は未実行。

## 今回の保存・再開点

通常操作の回答がまだ届いていないため、2026-12-08にBLOCKEDとして保存した。[ISSUE-T01-007-02](../../../issues/ISSUE-T01-007-02.md)に必要な操作・解除条件を記録。実験・分析・回帰・管理検査は完了し、技術採用ではなく残る人手検証だけを待つ。回答後は新attemptで記録/問題対応を行い、必要条件を満たした時点でDONE・finish移動・一覧更新を行う。
