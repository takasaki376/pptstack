# PoC13 オフスライドバッジ識別・除外・代替削除検証

T01-015／RUN-PoC13-devin-003。FX02の3サイズ（A:960×540pt / B:720×540pt / C:800×650pt）×2案（計6ケース）を対象とする。2026-12-18、利用者の表示・削除・保存再開封・警告なしの回答と18画面を受領し、Codexが編集済み3ファイルを直接検査した。**最終評価PASS、規定検証完了（DONE）**。基準はproposed_unapprovedのままであり、正式技術採用を意味しない。

## 最終確認（Codex、attempt-003）

- Devinへ再委託せず、Codexが18画像をすべて目視確認した。編集6件は案名/IDを右外で識別可能・本文非侵入、ショー6件とフルページ印刷プレビュー6件は非露出・本文保持。ロック/黒画面ではない。PNG/PDFを含む全表示確認は利用者回答で回収。
- 編集済み3資料は各1枚、P13-SLD-{A,B,C}-1 / P13-BDG-{A,B,C}-1だけ残存。案2削除、残存ラベル、本文・図形境界・テーマ・マスタ/レイアウト・ノートの保全を確認。発表者・クリック時・全スライド設定も保存XMLから確認。保存/再開封と警告なしは利用者の通常操作結果に基づく。
- user-confirmation、18画面、保存済みPPTXをhash付きで `human-review-001/` へコピー保全。各design/completion JSON/MDを同期し、削除IDは履歴へ残した。利用者選択/承認済みとは推定していない。
- `review-human.mjs` は51/51検査PASS。旧証跡299件/コード等288件のhash不一致0、対照18/18、独立自動削除6/6、判定テスト30/30、PNG/PDF比較各6/6を再確認。最終判定は人手結果を加えてPASS。
- 証跡: `poc/runs/RUN-PoC13-devin-003/PoC13/human-review-001/result.json`、最終索引 `evidence-manifest-003.json` / `code-manifest-003.json`、最終監査 `audit-003.json`。
- 手順逸脱: preflight事前未実施は是正後も履歴として残す。案内HTMLの初回依頼前配置も欠けていた（既存Markdown手順・実PNG/PDFで確認済み）。後から事前実施扱いにしない。画面と保存実体に未回収はない。外部プロジェクター実機・macOS/他AIでの一致は未検証。

以下はattempt-002時点の自動検証と人手待ちの履歴である。記載のINCOMPLETEは当時の結果を示す。

## 入力と固定

- fixture：`poc/fixtures/FX02/` の3サイズ原本。preflightでsha256照合済み。
- 期待値：`poc/expected/PoC13/`（case-manifest / expected / exclusion-rules / exclusion-rules-v001 / coverage / manual-checklist.md,csv）。旧checklistは `manual-checklist-devin001.*` として別名保全。
- 除外ルール：登録badge 6件（P13-BDG-{A,B,C}-{1,2}）＋所有slide/group一致＋描画AABB非交差のみ除外許可。`deck_group_map`（POC_DECK→ALT-X）は**PoC局所方式**としてexclusion-rules.jsonに追加したもので、正式仕様ではない。exclusion-rules-v001.json（監督側保存・map無しの版）も保全。
- レビュー資料：`poc/work/PoC13/RUN-PoC13-devin-003/review/` に editable/nobadge 各3（計6 pptx）。ShowType=1/AdvanceMode=1をbuild-result.jsonで確認済み。

## 実測結果（自動検証）

| 検証 | 結果 | 証跡 |
|---|---|---|
| 幾何検証（inspect-decks-003） | 6/6 pass。badge右12pt余白・スライド非交差・子要素2・ID一致 | `poc/work/PoC13/RUN-PoC13-devin-003/inspect-decks-003.json` |
| PNG出力（1920幅） | 12実体。editable/nobadgeのsha256が全6件一致、compare 6/6 pass（ChangedRate=0/SSIM=1.0） | `poc/runs/RUN-PoC13-devin-003/PoC13/png-002/` |
| PNG badge色スキャン | 全6件 badge_px=0（特徴色7030A0, tol24） | `image-check/image-check-result.json` |
| PDF出力＋ラスタ比較 | 6PDF・editable/nobadge各ページのラスタsha256一致、compare 6/6 pass | `poc/runs/RUN-PoC13-devin-003/PoC13/pdf/` |
| 削除試行（COM・保存→同一app再開封→枚数/ID/ShowType/AdvanceMode/保全照合） | 6/6 pass | `deletion-004/` |
| 限定除外対照 | 18/18 pass、false_exclusions=0（期待除外対象との照合で集計） | `controls-003/controls-result.json` |
| 評価器負例 | 30/30 pass（幾何・除外・group・削除・同期・証跡監査・最終判定） | `negatives/negatives-result.json` |
| preflight | pass（fail_count=0）だが**実験後の後追い実行**。事前未実施は逸脱として記録 | `poc/work/PoC13/RUN-PoC13-devin-003/preflight-002.json` |
| 証跡監査（audit-run.mjs） | 39/39 checks pass。件数・ID集合・sha256・PNG寸法(1920×1080/1440/1560)・PDF 6件×2ページ・削除6件のID/再開封/ShowType/同期/保全・人手未実施を照合。evidence/code manifest-002を自己/循環除外で作成し全hash再照合。AC01-04は機械検査から導出され全true、human={}のためfinalRunVerdict=**INCOMPLETE** | `poc/runs/RUN-PoC13-devin-003/PoC13/audit-002.json`, `evidence-manifest-002.json`, `code-manifest-002.json`, `preserved/` |

