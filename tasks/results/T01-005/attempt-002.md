# T01-005 実行結果 attempt-002

- 実行状態：完了
- タスク状態：DONE
- 実行時指示書：tasks/instructions/T01/T01-005.md、版0.1。現在：[tasks/finish/T01-005.md](../../finish/T01-005.md)。本文・契約は変更せず移動。
- 実施日：2026-12-07（Asia/Tokyo）。開始・入力hash・Git HEAD/dirtyは[input-snapshot.json](input-snapshot.json)、終了時のhashと保全検査はfinal-validation.jsonを参照。
- 作業者：Codex／通常操作確認者：利用者。前提T01-002 DONE、必要決定なし。正式技術/基準の承認はしていない。
- 再開理由：attempt-001の保存先不一致を利用者が解決。編集済み資料はpoc/fixtures/FX04に存在し、別コピーへ保全して再検査した。attempt-001は照会時点の履歴として保持。
- 保存：PPTXと生証跡はGit除外・ローカルのみ。採用判断完了まで保管、保管/削除責任者は利用者、削除別途確認、外部共有なし、バックアップ未確認を継承。

## 完了条件ごとの確認

| AC | 実施検証と実測 | 結果・証跡 | 未確認 |
|---|---|---|---|
| AC01 | 8枚80要素、事前独立正解、通常16＋自動5の21独立コピー。利用者の通常保存/全編集/入れ子残存/修復警告なしと全操作反映を確認 | 充足。spec/operations/edits、confirmation、baseline-003、snapshot-003（14のみ004）、native-002 | なし |
| AC02 | SlideID/Shape.ID/組/名前/Tags/UUID/パーツの9候補と併用候補を全21件で比較。追跡1593/1594、誤同定0、UUID重複12/12群、新規2/2・複製自動確定0/12、曖昧15観測 | 評価の実施は充足。機能は基準案一部未達。identity-summary-final-004.json | 未実施ケースなし |
| AC03 | 衝突・同形・複製曖昧5ケース＋未初期化2ケースの計7ケースで書込停止。タグ/独自UUID/パーツ/外部台帳併用と初回ID付与2代替を比較 | 充足。コード4・sentinel不変7件、ID付与後に既存80＋新規1の追跡/許可を各確認 | 本番パッチ機能は対象外 |

## 観測事実・PoC判定

PoC10／RUN-PoC10-20261207。明確な存続の追跡1,593/1,594（約99.94%）、誤同定0、重複UUID12群すべて検出。衝突1件を分母から除外せず、同形2件と複製12件は別母集団/曖昧として明記。曖昧15観測のある5ケースと未初期化2ケースでゲートを停止した。曖昧の未警告は0。新規/複製の完全自動区別は2/14に留まり、PLAN基準案は未達。規定実験と分析が完了したためタスクはDONE、機能合格や正式採用とはしない。

COM列挙79＋Open XML補完1で80要素。内側グループのCOM非公開を取得成功に数えない。利用者再保存後の基準原本はhashが変わったが、比較対象のID/構造/内容/幾何は差異0。14の9枚90要素版、保存先不一致時の診断、初期COM/グループ作成失敗は保全し、最終成功母数に混ぜない。

## 出力・検証

- [PoC10報告](../../../poc/reports/PoC10.md)／[実行手順](../../../poc/src/core/identity/README.md)／[通常操作確認](../../../poc/expected/FX04/confirmation.md)。
- FX04/base.pptx（Git除外）、edits.yaml、expected/FX04、core/identity、tests/identityを作成。manifest/config/manual-actionsはPoC10/FX04の範囲のみ更新。
- ローカル生証跡：poc/runs/RUN-PoC10-20261207/PoC10/。evidence-final-004/suite.json、各evidence-final-004に前後構造・全スライドPNG・比較・metrics・要求/ログ・出力PPTX・通常確認・manifestを保存。overlayはID照合で画素差を使わない理由付きN/A。
- ID追跡ユニットテスト15件PASS。各入力PPTXのhash不変、21操作の反映、7件の停止と14件の許可を確認。原本/利用者編集済みファイルは変更せず複写して使用。
- Node標準ライブラリ＋Windows PowerShell 5.1＋PowerPoint COM 16.0.20625.20174 x64＋標準.NET ZIP/XML。追加インストール、ExecutionPolicy変更、commit/push、外部保存なし。
- 管理/要件/生成物・diff整合と対象外保全検査はfinal-validation.json。PowerPointの既存プロセスには接続せず、所有した空アプリだけ終了。終了遅延も保全して記録。

## 制約・提案・引継ぎ

[ISSUE-T01-005-01](../../../issues/ISSUE-T01-005-01.md)はOPEN。複製親、文書名前空間、操作履歴、明示対応を併用する案を提示するが、方式・閾値は未承認。名前/位置だけの推定は行わない。AlternativeText内UUIDとアクセシビリティ説明の両立は未設計。Windows COM/パッケージ抽出はOS依存、正規化/追跡/停止のJSロジックと独立正解は共通化可能だがmacOS実機は未検証。Python head_checkは未実施で、資料の完成度評価へ代用しない。

台帳は当該行のみDONE/latest_resultを更新し、指示書をfinishへhash不変で移動。DONE10/TODO92。次候補はT01-006だが、PoC10の曖昧/衝突停止という制約を引き継いで前提を確認すること。後続タスクは実行していない。
