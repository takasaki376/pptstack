# T01-016 実行結果 attempt-002

- 実行状態：必須人手待ち／タスク状態：BLOCKED
- 担当：Codex。利用者の明示指示でT01-016の残作業を直接引継。別IDは対象外。Devinは使用しない。
- 開始：2026-12-20T09:04:44.501Z。現行契約0.1とW01-review-003の失敗・不足を引継。閾値/要件/技術承認は変更しない。
- 入力・旧コード保全：input-snapshot-002.json、poc/runs/RUN-PoC15-20261220-001/PoC15/input/。過去attempt/runは上書きしない。
- 手順：W01-runbook-001.md。正常対照の行間と寸法、frame観測、XML継承値、評価器を局所修正し、保存再開封と画像を再確認する。W01受入後にW02へ進む。

| AC | 現在 | 未完了 |
|---|---|---|
| AC01 | 100領域/25枚の保存再開封・COM/XML照合100/100、11特徴の意図対、独立入力。配布物/通常表示25画面をCodexレビュー | 人手正解100。50/50は意図であり未確定 |
| AC02 | W01 core2/2受入、正常と実異常4種の受理/拒否5/5 | 3候補×100正式評価、画像代替実証 |
| AC03 | 未実施。今回はユーザーへ修正を依頼しない | 検出後10修正/通常編集/前後20画面/保存実体確認 |
| AC04 | 旧失敗保全、W01局所負例、フォーム7/7、現証跡索引/管理検査 | 主100件の全必須負例、代替/最終索引 |

## 観測事実と証跡

指示書0.1はtasks/instructions/T01/T01-016.mdのまま。入力/コードhashはinput-snapshot-002.json、各trial/generation/process JSON、human-wait-002/code-manifest-001.json。旧中断報告はreport-before-002.md、開始時の本記録はworking-snapshot-002.mdへ保全。

- W01-review-004.md：行間0/矩形変化/frame観測/XML継承を修正。trials/004は002の生成/COMを入力/コード/hash一致確認で再利用し、XML/画像を再実行。2/2 core成立。
- System.Drawing画像候補は正常recall0.4865 < 固定閾値0.5で不合格。blank拒否やink不変のbottom変異を有効画像負例成功としない。PowerPoint参照描画代替は未実証。閾値緩和なし。
- W02/generate/source.pptx、generation.json、generate-audit.json：保存再開封COM/XMLの全文/18pt/行間/方向/折返し/寸法100/100一致。prototype失敗の表セルsetterを修正、縦書きのslide外混入を主100前の入力新版で修正し旧版保全。prototype-003の12/12受入後だけ100生成。
- W02/ui-001/GT-slide-001～025.pngをCodexが直接確認。中央白スライドのページ/R番号/本文は有効。周辺サムネイル/灰色領域にPrintWindow再描画残像があり、資料本文の判定から除く。原本hash不変、所有アプリのみClose/Quit、終了後POWERPNT0。初回HWND null失敗も保全。
- W02/review：事前編集コピーreview-edit.pptxは原本と同hash。index.htmlは100空欄/要求全文/判定/分類/重大欠落/理由。manual-checklist.mdに25枚100ID・対象・操作・期待値・画面名・保存再開封を記載。form-test-002で正常受理/矛盾拒否/途中保存/100ID出力/未回答維持など7/7。合成テスト回答を人手正解へ転用しない。Edge試験001は結果なしとして保全。
- W02-review-001.mdで配布準備を受入。境界±1pt等で意図と人手が不一致でも回答を合わせず、旧入力/回答を保全して必要対象だけ再確認。
- human-wait-001は監査コードでphysical_idをidと読んだため100不一致。保存物の機能不合格とは別。schema確認後human-wait-002で実PPTXのslide/shape/parent/cell対応を再照合。失敗監査を保全。

## 再開条件・未完了

人手正解100件/保存再開封の回答待ち。reviewのindex.htmlとreview-edit.pptxを確認し、human-ground-truth-return-001.jsonを保存して実保存先を連絡。今回、修正10件の編集は依頼していない。回答後Codexがユーザー保存PPTX/JSON/画面をhash付き新番号コピーへ保全し、100ID/全文/書式/位置/非対象保持と画面を直接照合してからW03へ進む。

未実施（主比較/10修正）・未回収（人手正解）・機能不合格（画像候補）を分離。PoC全体の合否/正式採用は未判定、提案閾値の承認なし。macOS/他Office/任意資料は未検証。時間/トークン/費用削減は未測定。

## 管理

変更はPoC15専用src/adapters/core/tests/fixtures/expected、T01-016指示書/planning/results、PoC15報告、当該台帳行と生成一覧。既存他タスク変更を保全。最新結果は本attempt、状態BLOCKED（承認待ちREVIEWではない）。管理検査はhuman-wait-002/management-checks.json、証跡監査は同audit-001.json。指示書をfinishへ移さず、他IDへ進まない。
