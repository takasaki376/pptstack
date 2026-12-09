# T01-023 実行結果 attempt-001

- 実行状態：自動実験完了・通常操作確認待ち
- タスク状態：BLOCKED
- 指示書実行時パス：tasks/instructions/T01/T01-023.md、版0.1。hashはinput-snapshot.json
- 現在パス：tasks/instructions/T01/T01-023.md
- 開始UTC：2026-12-08T22:27:31.718Z。本記録生成UTC：2026-12-08T22:52:28.859Z（利用者日付JST2026-12-09）
- 作業者：Codex／通常操作確認者：利用者へ依頼済み
- 前提：T01-008 attempt-001 DONE、required_decisionsなし。T01-019/020は未到来observesでハード待ちにしない
- 入力/コード/環境hash：input-snapshot.json、environment.json、final-validation.json
- 変更：poc/src/core/alternatives、poc/src/adapters/alternatives、poc/tests/alternatives、FX05/alternatives（fixtures/expected）、比較報告、当該結果/台帳、必要課題/生成一覧。旧PoC実装・正解・結果を変更しない
- 証跡：[報告](../../../poc/reports/alternative-comparison.md)、poc/runs/RUN-T01-023-20261209/T01-023

## 完了条件ごとの確認

| AC | 実施・母数 | 結果 | 未確認/制約 |
|---|---|---|---|
| AC01 | A/B4責務、16境界/正解/入力hash、旧回帰との対応、未承認原基準固定 | 実施 | 閾値を正式承認しない |
| AC02 | 16境界×2候補、補助2×2、公開実終了/再実行、公開後独立再抽出 | 診断A9/16・B16/16、元方式の3危険公開を保全 | 継承実表示N/A、一般化不可 |
| AC03 | ID21×2、差分40×2、分類8、補助9×2、保護12追加10×2、別版8×2、復旧3×2、実dirty B、native38 | 自動実施済み。テスト77/77、旧属性の保存後差0/38 | 必須通常操作新8対象が未確認。空ランraw差2/8、ID旧未達維持 |
| AC04 | observes未到来/CRF後半/T01-024/025へ引継ぎ、G2/G5保留 | 実施 | 技術正式採用なし |

## 観測事実

詳細な条件/数値/失敗と代替/回帰は比較報告とaudit-001.json。Aの双方キャッシュ旧版で実P手編集が別版出力から失われた。Aの検査後stage改変/差替えで未検査hashが公開された。Bは拒否。原P/完了Dは全実験で保全し、外部更新ケースではその外部版を残した。公開後receipt前の実exit99は双方既存出力を保全して再実行停止し、自動復旧成功へ数えない。

保護は各717/717、許可4/4、拒否8/8、主12/12・追加10/10。ID追跡1593/1594、複製0/12の旧未達は未解決。差分主TP31/FP0/FN0、無変更10差0。B副次範囲2観測と空ラン保存正規化2ファイルは別集計。自動native38/38と通常操作を分ける。

初期の既存PowerPointには接続/終了せず、利用者の終了連絡後に実機検証した。初回compareの入力パス誤りを修正し元部分結果を残した。sandbox内PS拒否は承認付き同実行へ切替、設定変更なし。

## 未完了・課題・提案

- ISSUE-T01-023-01：OPEN、通常操作の新8対象回答待ち。
- ISSUE-T01-023-02：OPEN、空ランrawと表示意味差の分離。旧ISSUE-T01-005/008の問題は局所候補で評価したが旧本体は未修正のため閉じない。
- 正式共通契約・採用・範囲縮小なし。Bの欠落receiptは安全停止に限定、コピー途中障害/電源断/任意資料/継承/異種書式の書込み/macOS/他AIは未検証。
- CRF05〜10、PoC17/18統合結果は後続へ持越し。次候補は案内だけで実行しない。

## 台帳更新と終了

T01-023のみBLOCKED・latest_resultを本attemptへ同期。指示書は未完了のためinstructions/T01に保持。 管理check/generate/generate --checkと原入力・他120行保全はfinal-validation.json。基準proposed_unapproved・選定not_selectedを維持する。
