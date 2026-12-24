# W04 Codex最終監査設計001

実行者/最終判定者ともCodex。利用者が残作業を直接移管した指示を適用。Devinへ最終利用者保存物確認を委託しない。W03技術受入に加え、user-return-001の指定10語/20slide/18pt/ID/非対象保持が実保存物で一致、10回答と保存再開封が完備。現在のafter10通常画面をCodexが直接確認した後に親ACを再照合する。

## 入力と出力

run全体：poc/runs/RUN-PoC15-20261220-001/PoC15。W03/input/accepted100とA許諾、evaluation001/再計算、validator002/修正負例、corrections-main001/画像11part、manual-review001初期画面とoperations、user-return001保存実体/全2回答/直接監査/after10画面。過去失敗・途中索引・旧結果も保持し、主100/修正10/スモーク/負例を区別する。

出力はW04-final-001/evidence-manifest-001.json（path/bytes/SHA256/kind）、code-manifest-001.json（current sourceとsnapshot）、functional-audit.json（AC単位の実体確認）、audit-001.json（全件存在/bytes/hash/PNG/PPTX/ID/run/Git/前提）、index-validator-tests.json（実存在/欠落/hash不一致/旧判定の受理拒否）と最終PoC15.md、attempt008、台帳・生成一覧。

自己/循環参照を除くため新W04-final-001はevidence索引から除外し別の最終監査索引で検証。過去freezeは現在のファイル内容を観測する履歴で、利用者編集コピー/報告等の意図した変更に旧hashを要求しない。新ユーザー物は独立snapshot hashで検証。syntheticブラウザcacheは除外理由を明記し、テストprobe/結果は含める。

## 機能・人手の再照合

- AC01：100ID、50/50、11特徴の正常/欠陥対、source/input/hashとAによる5分類対応、元uncertain/チャット観点の保全。予測側assertLabelFree、正解側にのみ重大フラグ。
- AC02：3×100、保存PPTX/200PNG/各実測のID/hash、再計算/分類別/特徴別/unknownの別計上を再確認。提案閾値の未承認と各候補の合否を維持。
- AC03：修正10のUnicode全文/18pt/3方式/非対象保持、11part画像再検査、人手通常編集10・保存再開封、保存済み20slide/編集値/ID/配置/フォント/修正前保持とafter10画面を直接確認。自動検査で人手操作の回答を埋めない。
- AC04：主評価器14、修正3、blank/小glyphの実負例、独立再計算、失敗分析/代替、全索引再計算とGit除外。既知の意図的破損PPTXだけparse_error/nullとし、正常実体の失敗は停止。

機能合否と規定実験完了を別管理。幾何/COMのprecision未達、表セル原点partialを隠さない。画像100%は既知source全文/合成fixture/同レンダラの技術試験に限定し、実用性や正式採用へ広げない。

## 手順と完了判定

run W04監査→正常索引受理/実ファイル欠落・bytes変更・旧run/wrong-source拒否→全ACを実体からAND判定→全条件成立時のみDONE。tasks/READMEに従い指示書をfinishへ移し、hash不変、台帳instruction_path/contract_ref/latest_resultを更新。全他行不変、check/generate/generate --check、最終index全件再計算。未確認/不一致ならBLOCKED、無回答を承認にしない。commit/push/他タスク実行なし。
