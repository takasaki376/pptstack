# 未収録・未確定・承認不明の一覧

2026-12-07／T00-002。[requirements.yaml](requirements.yaml)のopen_itemsから生成。

既知範囲の整理は完了可能。依存する後続作業の開始・確定時に解決する。全後続を一律停止するものではない。

## OI-001 F16末尾の切断

F16-09の説明が「修正時の変更内容」で切断。続きと追加行の有無は不明。F16-01〜08は取得済み。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T11-002、T11-006、T13-004、T13-009
- 必要入力・解除条件：元統合回答のF16表末尾以降と報告・履歴の詳細。提供原文4.5/4.7/4.15の既知要件で補足するがF16-09の原文を補作しない。
- 解決時点：報告仕様・受入基準を確定する前
- 出所：[docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)／[docs/sources/開発引き継ぎ依頼_提供原文.md](../../docs/sources/開発引き継ぎ依頼_提供原文.md)

## OI-002 BR全原文・対応が未収録

BR-001〜183の全文・F/NF等との一対一対応はない。183件網羅済みとはしない。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T00-004、T13-001、T13-004、T13-009
- 必要入力・解除条件：BR全文と正規対応表。取得不可なら取得済み体系を基準とする範囲・限界を明示して要件確認。
- 解決時点：BR単位の網羅性を要求する検査・受入の前
- 出所：[docs/planning/source-notes.md](../../docs/planning/source-notes.md)／[docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)

## OI-003 E01〜26等の未取得詳細

Eの原文定義・項目対応は未収録。37図解からE番号を推定しない。仮置きD01〜07とは別。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T03-001、T07-002、T09-002、T13-004
- 必要入力・解除条件：E01〜26の原文・意味・関連データ定義。依存項目を特定して追加取得。
- 解決時点：該当データ契約・描画操作の正式設計前
- 出所：[docs/planning/source-notes.md](../../docs/planning/source-notes.md)／[docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)

## OI-004 NFの元詳細と承認根拠

NF01〜22はPLAN14.2の要約のみ。状態「確定」は資料記録であり直接承認を新規確認していない。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T01-001、T02-001、T13-004、T13-008
- 必要入力・解除条件：元NF表の全文・限定条件と必要な承認記録。設計案NF11/13/15/21、設計方針NF17を確定に昇格しない。
- 解決時点：NFの詳細受入条件・重要契約確定前
- 出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)／[docs/planning/source-notes.md](../../docs/planning/source-notes.md)

## OI-005 品質の既定値・閾値・負荷

品質Bは名称として標準。既定値の承認は不明。PLANの閾値・母数・ゲート・採点重みは提案。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T01-001、T01-018、T01-021、T11-001、T11-003、T13-004
- 必要入力・解除条件：品質既定値、各評価閾値・必要母数・処理時間・AI利用量の提案と承認。暫定試験は明示指定と暫定判定。
- 解決時点：正式合否・品質保証値の採用前
- 出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)／[docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)

## OI-006 マスタ階層と候補数

旧M01〜10は分類案として保持。今回M01〜17仮分類との対応・優先順は未確定。レイアウト21程度等の新候補規模はCR08参照、v1必須件数ではない。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T08-001、T08-002、T07-002、T07-003
- 必要入力・解除条件：マスタ分類・優先順・強制規則の具体案と明示承認、初期ライブラリ定義。旧37図解は保持し、v1の5〜10優先候補と将来81以上候補を別管理。
- 解決時点：共通マスタ契約・正式登録仕様確定前
- 出所：[docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)／[docs/sources/開発引き継ぎ依頼_提供原文.md](../../docs/sources/開発引き継ぎ依頼_提供原文.md)

## OI-007 スキル物理分割と共通データ

SK01〜13は論理分類案。レジストリ、JSON正本/Markdown生成、ID埋め込み、三者比較、共通APIは設計案。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T02-002、T03-001、T10-002、T10-004、T12-002
- 必要入力・解除条件：設計案・PoC根拠・必要な決定承認。論理分類数を物理ファイル数に固定しない。
- 解決時点：重要な共通契約確定・本番実装前
- 出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)／[docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)／[docs/sources/開発引き継ぎ依頼_提供原文.md](../../docs/sources/開発引き継ぎ依頼_提供原文.md)

## OI-008 技術と対応環境の未選定

言語・COM方式・接続・配布・Office版は未決定。ChatGPTデスクトップは独立実証が必要。macOS実機は将来。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T01-001、T01-003、T01-022、T01-025、T02-001、T14-001
- 必要入力・解除条件：環境実測・連携実証・代替比較と技術選定承認。PoC失敗だけでMVPを縮小しない。
- 解決時点：正式技術採用と対応環境保証前
- 出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)／[docs/sources/開発引き継ぎ依頼_提供原文.md](../../docs/sources/開発引き継ぎ依頼_提供原文.md)

## OI-009 情報境界・保存・復元の細部

AI提供と外部送信は別許可。保護・競合・原本保存・エラー復旧・証跡期限の詳細は未確定。機密自動検出は必須ではない。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T00-005、T02-002、T04-001、T12-002、T13-008
- 必要入力・解除条件：情報許可・証跡保存期限・原本保全と競合/復旧契約の具体案と必要承認。
- 解決時点：実資料利用・外部送信・本番同期前
- 出所：[docs/sources/PowerPointプラグイン_技術検証計画書.md](../../docs/sources/PowerPointプラグイン_技術検証計画書.md)／[docs/sources/workshop-requirements-preview.md](../../docs/sources/workshop-requirements-preview.md)／[docs/sources/開発引き継ぎ依頼_提供原文.md](../../docs/sources/開発引き継ぎ依頼_提供原文.md)

## OI-010 段階MVPと追加出力の未確定仕様

v1優先パターンの採否/成熟度、v2/v3割当、53判断基準本文、25検討対象の詳細、17仮分類と旧分類の対応、Marp/HTML手編集同期、描画差許容・実験母数/閾値、将来環境の実在能力は未確定。

- 状態：未解決。T00-002の阻害なし。
- 影響タスク：T05-006、T06-017、T07-004、T08-001、T10-009、T09-007、T01-026、T01-027、T01-028、T01-029
- 必要入力・解除条件：利用者と検討中の論理仕様、追加PoCの計画/実測、各重要契約の明示承認。未提供の詳細を補作しない。
- 解決時点：各対象の詳細設計/正式採用/受入の前。計画更新そのものの阻害ではない
- 出所：[docs/sources/development-direction-change-2026-12-07.md](../../docs/sources/development-direction-change-2026-12-07.md)