## 画像レベル負例（image-check）

- IMG-NEG-01：badge色(7030A0)の小領域(60×45px)をPNGへ注入→特徴色スキャンで検出（badge_px>0）。数値差分compareもChangedRate=1.66%/SSIM=0.96で非合格。露出を見逃さないことを確認。
- IMG-NEG-02：全面白(blank)をnobadge基準と比較→compare pass=false。blankを合格にしないことを確認。
- IMG-POS-01：正常PNG6件のbadge色スキャン全て0。画像系は負例2件＋正常1件の別母数であり、評価器30件とは合算しない。

## 限定除外の判定ロジック（実装）

- `exclusion.mjs`：登録badge ID＋所有slide一致＋group一致（POC_GROUPタグまたは `rules.deck_group_map` 経由のPOC_DECK→ALT-X。欠落は `violation_group_unknown`、不一致は `violation_group_mismatch` で**除外しない**）＋グループ合併AABBがスライド矩形と非交差、の全条件を満たす場合のみ offslide_bounds/slide_rect_intersection を除外。
- `verify.mjs`：幾何（bounds/交差/回転）と本文contentDiff。
- `deletion.mjs`：削除実施・残存ID一致・survivorラベル文言/子要素存在（欠落= `SURVIVOR_LABEL_MISSING`）・設計/報告同期（`SOURCE_HASH_MISMATCH`等）。
- `verdict.mjs`：`trialCompositePass`（reopen/preservation含む複合・fail closed）、`preservationAggregate`（notes.error等を非合格）、`auditCaseSet`（欠落/重複/別run/hash/path不一致を拒否）、`finalRunVerdict`（人手証跡・preflightをハードゲート。過去passの流用はINCOMPLETE止まり）。

## 負例テスト（別母数：評価器30件＋画像3件、全pass）

評価器負例30件（`negatives/negatives-result.json`）：

NEG-01 証跡空のAC拒否／NEG-02 ID重複STOP／NEG-03 未登録はみ出し誤除外なし／NEG-04 badge侵入1pt違反／NEG-05 出力内badge露出違反／NEG-06 blank/本文欠落diff／NEG-07a削除未実施／NEG-07b誤案削除(AFTER_IDS)／NEG-08 設計/報告stale／NEG-09 hash不一致／NEG-10 人手証跡欠落／NEG-11a-c reopen失敗・複合fail closed／NEG-12a notes.error／NEG-12b survivorラベル欠落・改名／NEG-13,14 正常受理／NEG-15a-d group不一致・欠落・一致／NEG-16a-e 証跡監査（5/6・重複・別run・hash/path）／NEG-17a-c 最終判定（stale pass不可・preflight gate・全証跡でPASS）。

## 未実施・逸脱

- **preflightを実験後に実行**（preflight-002.json, late=true）。初回preflight.mjsは `coverage-assigned` で失敗（COV-15のrequired_count=null・na_reasonあり行を未割当扱いしたため）。na_reason付き条件付きN/Aを割当済みとする判定へ修正し再実行でpass。旧preflight.jsonは保全。
- **人手確認は全て未実施**：編集6・ショー6・印刷プレビュー6の18画面証跡、PNG目視6、PDF全6ページ、手動削除3（Ctrl+S→閉じる→再開封・警告なし→最後にPowerPoint終了）。証跡・手順は `poc/expected/PoC13/manual-checklist.md` と `poc/work/PoC13/RUN-PoC13-devin-003/human-check/`（コピー3件＋HUMAN-CHECK.md）。
- `finalRunVerdict` 上、人手証跡0件の現状は **INCOMPLETE**。人手確認完了までDONE不可。

## 留意事項

- PDFのページ寸法はWinRT `Size` がDIP(96dpi)単位でありptではない（ラスタ2560×1440@scale2.0）。内容同一性はラスタ一致で確認。
- editable/nobadgeのPNG/PDFがsha256一致するのはバッジがスライド矩質外にあるためで、バッジ自体の存在はZIP/XML側（inspect-decks）と編集画面の人手確認で担保する設計。
- 旧run devin-001/002、旧出力 png/, pdf系以外の deletion/, controls/, controls-002/, deletion-002/003, preflight.json, manifest-hash-failure.json 等は全て失敗・途中経過として保全。削除していない。
