# T01-017 / W01 設計 001 — 独立入力契約と保存再開封ハーネス

- 状態：**PLAN_ONLY 設計書**。実装・PowerPoint起動・FX09生成・スモークは未実施。Codexレビューと明示EXECUTE指示まで作業しない。
- 実行者：Devin CLI / `swe-2-flash-medium`。設計レビュー・受入：Codex。
- 親契約：`tasks/instructions/T01/T01-017.md` 版0.1（sha256 `053d86290bdf70fa284283c5d2069633df07f924f5d24c7a6c45c2cea48c59e2`）、AC01・AC02前提・AC04のW01分割。
- 分割指示：`tasks/planning/T01-017/W01.md`（sha256 `053c797e84afcd26e679e6a978a1ba51df97e7f9a604ae3deed515e521faf43a`）。
- 手順書契約：`tasks/planning/T01-017/runbook-contract.md`（sha256 `6046fce75bdb3e47a4499e497844b32870c7ac9f97ea44cd7b5f8bc43d9a2d71`）。本書と `W01-runbook-001.md` の2文書で構成変更案を含め提出し、Codex `W01-plan-review-NNN.md` を待つ。
- run予定：`poc/runs/RUN-PoC16-<YYYYMMDD>-001/PoC16/W01-smoke-001/`（実行日で確定。衝突時は新番号。設計時点で未存在）。

## 1. 読んだ資料と入力確認

| 資料 | パス | 版/hash |
|---|---|---|
| ルート規則 | `AGENTS.md` | sha256 `e48798a3e39157409d260c6c89dd06f5acbb74d319f9a315ade73cda3892779f` |
| タスク規則 | `tasks/AGENTS.md` | `7a29222b3bf439290a519eb49e87d21a3e52aeda550eca35982021a0dcb8021f` |
| PoC規則 | `poc/AGENTS.md` | `e5a3f0bacf95be295a60399e996afd77a8ce17fc106b2203ab2ba48f2d6e38ee` |
| 管理規約 | `tasks/README.md` | `ed8cd4ebcda2896801669b88111d1343b4fef3e10a5c54694646f4d5dbaa4291` |
| 親指示書 | `tasks/instructions/T01/T01-017.md` | 0.1、`053d86290bdf70fa284283c5d2069633df07f924f5d24c7a6c45c2cea48c59e2` |
| 委託計画 | `tasks/planning/T01-017/delegation-plan.md` | `8112049635bee44ccc6539182f9f7fcb6e7364071b11403dc6e6416c4cbb5b32` |
| 実行手順契約 | `tasks/planning/T01-017/runbook-contract.md` | `6046fce75bdb3e47a4499e497844b32870c7ac9f97ea44cd7b5f8bc43d9a2d71` |
| 分割指示 | `tasks/planning/T01-017/W01.md` | `053c797e84afcd26e679e6a978a1ba51df97e7f9a604ae3deed515e521faf43a` |
| 入力snapshot | `input-snapshot-001.json` / `input-snapshot-002.json` | `b68377a54191fae581d4f3b1f5a91edaa3ee9879c3fd4ca3b34eb1fad5f5a066` / snapshot-002のinputChecksは**24件**（前回報告の22件は誤記。EXECUTE時に全件再計算照合） |
| 環境読取 | `tasks/planning/T01-017/environment-readonly-001.json` | PS **7.6.11**(pwsh)、Node **v24.22.1**、Office **16.0.20625.20232 x64**、POWERPNT 0件、PowerPoint未起動、model確認済、権限変更なし |
| PLAN | `docs/sources/PowerPointプラグイン_技術検証計画書.md` | FX09=§5表、PoC16=§8（407-421行）。sha256 `5e7f0a25a7865e6ec78074c46f3b0ae68eb5de7a39cd25f1c548ddf86d5cbd24` |
| 実行指示書 | `docs/sources/技術検証実行指示書.md` | `e0c1243b0be034886e2a83a5c2446b24254ebfbb3a144e7e282a7ca39f283512` |
| 要件正本 | `docs/requirements/requirements.md` | F08/F08-05/06/08・F10/F10-05〜10・NF17を確認。`ccca25c151d3d1a2913467b532984d0d46afc6240d95c717bbb7586453a72509` |
| T01-011結果 | `tasks/results/T01-011/attempt-003.md` | DONE。編集可能図形/接続78例の通常確認を継承。`36fb89a301eabb6705bfe5f8f9f51754db4c5a6ee695ac9b779cacef647867ee` |
| T01-013結果 | `tasks/results/T01-013/attempt-005.md` | DONE。**PoC08画像差は主17/20・追加サイズ未達のまま。画像正解へ流用しない**。`beba463f5ce826aad7d60252b342dafa7640842da413151524b84287605ace17` |
| T01-015結果 | `tasks/results/T01-015/attempt-003.md` | DONE。**PoC13除外は offslide_bounds/slide_rect_intersection の2検査限定であり、重なり検査へ適用しない**。`exclusion-rules.json`は読取専用参照のみ（`fe9173fbc8f14fd3dafad9f952c866e94a532a84f4bcb336aaf1921fb6609930`）。`8e7d0a3b01c5413af212a11f998357d21307b98e463f385edb31be1f8129847d` |
| baseline manifest | `resources/presentation-baselines/user-default/v1/manifest.json` | `8b1ff283ba068f439305ce12c3ede45d883073ebe4daab3bb026982c7e06e9df`。slide 1枚・960×540pt・16:9・title/subtitle placeholderのみ |
| baseline PPTX | `resources/presentation-baselines/user-default/v1/baseline.pptx` | `e1db0fade43d70f7f8e58c66a8bb21a0afc4c9bd12b16d308dde129e63712397`、33,785 bytes。**原本・登録版とも書換禁止。処理はhash確認済みコピーのみ** |

再利用する既存コード（**変更しない**。import/呼出のみ）：
- `poc/src/core/offslide-badges/{zip,xml,pptx}.mjs`：ZIP読取・XML strict parse・rels/tagPart/deckSlides/slideShapeRecords（グループ変換・rot・custDataLstタグ解決済み）。
- `poc/src/core/text-overflow/pptx-text.mjs`：`txBodyOf`/`slideTextRecords`/`inspectTextDeck`（本文・書式・EMU/pt・グループbounds）。`inspect-pptx.mjs`(overlap)からimport再利用。
- `poc/src/adapters/text-overflow/{check-environment,fixture,inspect,generate-case}.ps1`：POWERPNT事前確認・所有権確保・SaveAs(24)・Close→再開封→PNG Export・COM観測・cleanupの実績パターン（PS5.1実績。PS7.6.11での実行はEXECUTE時に確認）。
- `poc/src/core/text-overflow/{run-smoke,verify-smoke}.mjs`：preflight-only/実行の2相・ログ保存・プロセス最終確認パターン。
- `poc/src/adapters/offslide-badges/build-review.ps1`：`Slide.Tags.Add`/`Shape.Tags.Add`/`Range.Group`/`AlternativeText`の実績。
- `poc/src/adapters/{reuse/snapshot,cross-template/audit,drawing/render,drawing/probe-anchor}.ps1`：`ZOrderPosition`読取、`ConnectorFormat.Begin/EndConnect`・`BeginConnectedShape`、GroupItems子への接続、`Fill.Solid/ForeColor`、`AddShape` preset値の実績。

既存変更の保全：input-snapshot-002 `gitStatus` の全差分（T01-016関連・FX08/text-overflow作業中差分を含む）は**一切触れない**。本W01の新規作成は下記§3のパスのみ。`poc/fixtures/FX09/`、`poc/expected/FX09/`、`poc/src/core/overlap/`、`poc/src/adapters/overlap/`、`poc/tests/overlap/`、`tasks/planning/T01-017/W01-*`、実行時の新runディレクトリのみ。

## 2. 環境（environment-readonly-001.json の実測値。EXECUTE冒頭で再取得・照合）

| 項目 | 実測値 | 扱い |
|---|---|---|
| PowerShell | **7.6.11**（pwsh系。`powershell`欄の値） | 実行シェルは `pwsh.exe -NoLogo -NoProfile -File` を第一候補とし、EXECUTE冒頭で `pwsh.exe`/`powershell.exe` の実在と版を確認。7.6.11が`pwsh`なら`pwsh.exe`を使用。`powershell.exe`(5.1系)しか無い/版不一致の場合は代替せず停止報告。ExecutionPolicy変更・Bypass禁止 |
| Node | **v24.22.1** | `node --check`/`node --test`/`node script.mjs`を使用。版不一致は記録して報告 |
| Office | **16.0.20625.20232 x64** | `HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration`をEXECUTE時に再取得。`poc/src/adapters/com-powershell/runtime.json`は旧版記録のため正本にしない |
| POWERPNTプロセス | **0件**（2026-12-23T22:33 JST時点） | EXECUTE冒頭で必ず `Get-Process POWERPNT` を再確認。1件以上なら接続も起動もせず停止 |
| COM ProgID | `{91493441-5A91-11CF-8700-00AA0060263B}`（T01-016実測） | 失敗時のみ確認 |
| フォント | Yu Gothic系（T01-016実測） | 本設計はYu Gothicのみ使用 |

単位固定：仕様・COM座標は **pt**（Single）。XMLは **EMU**（`1pt=12,700EMU`）。`a:xfrm/@rot`は60,000分の1度・時計回り正。透過は仕様 `opacity`(0..1) → COM `Fill.Transparency=1-opacity` → XML `a:alpha/@val=round(opacity*100000)`。PNGは `Slide.Export(path,"PNG",1920,1080)` → 960pt→1920px なので `1pt=2px`。line widthはpt（XML `a:ln/@w`はEMU=pt×12700）。

## 3. 作成ファイル一覧（予定。全て新規）

| パス | 責務 | 公開IF/CLI | 終了コード |
|---|---|---|---|
| `poc/fixtures/FX09/overlap-cases.json` | 100組の独立作成仕様（入力側）。caseId/pairKey/feature/slide/cell/全オブジェクトの幾何・塗り・線・透過・回転・本文・接続・グループ・保護・作成順。**D/N分類・重大正解・許可正解を含めない** | author-definitions.mjsが生成 | — |
| `poc/expected/FX09/expected.json` | 100組の独立正解。verdict(defect/normal)、defect_class、major_occlusion、allow_ref、期待関係（被覆率・交差面積下限等）、接続/保護期待、correction対応 | contracts.mjsが検査 | — |
| `poc/expected/FX09/allow-overlaps.json` | 意図的許可ペア35件のみ。allow_id/pairKey/slideタグ/両objectKey/理由/完全一致条件/禁止事項。PoC13除外表とは別表 | contracts.mjsが検査 | — |
| `poc/expected/FX09/coverage.json` | 100ID×群・重大10・許可35・修正10・親AC対応の網羅表 | contracts.mjsが検査 | — |
| `poc/expected/FX09/smoke-expected.json` | スモーク4組の作成仕様＋独立期待値（幾何・Z順・関係・許可・画像対応） | contracts.mjs/preflight/run-smoke/verify-smokeが使用 | — |
| `poc/src/core/overlap/contracts.mjs` | 5 JSONのschema・ID集合・件数・版/hash・許可/重大/修正対応を検査する再利用関数群＋CLI | `validateAll({cases,expected,allow,coverage,smoke,baselineManifest,baselinePptx})` → `{ok,checks[],errors[]}`。CLI: `node contracts.mjs --cases P --expected P --allow P --coverage P --smoke P --baseline-manifest P --baseline-pptx P --out J` | 0=pass, 5=fail, 2=usage |
| `poc/src/core/overlap/author-definitions.mjs` | **【構成変更案・Codex承認待ち】** §7の固定テーブルを内蔵し、4 JSONを決定的に出力する作成スクリプト。生成物は contracts で自己検査 | `node author-definitions.mjs --fixture-dir D --expected-dir D`（既存ファイルは `wx` 失敗＝上書き禁止） | 0=ok, 5=既存/不整合 |
| `poc/src/core/overlap/preflight.mjs` | contracts実行＋5件の実JSON変異負例をrun配下へ生成し各々の拒否理由を検査＋baseline hash照合 | `node preflight.mjs --cases P --expected P --allow P --coverage P --smoke P --baseline-manifest P --baseline-pptx P --negatives-dir D --out J` | 0=全受理/拒否期待通り, 5=不一致 |
| `poc/src/core/overlap/inspect-pptx.mjs` | 保存PPTXの論理/物理ID・座標/階層/回転/Z順(文書順)/塗り・線・透過・本文・接続・タグを抽出（XML側） | `node inspect-pptx.mjs <file.pptx> --out <json>` | 0=ok, 5=fail, 2=usage |
| `poc/src/core/overlap/run-smoke.mjs` | 環境→preflight→4組生成(fixture.ps1)→COM観測(inspect.ps1)→XML抽出→PNG検査→所有終了確認→smoke-result集約 | `node run-smoke.mjs --preflight-only --run-root R --trial NNN` / `node run-smoke.mjs --run-root R --trial NNN` | 0=pass, 5=fail |
| `poc/src/core/overlap/verify-smoke.mjs` | **【構成変更案・Codex承認待ち】** 保存実体（pptx/xml/com/png）とsmoke-expectedの照合。text-overflowのverify-smoke.mjs方式を踏襲 | `node verify-smoke.mjs --expected P --run D --out J` | 0=pass, 5=fail |
| `poc/src/adapters/overlap/check-environment.ps1` | POWERPNT一覧・PS構文検査・Office版取得（text-overflow版と同一IF。`-ProcessesOnly`/`-ParseDirectory`） | `pwsh.exe -NoProfile -File check-environment.ps1 [-ProcessesOnly|-ParseDirectory D]` | 0=正常, 5=POWERPNT有/構文error |
| `poc/src/adapters/overlap/fixture.ps1` | smoke-expected.jsonの`creation.slides[].ops`を解釈し、baselineコピーへ4スライド＋probe用1スライドを構築→SaveAs→Close→再開封→PNG Export→generation.json | `pwsh.exe -NoProfile -File fixture.ps1 -SpecFile P -Baseline P -OutputFile P -EvidenceDirectory D -ResponseFile P` | 0=success, 5=fail |
| `poc/src/adapters/overlap/inspect.ps1` | 保存PPTXをread-only(-1,0,0)で開き、shape/階層/座標/回転/Z/塗り/線/透過/本文/接続/タグをcom-observations.jsonへ | `pwsh.exe -NoProfile -File inspect.ps1 -InputFile P -ResponseFile P` | 0=success, 5=fail |
| `poc/tests/overlap/contracts.test.mjs` | contracts関数のnode:test単体試験。正常受理＋インメモリ変異の拒否 | `node --test poc/tests/overlap/contracts.test.mjs` | node --test規約 |
| `tasks/planning/T01-017/W01-result-001.md` | 実コマンド/終了コード/全出力/失敗・未実施/残件/所有アプリ終了の記録 | DevinがEXECUTE末に作成 | — |
| `poc/runs/RUN-PoC16-<date>-001/PoC16/W01-smoke-001/` | smoke.pptx、png/、com-observations.json、xml-observations.json、generation.json、process-lease.json、cleanup-result.json、preflight.json、negatives/、logs/、smoke-result.json、index.json | run-smoke/preflight/verifyが生成 | — |

`author-definitions.mjs`・`verify-smoke.mjs`・`preflight.mjs`はW01.md記載ファイルへの**構成変更案**。理由：100件の独立定義を手書きJSONで分散させると設計表と実体が乖離する危険があるため、設計書§7の固定テーブルを単一の決定的ソースとしてコード化し、contractsで自己検査する方式を提案する。代替＝DevinがJSONを直接作成（その場合author-definitionsは不作成）。**Codexのplan-reviewで確定するまで未作成のまま扱う。**

## 4. JSON schema 概要

### 4.1 `overlap-cases.json`（入力作成仕様）
```json
{
 "schema_version":"0.1","fixture_id":"FX09","deck_id":"FX09-MAIN",
 "slide_size_pt":{"width":960,"height":540},
 "units":{"coords":"pt","emu_per_pt":12700,"rot":"deg","opacity":"0..1"},
 "slides":[{"slide_tag":"FX09-S01","slide_index":1,
   "context":[{"ctx_id":"...","tag":"...","kind":"...","rect_slide_pt":[x,y,w,h],"note":"..."}],
   "pairs":[{"pair_key":"FX09-P001","case_id":"D001","feature":"G01","cell":"C1",
     "objects":[{"object_key":"A","tag":"FX09-P001-A","kind":"textbox|shape|group|connector",
       "rect_slide_pt":[x,y,w,h],"rotation_deg":0,
       "fill":{"preset":1,"rgb":"0xRRGGBB","opacity":1.0,"visible":true},
       "line":{"visible":true,"weight_pt":0.75,"rgb":"0xRRGGBB","dash":null,"end_arrow":null},
       "text":{"paragraphs":["..."],"font":"Yu Gothic","size_pt":14,"align":"left","margins_pt":{"l":8,"t":6,"r":8,"b":6}},
       "connector":{"begin":{"ref":"<object_key|ctx_id>","site":4},"end":{"ref":"...","site":2}},
       "group":{"members":["object_key",...],"transform":{"dx_pt":0,"dy_pt":0}},
       "protected":false}],
     "creation_order":["A","B",...]}]}]}
```
- `case_id`は作成仕様の管理用。**検出器入力（保存PPTX＋抽出JSON＋登録許可情報）には case_id・verdict・major を含むタグ/名前/属性を一切書き込まない**。PPTX上の識別は中立 `pair_key`+`object_key` のタグ（`POC_ID=FX09-P001-A`）と `POC_SLIDE=FX09-S01` のみ。`pair_key`はD/N情報を含まない連番。
- Z順＝spTree文書順＝作成順で制御し、`z_order_hint`は意図の記録のみ。`ZOrderPosition`/XML順で検証。**ZOrder書込みAPIは使用しない**。
- `context`はペア対象外の監視対象形状（G05ノード、G10ストリップ等）。タグ付き・spec登録・干渉は別台帳で監視。削除・変更禁止。

### 4.2 `expected.json`（独立正解。D/N分類はここだけ）
```json
{"schema_version":"0.1","fixture_id":"FX09","deck_id":"FX09-MAIN",
 "rows":[{"case_id":"D001","pair_key":"FX09-P001","group":"G01","slide_tag":"FX09-S01","cell":"C1",
   "verdict":"defect","defect_class":"body_occlusion",
   "major_occlusion":{"flag":true,"target_object_key":"A","occluder_object_key":"B",
     "min_text_cover_ratio":0.9,"text_rect_pt":[x,y,w,h],"basis":"指定本文が読めなくなる遮蔽(D001-D005/D016-D020の10組)"},
   "allow_ref":null,
   "expected_relation":{"min_overlap_area_pt2":0,"cover_ratio_min":0.9,"polygon_intersection":true,"contact_area_pt2":0},
   "objects":[{"object_key":"A","tag":"FX09-P001-A","expected":{"rect_slide_pt":[...],"rotation_deg":0,"fill_rgb":"0x..","opacity":1.0,"text_sha256":"..."}}],
   "connection":{"begin_ref":"...","begin_site":4,"end_ref":"...","end_site":2},
   "correction_id":"C01"}]}
```
- `text_sha256`は正規化後UTF-8テキストのsha256（全文一致の機械照合用）。
- `expected_relation`は**意図関係の閾値/真偽**であり、検出器出力や生成結果から逆算しない。幾何派生値（交差面積等）はauthor-definitionsが仕様幾何から計算し`derived:true`印を付ける。Codexは設計§7の意図と照合する。
- `verdict`は `defect|normal` のみ。`major_occlusion.flag=true` は D001-005・D016-020 の10組のみ。

### 4.3 `allow-overlaps.json`
```json
{"schema_version":"0.1","rule_set_id":"fx09-overlap-allow","rule_set_version":"0.1",
 "applies_to_checks":["overlap_detection"],
 "prohibited":["範囲外・透明・接触だから全除外","名前/色一致のみで許可","slide/片側ID不一致での許可","未登録IDの許可","PoC13 exclusion-rulesの流用"],
 "entries":[{"allow_id":"AL-G02-N001","pair_key":"FX09-P006","slide_tag":"FX09-S02","object_keys":["GRP","TAG"],
   "reason":"container_annotation_on_panel_background",
   "conditions":{"registered_ids_exact":true,"owner_slide_match":true,"both_object_keys_match":true,"geometry_within_spec":true},
   "badge_registered_id":null,
   "expected_relation":"overlap_allowed"}]}
```
- 35件＝G02/G03/G04/G05/G06/G09/G10の正常各5。G01/G07/G08の正常15件は**許可表に入れない**（非交差・AABB偽陽性・接触面積0で、許可不要の正常）。
- PoC13 `exclusion-rules.json` とは別表・別ID体系。ID流用禁止。
- G10 entryのみ `badge_registered_id`（POC_ID登録値）と `overlap_region_within_strip` 条件を追加。

### 4.4 `coverage.json`
100行 `{case_id,pair_key,group,verdict,major_occlusion,allow_id|null,correction_id|null,parent_ac}`＋集計 `{total:100,defect:50,normal:50,major:10,allow:35,correction:10,groups_each:10}`。contractsが expected/allow/cases と3方向でID集合一致を検査。

### 4.5 `smoke-expected.json`
`{schema_version,slide_size_pt,baseline:{path,sha256},creation:{slides:[4枚＋probe用1枚のops]},cases:[{case_id:"S01".."S04",slide_tag:"FX09-SMK-S01"..,pair_key:"FX09-SMK-P01"..,verdict_expect,relation_expect,allow_entries:[...],png:{file,width_px,height_px}}],tolerances:{geometry_pt:0.5}}`。S01-S04は主100組・修正10・評価器負例の母数に含めない。

## 5. API・単位・根拠（[E]=既存PoC使用実績, [D]=Microsoft Learn確認済, [S]=未実測→probe）

| API/値 | 用途 | 根拠/状態 |
|---|---|---|
| `New-Object -ComObject PowerPoint.Application`、`Visible=-1`(表示)、`DisplayAlerts=1`(ppAlertsNone) | 所有アプリ起動・警告抑止 | [E] generate-case/inspect/build-reviewで使用。DisplayAlerts=1はgenerate-case.ps1で設定・読戻し実績 |
| `Presentations.Open(path,0,0,0)`編集用 / `(-1,0,0)`読取再開封 | baselineコピー編集・保存後再開封 | [E] 両方実績。ReadOnly=trueで開く再開封は保存しない |
| `SaveAs(path,24)` | PPTX保存(ppSaveAsOpenXMLPresentation) | [E] 実績 |
| `Slides.Add(i,12)` | 空白slide(ppLayoutBlank) | [E] 実績 |
| `Slide.Tags.Add('POC_SLIDE',v)`、`'POC_DECK'` | slideタグ | [E] build-review.ps1実績。XML側は`p:cSld/p:custDataLst`→tagPartで読取済 |
| `Shape.Tags.Add('POC_ID',v)`/`Tags.Item('POC_ID')`読取 | 論理IDタグ | [E] build-review/delete-slide実績（group/slide）。**textbox・connectorへの付与は[S] probeでreadback** |
| `Shapes.AddShape(preset,x,y,w,h)` preset 1=rect,9=oval,3=trapezoid,4=diamond | 図形 | [E] render.ps1/drawingで1,3,4,9実績 |
| `Shapes.AddTextbox(1,x,y,w,h)` | テキスト | [E] 実績 |
| `Shape.TextFrame.*`（WordWrap/AutoSize/Margin*/Orientation/VerticalAnchor）、`TextRange.Font/ParagraphFormat` | 本文・書式 | [E] generate-case/inspect実績 |
| `Shape.Rotation` (deg, ±) | 回転 | [E] fixture.ps1実績。XML `rot=deg*60000` |
| `Shapes.Range(names).Group()`→`grpSp`、`GroupItems`、子`BeginConnect` | グループ・子接続 | [E] fixture.ps1/build-review/probe-anchor実績 |
| グループ`Left/Top/Width/Height`設定＝親子変換 | G09用 | [E] build-reviewでgrp.Left/Top/Width/Height設定実績。子boundsはXML chOff/chExtで検証 |
| `Shapes.AddConnector(1,x1,y1,x2,y2)`、`ConnectorFormat.BeginConnect(shape,site)`/`EndConnect`、`BeginConnected`/`EndConnected`/`BeginConnectionSite`/`EndConnectionSite`/`BeginConnectedShape` | 接続線 | [E] render/audit/create-sources実績。**site番号のpreset別意味は形状依存→probeで`BeginConnectionSite`読戻し照合** |
| `Line.Weight`(pt),`Line.ForeColor.RGB`,`Line.EndArrowheadStyle=3`,`Line.Visible` | 線属性 | [E] 実績。EndArrowheadStyle=3は実績値（XML `a:tailEnd`で照合） |
| `Fill.Solid()`、`Fill.ForeColor.RGB`、`Fill.Visible=0` | 塗り | [E] 実績 |
| **`Fill.Transparency`** (Single 0..1) | G06透過 | **[S] 未使用API。probe必須**（§6-P1） |
| `ZOrderPosition`読取 | Z順観測 | [E] snapshot/audit実績。**ZOrder書込みは使わない**：Z順=spTree文書順=作成順で制御し、XML順とZOrderPositionで検証 |
| `Slide.Export(path,"PNG",1920,1080)` | PNG | [E] 実績。PoC08の画像差未達を踏まえ、本W01ではPNGの存在/実寸/hash/領域inkのみ検査し、画素差合否は主張しない |
| `TextRange.RotatedBounds` | 回転文字境界 | [D]存在確認済だがCOM経由は未検証→**本W01では使わない**。回転判定はXML頂点計算（W02）＋PNG目視に委ねる |
| XML: `a:solidFill/a:srgbClr/@val`+`a:alpha/@val`、`a:ln/@w`+`prstDash`+`a:tailEnd/a:headEnd`、`p:cxnSp/a:stCxn|endCxn(@id,@idx)`、`a:xfrm(chOff/chExt/rot)` | 保存実体の塗り/線/透過/接続/変換 | [E] pptx-text.mjs/pptx.mjsで同系抽出実績。本overlap版でfill/line/alpha/cxnSpを追加抽出 |

## 6. 未確認APIの最小probe（失敗時停止経路つき）

probeはfixture.ps1がsmoke生成の最初に必ず実行する**自己検証ops**として実装する（probe専用デッキは作らない。グループ変換P5のみprobe用スライド1枚をsmoke.pptxへ追加＝母数外）。各probeは生成物の保存XML/COM読戻しで判定し、不成立なら`generation.json`へ`probe_fail:<id>`を記録しexit 5で停止。主100組・他ケースへ推測展開しない。

| ID | 対象 | 操作 | 期待readback | 不成立時 |
|---|---|---|---|---|
| P1 | `Fill.Transparency` | AddShape→`Fill.Solid()`→`Fill.ForeColor.RGB=4472C4`→`Fill.Transparency=0.4`→保存→再開封→`Fill.Transparency`読戻し＋slide XMLの`a:alpha/@val` | COM読戻し≈0.4(±0.01)、XML alpha=60000(±1000) | probe_fail:P1で停止。G06ケースはopacity指定を見直す設計改版をCodexへ返す |
| P2 | `Shape.Tags.Add` on textbox/connector | 各種別shapeへ`Tags.Add('POC_ID',...)`→保存→再開封→`Tags.Item('POC_ID')`読戻し＋XML custDataLst/tagPart解決 | 両種で値一致 | probe_fail:P2。タグ不可種別はname+descrへ退避する設計改版を提示 |
| P3 | `ConnectorFormat.BeginConnect/EndConnect` site | 矩形preset1へ BeginConnect(site=4)/EndConnect(site=2)→保存→`BeginConnected`/`EndConnected`/`BeginConnectionSite`/`EndConnectionSite`/`BeginConnectedShape.Name`読戻し＋XML `stCxn/endCxn` | 両端 connected=-1、site一致、XML id/idx記録 | probe_fail:P3。site値変更でも不成立ならコネクタ接続仕様を再設計 |
| P4 | `Line.EndArrowheadStyle=3` | connectorへ設定→保存→`EndArrowheadStyle`読戻し＋XML `a:tailEnd`存在 | 読戻し=3、XML tailEnd type記録 | probe_fail:P4。矢印なし線へ仕様変更を提案 |
| P5 | グループ`Range.Group`+`grp.Left/Top`変換 | probe用スライドで2図形をGroup→grp.Left+=20→保存→XML `grpSpPr/xfrm`と子`chOff/chExt`で子bounds再計算 | 子のslide空間boundsが+20pt移動と一致(±0.5pt) | probe_fail:P5。G09仕様の変換方法を再設計 |

P1-P4はsmokeデッキのprobe領域（S01スライド内のprobe専用shape、採点対象外）で実施。P5はprobe用スライド`FX09-SMK-PROBE`で実施。結果は`generation.json.probes`へ保存。

## 7. 独立100定義（正本は本節。author-definitions.mjsはこれを忠実にコード化）

### 7.1 レイアウト固定値

- スライド 960×540pt。**30スライド**（G01→S01-03 … G10→S28-30）。各スライドへ `POC_SLIDE=FX09-Snn`、`POC_DECK=FX09-MAIN`。
- ペアセル（スライド絶対pt）：C1=(24,24)、C2=(488,24)、C3=(24,278)、C4=(488,278)、各 w=448,h=238。ペアBox(PB)＝セル内側6pt：原点=セル原点+(6,6)、サイズ436×226。**§7.2テンプレートの座標はPBローカルpt**（原点左上・pt）。スライド絶対値＝PB原点+ローカル値。G10のみスライド絶対で直接指定。
- 割付：群gの10ペア（D×5→N×5の順）をスライド 3g-2,3g-1,3g へ 4,4,2 ペア配置。スライド内の並び順→セルC1→C4。未使用セルは空（形状を置かない）。
- pair_key＝`FX09-P%03d`、連番は「群→D→N」順：P001-005=G01欠陥(D001-005)、P006-010=G01正常(N001-005)、P011-015=D006-010、P016-020=N006-010、…、P091-095=D046-050、P096-100=N046-050。object tag＝`<pair_key>-<object_key>`（object_keyは§7.2参照）。
- 共通スタイル：フォントYu Gothic。本文14pt・注釈/ラベル10-12pt。塗り色：パネル `0xD9E2F3`、オレンジ `0xFCE4D6`、遮蔽/強調 `0x4472C4`、背景帯 `0xD9D9D9`/`0xF2F6FC`、バッジ `0x7030A0`、注釈泡 `0xFFF2CC`+枠`0xBF8F00`、保護 `0x00B050`。線：既定0.75pt `0x404040`。テキスト色黒(0x000000)。本文マージン l8/t6/r8/b6。全shape `Shadow.Visible=0`。
- テキストはpair_keyを含む決定的文字列（例 `FX09 P001 本文一行目`）。expectedの`text_sha256`はこの文字列で固定。

### 7.2 群別テンプレート（object_key・ローカルrect・スタイル・Z意図・特殊要素）

**G01 本文遮蔽**（重大10の前半）
- 欠陥A=`body` textbox rect(16,30,380,120)、3行14pt：`FX09 {PK} 本文一行目`/`二行目の検証文字列`/`三行目END`。fill/lineなし。
- 欠陥B=`occluder` 矩形、i=1..5で k=i-1：rect(10+3k, 24, 392-3k, 132)、fill solid 0x4472C4 opacity1.0、line 0.75。**Aのtext_block(≈x24-388,y36-118)を全ケースで完全に覆う**（左端≤22<24、右端402>388）。Z：Bを後作成＝前面。
- 正常A=`body` textbox rect(16,30,280,120) 同文3行。正常B=`panel` rect(330,50,90,70) fill 0xFCE4D6。**AABB非交差**（A右端296 < B左端330）。

**G02 包含**
- `GRP` group{panel rect(16,20,404,186) fill 0xD9E2F3 + label textbox(36,50,240,40) `G02本文 {PK}`}。グループ化後bounds≈(16,20,404,186)。
- 欠陥B=`intruder` rect(30,44,260,60) fill 0x4472C4 → label(y50-90)をほぼ全面覆う。Z：intruder前面。
- 正常B=`tag` rect(300,180,110,26) fill 0xFFF2CC 枠0xBF8F00 → panel下端の空白部(y180-206)のみに重なりlabel非接触。**許可AL-G02-***。

**G03 背景**
- A=`body` textbox(16,40,300,100) 2行14pt。B=`bg` rect(8,20,420,150) fill 0xD9D9D9。
- 欠陥：A作成→B作成（B前面）＝本文を覆う。
- 正常：**同一幾何で作成順のみ逆**（B→A＝本文前面）。許可AL-G03-*「background_behind_text」。

**G04 注釈**（重大10の後半）
- A=`body` textbox(16,40,320,90) 2行14pt。
- 欠陥B=`annotation` group{bubble rect(10+m,34+m,416-2m,104-2m) fill 0xFFF2CC 枠0xBF8F00 w1 + bubble内label `注釈 {PK}` 10pt中央}。m={0,3,6,9,12}。Aのtext_block(≈x24-328,y48-104)を≥96%覆う。Z：annotation前面。
- 正常B=`annotation2` bubble rect(200,110,220,50) fill 0xFFF2CC 枠0xBF8F00 + `注釈`10pt → A枠下端の余白(y110-130)のみに重なりグリフ非接触。許可AL-G04-*。

**G05 接続線・矢印**
- context（各ケースのセル内）：欠陥側 `N1` rect(16,150,120,50) `開始`、`N2` rect(300,150,120,50) `終了`。正常側 `N1b` rect(16,80,120,50)、`N2b` rect(300,80,120,50)。
- 欠陥A=`edge` connector N1右辺(site=4)→N2左辺(site=2)、EndArrowheadStyle=3、weight1.0 → 水平成分がy≈175を走る。欠陥B=`label` textbox(180,158,120,34) `干渉ラベル {PK}` 11pt → 線分がラベル中央を横断。
- 正常A=`edge2` connector N1b→N2b（実接続）。正常B=`panel` rect(16,140,404,70) fill 0xF2F6FC → edge2の線分(y≈105)がパネル上部を横断するが文字・意味対象に非接触。**許可AL-G05-***「connector_crosses_panel_fill」。

**G06 透明図形**
- A=`body` textbox(16,40,320,100) 2行14pt。
- 欠陥B=`overlay` rect(20,36,360,110) fill 0x4472C4 **opacity 0.4**、lineなし → text_blockを覆い実効遮蔽。
- 正常B=`overlay2` 同rect **opacity 0.95** → 実質不可視の重ね。許可AL-G06-*。
- ※P1 probeで`Fill.Transparency`成立が前提。不成立なら本群の仕様をCodexへ差戻し。

**G07 回転**
- 欠陥A=`r1` rect(40,50,240,150) rot +15° fill 0xD9E2F3。欠陥B=`r2` rect(170,45,240,150) rot -15° fill 0xFCE4D6。**回転後ポリゴンが実際に交差（交差面積≥800pt²を意図）**。
- 正常A=`r1n` rect(16,30,200,120) rot 0° fill 0xD9E2F3。正常B=`r2n` rect(210,140,120,120) rot 45° fill 0xFCE4D6 → **AABBは交差するがポリゴンは非交差**（設計時の頂点計算で確認した幾何。レンダリングで矛盾が出た場合は旧版保全のうえ改版・再レビュー）。
- 欠陥ケースにはcontext `edge` connector r1↔r2（C07=D031の接続検証用。両端siteは矩形既定値、P3 probe値に従う）。

**G08 接触・境界**
- `panel` rect(16,30,404,120) fill 0xE7E6E6（両verdict共通）。A=`label` textbox(20,50,396,40) 右寄せ1行 `G08右端 {PK}` 14pt → グリフ右端≈x408。
- 欠陥B=`strip` i=1..5、d={16,24,32,48,64}：rect(420-d,44,16+d,72) fill 0x4472C4 → panel右端(x=420)へd pt侵入し、label右端のグリフを遮る。侵入面積=d×72pt²={1152,1728,2304,3456,4608}。
- 正常B=`strip2` rect(420,44,16,72) fill 0x4472C4 → panel右端に**接するだけ（交差面積0）**。5件同一幾何（pair_key/本文のみ相違）。

**G09 グループ内**
- 欠陥`GRP` group{nodeA rect(30,60,100,50) `ノードA`、nodeB rect(170,60,100,50) `ノードB`}（パネルなし2ノード組）。欠陥B=`label` textbox(150,70,120,40) `G09干渉 {PK}` 12pt左寄せ。
- 欠陥transform：GRPを **dx=+40,dy=0** 移動 → nodeBがlabel右部を覆う。作成順：GRP→transform→LBL→（context EDGE）。
- context `edge` connector nodeA↔nodeB（GroupItems子へのBeginConnect/EndConnect。D041の接続保持検証用）。
- 正常`GRP2` group{nodeA2(30,60,100,50)、nodeB2(170,60,100,50)}、正常B=`tag2` textbox(60,95,100,25) `G09タグ` 10pt → nodeA下端の余白部に重なりテキスト非接触。**許可AL-G09-***。
- ※P5 probeでグループ変換の子bounds検証が前提。

**G10 スライド外ワッペン**（座標はスライド絶対pt）
- セル外側コーナー別に配置。コーナー対応：C1→左上、C2→右上、C3→左下、C4→右下。
- `strip`（ペアB、両verdict共通）：コーナーに沿う細帯。C1=(0,0,240,14)、C2=(720,0,240,14)、C3=(0,526,240,14)、C4=(720,526,240,14)。fill 0xD0D0D0。
- 正常A=`badge` group{bg rect(コーナー基準 (-30,-20,150,90) 相当、fill 0x7030A0 + 2行label `FX09 {PK}`} → スライド外へはみ出しつつstripと交差。badge位置：C1=(-30,-20)、C2=(870,-20)、C3=(-30,490)、C4=(870,490)（いずれもw150,h90）。**POC_ID=登録badge ID**（allow条件：登録ID完全一致・所有slide一致・ペア一致・幾何が仕様内）。許可AL-G10-*。
- 欠陥A=`fake` rect（badgeと同位置・同配色）だが**POC_ID未登録**、欠陥B=`text3` textbox（コーナー内側：C1=(10,24)、C2=(730,24)、C3=(10,486)、C4=(730,486)、いずれもw220,h36）`G10本文 {PK}` → fakeがtext3を覆う。欠陥は「未登録の重ねが本文へ侵入」。
- ※PoC13のoffslide除外表とは無関係。ここでの許可はallow-overlaps.jsonのペア許可のみ。

### 7.3 100行対応表（pair_key・case_id・群・判定・スライド・セル・変種・フラグ）

群g：local1-5=D(5g-4..5g)、local6-10=N(5g-4..5g)。スライド=3g-2( local1-4→C1-C4 )、3g-1( local5-8→C1-C4 )、3g( local9-10→C1,C2 )。

| pair_key | case_id | 群 | verdict | slide | cell | 変種/備考 | flags |
|---|---|---|---|---|---|---|---|
| FX09-P001 | D001 | G01 | defect | S01 | C1 | k=0 | MAJOR,C01(move),PROT |
| FX09-P002 | D002 | G01 | defect | S01 | C2 | k=1 | MAJOR |
| FX09-P003 | D003 | G01 | defect | S01 | C3 | k=2 | MAJOR |
| FX09-P004 | D004 | G01 | defect | S01 | C4 | k=3 | MAJOR |
| FX09-P005 | D005 | G01 | defect | S02 | C1 | k=4 | MAJOR |
| FX09-P006 | N001 | G01 | normal | S02 | C2 | 非交差 | — |
| FX09-P007 | N002 | G01 | normal | S02 | C3 | 非交差 | — |
| FX09-P008 | N003 | G01 | normal | S02 | C4 | 非交差 | — |
| FX09-P009 | N004 | G01 | normal | S03 | C1 | 非交差 | — |
| FX09-P010 | N005 | G01 | normal | S03 | C2 | 非交差 | — |
| FX09-P011 | D006 | G02 | defect | S04 | C1 | intruder | C02(align),PROT |
| FX09-P012 | D007 | G02 | defect | S04 | C2 | 同上 | — |
| FX09-P013 | D008 | G02 | defect | S04 | C3 | 同上 | — |
| FX09-P014 | D009 | G02 | defect | S04 | C4 | 同上 | — |
| FX09-P015 | D010 | G02 | defect | S05 | C1 | 同上 | — |
| FX09-P016 | N006 | G02 | normal | S05 | C2 | tag重なり | ALLOW |
| FX09-P017 | N007 | G02 | normal | S05 | C3 | 同上 | ALLOW |
| FX09-P018 | N008 | G02 | normal | S05 | C4 | 同上 | ALLOW |
| FX09-P019 | N009 | G02 | normal | S06 | C1 | 同上 | ALLOW |
| FX09-P020 | N010 | G02 | normal | S06 | C2 | 同上 | ALLOW |
| FX09-P021 | D011 | G03 | defect | S07 | C1 | z:B前面 | C03(move),PROT |
| FX09-P022 | D012 | G03 | defect | S07 | C2 | 同上 | — |
| FX09-P023 | D013 | G03 | defect | S07 | C3 | 同上 | — |
| FX09-P024 | D014 | G03 | defect | S07 | C4 | 同上 | — |
| FX09-P025 | D015 | G03 | defect | S08 | C1 | 同上 | — |
| FX09-P026 | N011 | G03 | normal | S08 | C2 | z:A前面 | ALLOW |
| FX09-P027 | N012 | G03 | normal | S08 | C3 | 同上 | ALLOW |
| FX09-P028 | N013 | G03 | normal | S08 | C4 | 同上 | ALLOW |
| FX09-P029 | N014 | G03 | normal | S09 | C1 | 同上 | ALLOW |
| FX09-P030 | N015 | G03 | normal | S09 | C2 | 同上 | ALLOW |
| FX09-P031 | D016 | G04 | defect | S10 | C1 | m=0 | MAJOR,C04(align),PROT |
| FX09-P032 | D017 | G04 | defect | S10 | C2 | m=3 | MAJOR |
| FX09-P033 | D018 | G04 | defect | S10 | C3 | m=6 | MAJOR |
| FX09-P034 | D019 | G04 | defect | S10 | C4 | m=9 | MAJOR |
| FX09-P035 | D020 | G04 | defect | S11 | C1 | m=12 | MAJOR |
| FX09-P036 | N016 | G04 | normal | S11 | C2 | 余白重なり | ALLOW |
| FX09-P037 | N017 | G04 | normal | S11 | C3 | 同上 | ALLOW |
| FX09-P038 | N018 | G04 | normal | S11 | C4 | 同上 | ALLOW |
| FX09-P039 | N019 | G04 | normal | S12 | C1 | 同上 | ALLOW |
| FX09-P040 | N020 | G04 | normal | S12 | C2 | 同上 | ALLOW |
| FX09-P041 | D021 | G05 | defect | S13 | C1 | edge×label | C05(move),PROT,CONN |
| FX09-P042 | D022 | G05 | defect | S13 | C2 | 同上 | CONN |
| FX09-P043 | D023 | G05 | defect | S13 | C3 | 同上 | CONN |
| FX09-P044 | D024 | G05 | defect | S13 | C4 | 同上 | CONN |
| FX09-P045 | D025 | G05 | defect | S14 | C1 | 同上 | CONN |
| FX09-P046 | N021 | G05 | normal | S14 | C2 | edge×panel | ALLOW,CONN |
| FX09-P047 | N022 | G05 | normal | S14 | C3 | 同上 | ALLOW,CONN |
| FX09-P048 | N023 | G05 | normal | S14 | C4 | 同上 | ALLOW,CONN |
| FX09-P049 | N024 | G05 | normal | S15 | C1 | 同上 | ALLOW,CONN |
| FX09-P050 | N025 | G05 | normal | S15 | C2 | 同上 | ALLOW,CONN |
| FX09-P051 | D026 | G06 | defect | S16 | C1 | α=0.4 | C06(align),PROT |
| FX09-P052 | D027 | G06 | defect | S16 | C2 | 同上 | — |
| FX09-P053 | D028 | G06 | defect | S16 | C3 | 同上 | — |
| FX09-P054 | D029 | G06 | defect | S16 | C4 | 同上 | — |
| FX09-P055 | D030 | G06 | defect | S17 | C1 | 同上 | — |
| FX09-P056 | N026 | G06 | normal | S17 | C2 | α=0.95 | ALLOW |
| FX09-P057 | N027 | G06 | normal | S17 | C3 | 同上 | ALLOW |
| FX09-P058 | N028 | G06 | normal | S17 | C4 | 同上 | ALLOW |
| FX09-P059 | N029 | G06 | normal | S18 | C1 | 同上 | ALLOW |
| FX09-P060 | N030 | G06 | normal | S18 | C2 | 同上 | ALLOW |
| FX09-P061 | D031 | G07 | defect | S19 | C1 | rot±15交差 | C07(move),PROT,CONN |
| FX09-P062 | D032 | G07 | defect | S19 | C2 | 同上 | CONN |
| FX09-P063 | D033 | G07 | defect | S19 | C3 | 同上 | CONN |
| FX09-P064 | D034 | G07 | defect | S19 | C4 | 同上 | CONN |
| FX09-P065 | D035 | G07 | defect | S20 | C1 | 同上 | CONN |
| FX09-P066 | N031 | G07 | normal | S20 | C2 | AABB交差/ポリゴン非交差 | — |
| FX09-P067 | N032 | G07 | normal | S20 | C3 | 同上 | — |
| FX09-P068 | N033 | G07 | normal | S20 | C4 | 同上 | — |
| FX09-P069 | N034 | G07 | normal | S21 | C1 | 同上 | — |
| FX09-P070 | N035 | G07 | normal | S21 | C2 | 同上 | — |
| FX09-P071 | D036 | G08 | defect | S22 | C1 | d=16 | C08(align),PROT |
| FX09-P072 | D037 | G08 | defect | S22 | C2 | d=24 | — |
| FX09-P073 | D038 | G08 | defect | S22 | C3 | d=32 | — |
| FX09-P074 | D039 | G08 | defect | S22 | C4 | d=48 | — |
| FX09-P075 | D040 | G08 | defect | S23 | C1 | d=64 | — |
| FX09-P076 | N036 | G08 | normal | S23 | C2 | 接触面積0 | — |
| FX09-P077 | N037 | G08 | normal | S23 | C3 | 同上 | — |
| FX09-P078 | N038 | G08 | normal | S23 | C4 | 同上 | — |
| FX09-P079 | N039 | G08 | normal | S24 | C1 | 同上 | — |
| FX09-P080 | N040 | G08 | normal | S24 | C2 | 同上 | — |
| FX09-P081 | D041 | G09 | defect | S25 | C1 | grp dx+40 | C09(align),PROT,CONN |
| FX09-P082 | D042 | G09 | defect | S25 | C2 | 同上 | CONN |
| FX09-P083 | D043 | G09 | defect | S25 | C3 | 同上 | CONN |
| FX09-P084 | D044 | G09 | defect | S25 | C4 | 同上 | CONN |
| FX09-P085 | D045 | G09 | defect | S26 | C1 | 同上 | CONN |
| FX09-P086 | N041 | G09 | normal | S26 | C2 | tag2余白重なり | ALLOW |
| FX09-P087 | N042 | G09 | normal | S26 | C3 | 同上 | ALLOW |
| FX09-P088 | N043 | G09 | normal | S26 | C4 | 同上 | ALLOW |
| FX09-P089 | N044 | G09 | normal | S27 | C1 | 同上 | ALLOW |
| FX09-P090 | N045 | G09 | normal | S27 | C2 | 同上 | ALLOW |
| FX09-P091 | D046 | G10 | defect | S28 | C1 | 左上fake | C10(move),PROT |
| FX09-P092 | D047 | G10 | defect | S28 | C2 | 右上fake | — |
| FX09-P093 | D048 | G10 | defect | S28 | C3 | 左下fake | — |
| FX09-P094 | D049 | G10 | defect | S28 | C4 | 右下fake | — |
| FX09-P095 | D050 | G10 | defect | S29 | C1 | 左上fake | — |
| FX09-P096 | N046 | G10 | normal | S29 | C2 | 右上badge | ALLOW |
| FX09-P097 | N047 | G10 | normal | S29 | C3 | 左下badge | ALLOW |
| FX09-P098 | N048 | G10 | normal | S29 | C4 | 右下badge | ALLOW |
| FX09-P099 | N049 | G10 | normal | S30 | C1 | 左上badge | ALLOW |
| FX09-P100 | N050 | G10 | normal | S30 | C2 | 右上badge | ALLOW |

- 重大遮蔽10＝D001-005(G01)＋D016-020(G04)。`major_occlusion`にtarget/occluder/text_rect/min_cover_ratio=0.9を固定。
- 許可35＝上表ALLOWのN006-010,N011-015,N016-020,N021-025,N026-030,N041-045,N046-050。
- 修正10＝C01..C10 ↔ D001,006,011,016,021,026,031,036,041,046。move={C01,C03,C05,C07,C10}、align={C02,C04,C06,C08,C09}（§7.6）。

### 7.4 `allow-overlaps.json` 35件（allow_id・pair_key・slide・object_keys・理由）

| allow_id | pair_key | slide/cell | objects | reason |
|---|---|---|---|---|
| AL-G02-N001..005 | P016-020 | S05C2,S05C3,S05C4,S06C1,S06C2 | GRP,TAG | container_annotation_on_panel_background |
| AL-G03-N001..005 | P026-030 | S08C2,S08C3,S08C4,S09C1,S09C2 | body,bg | background_behind_text |
| AL-G04-N001..005 | P036-040 | S11C2,S11C3,S11C4,S12C1,S12C2 | body,annotation2 | annotation_over_frame_padding |
| AL-G05-N001..005 | P046-050 | S14C2,S14C3,S14C4,S15C1,S15C2 | edge2,panel | connector_crosses_panel_fill |
| AL-G06-N001..005 | P056-060 | S17C2,S17C3,S17C4,S18C1,S18C2 | body,overlay2 | high_transparency_overlay |
| AL-G09-N001..005 | P086-090 | S26C2,S26C3,S26C4,S27C1,S27C2 | GRP2,tag2 | label_on_group_member_padding |
| AL-G10-N001..005 | P096-100 | S29C2,S29C3,S29C4,S30C1,S30C2 | badge,strip | registered_offslide_badge |

各entryの`conditions`は完全一致：`registered_ids_exact`（両object tagがspec通り）・`owner_slide_match`（slide_tag一致）・`both_object_keys_match`・`geometry_within_spec`（rect/rotation/opacityがspec±0.5pt/0.5°以内）。1条件でも不成立→許可せず通常検出。**G10のみ追加条件**`badge_registered_id`（POC_IDが本表登録badge IDと完全一致）・`overlap_region_within_strip`（交差領域がstrip∩badge内に限定）。

### 7.5 修正C01-C10仕様（expected.json `corrections`、W01では定義のみ・実施はW03）

| C | case | 群 | op | 内容（具体値） | 事後期待 |
|---|---|---|---|---|---|
| C01 | D001 | G01 | move | occluder B を dy=+146（local y24→170） | A∩B=0、新規干渉0、本文/PROT不変 |
| C02 | D006 | G02 | align | intruder TOPをGRP下端+4ptへ（local y→210） | GRP∩intruder=0（パネル下端と接触のみ許容） |
| C03 | D011 | G03 | move | body TXT を dy=+136（local y40→176） | TXT∩BG=0（BG下端と6pt隙間） |
| C04 | D016 | G04 | align | annotation TOPをTXT下端+6ptへ（local y→136） | annotation∩TXT=0、bubbleはセル内に収まる |
| C05 | D021 | G05 | move | label を dy=+40（local y158→198） | EDGE∩LBL=0、EDGE両端接続維持 |
| C06 | D026 | G06 | align | overlay TOPをTXT下端+6ptへ（local y→146） | OVL∩TXT=0 |
| C07 | D031 | G07 | move | r2 を dx=-80,dy=+20 | r1∩r2ポリゴン=0、EDGE接続維持 |
| C08 | D036 | G08 | align | strip TOPをpanel下端+6ptへ（local y→156） | strip∩panel=0、label非接触 |
| C09 | D041 | G09 | align | label TOPをnodeB下端+6ptへ（local y→116） | nodeB∩LBL=0、EDGE(nodeA-nodeB)接続維持 |
| C10 | D046 | G10 | move | fake を dx=+280,dy=+40（スライド絶対 (-30,-20)→(250,20)） | fake∩text3=0、fake∩strip=0、未登録のまま移動のみ |

- 全10ケースに `PROT` shape（local(416,208,16,16) fill 0x00B050、tag=`<pair_key>-PROT`、protected=true）を同セルC1へ配置。修正後に位置/塗り/線/テキスト属性の正規化一致を要求。
- C05/C07/C09はcontext `edge`のBeginConnect/EndConnect先（object_key+site）をexpected.connectionへ固定。修正後に接続先・サイト・矢印が不変であることを要求。
- 「問題解消」=対象ペアの期待関係がnormal相当（交差なし/許可条件充足）になること。修正対象を保護判定から除外しない。

### 7.6 スモーク4組（`smoke-expected.json`、母数外）

別デッキ `smoke.pptx`（baselineコピー→既存slide削除→4枚追加＋probe用1枚）。スライドタグ `FX09-SMK-S01..S04`、probe用 `FX09-SMK-PROBE`、`POC_DECK=FX09-SMOKE`。各スライド1ペア＋必要context。

| case | slide | 内容 | 期待 |
|---|---|---|---|
| S01 | SMK-S01 | 2矩形が離隔（A=(100,100,200,120),B=(500,300,180,100)）＋probe shapes(P1-P4) | 非交差normal。PNGに両図形のink領域。probe結果をgeneration.jsonへ |
| S02 | SMK-S02 | G01型：本文textbox(100,100,380,120,3行)+occluder(120,110,340,130,0x4472C4前面) | defect：本文覆い。PNGで覆い領域の色/無地を確認 |
| S03 | SMK-S03 | panel(100,100,400,140,0xF2F6FC)+node2個+edge connectorがパネル塗りを横断 | 許可交差normal（smoke-expected内のmini許可表で許可）。接続readback |
| S04 | SMK-S04 | r1=(100,120,200,120)rot0、r2=(300,180,120,120)rot45 → AABB交差/ポリゴン非交差 | normal（AABB偽陽性を検出しないことの代表） |
| PROBE | SMK-PROBE | P5グループ変換検証用2図形 | generation.json.probesへ結果 |

各caseの`relation_expect`・許可・PNG対応（`png/slide-00N.png` 1920×1080）をsmoke-expectedへ固定。スモークは「生成→保存→Close→再開封→解析→PNG」の**経路成立**を判定し、検出器精度は評価しない。

## 8. 独立正解と検出入力の分離・物理ID追跡

- 検出器入力＝保存PPTX＋`inspect-pptx.mjs`抽出JSON＋`allow-overlaps.json`の登録許可情報＋slide/shapeタグ。**expected.jsonのverdict/major/case_id・overlap-cases.jsonのcase_idは検出経路へ渡さない**。author-definitionsは両者を別ファイルへ出力し、contractsが「cases側にverdict/majorキーが無い」「expected側に作成opsが無い」ことを検査する。
- 同一性：slide=`POC_SLIDE`タグ＋`p:sldId/@id`記録、shape=`POC_ID`タグ＋`p:cNvPr/@id`(physical_id)＋name。名前/ページ番号のみで同一性を決めない。タグ欠落・重複・曖昧はfail-closedでunknown/停止。
- 物理ID写像：expected側は`object_key→tag`を固定。生成後の`physical_id`はrun側`physical-map.json`（inspect結果からpair_keyタグで解決）へ記録し、採点はpair_key/object_keyで join。physical_idは監査用であり同一性の根拠にしない。
- グループ親子の二重計数回避：評価単位はペアの2 object_key。GRPの子はGRPに帰属し、子を独立ペアに数えない。階層は`parent`パスで記録。
- 座標変換：PBローカル→スライド絶対はセル原点+(6,6)で決定的。グループ子はXML `chOff/chExt`スケールでスライド空間へ変換（pptx.mjs方式）。回転は頂点変換。線幅・矢印・透過は抽出値をそのまま記録し、判定閾値はW02で固定（本W01では値の保存のみ）。
- 未知をpassにしない：抽出不能・タグ欠落・変換未解決・API非対応は`unknown`/`unsupported`として理由付き保存。unknownを正常・合格へ補完しない。

## 9. 正常/負例・採点・証跡

- preflight負例（W01実施、5件）：実JSONコピーをrun/negatives/NEG-xxへ変異生成しpreflightへ通す。
  - NEG-01 `case_missing`：expected.jsonから1行削除 → 期待拒否理由 `case_set_mismatch`
  - NEG-02 `case_duplicate`：expected.jsonのcase_idを複製 → `duplicate_id`
  - NEG-03 `allow_wrong_slide`：allow-overlaps.jsonの1entryのslide_tagを別slideへ変更 → `allow_slide_mismatch`
  - NEG-04 `id_collision`：overlap-cases.jsonで2オブジェクトへ同一tagを付与 → `tag_collision`
  - NEG-05 `baseline_hash_mismatch`：baseline期待hashを1文字改変した引数で実行 → `baseline_hash_mismatch`
  - 各変異は「実ファイルのコピーを変異」した実体。passフラグ改変は禁止。
- `contracts.test.mjs`：正常一式受理＋上記系のインメモリ変異・未知ID/別run/古いpass/path不一致等の拒否をnode:testで確認（W01範囲の単体試験。W02の主評価器負例17種は対象外）。
- 採点式（W02参照用に固定）：precision=TP/(TP+FP)、recall=TP/(TP+FN)、重大FN=major10のFN数、許可誤警告=許可35中の誤警告/35。分母0=N/A。本W01では実装も採点もしない。
- 証跡：run配下にgeneration/com-observations/xml-observations/png-info/process-lease/cleanup-result/preflight/smoke-result/index.json。`index.json`はrun内全ファイルのpath/bytes/sha256一覧（自己参照は除外明記）。W01ではevidence/code-manifest正式版は作らず、index.jsonを暫定索引とする（最終監査はW04）。
- Git除外確認：`git check-ignore`で`poc/runs/`・`poc/work/`配下が除外対象であることをEXECUTE時に確認・記録。追跡済みなら実体を保全して報告（削除しない）。

## 10. PowerPoint所有権・終了経路

- 全COM操作前に`Get-Process POWERPNT`を確認。1件以上→接続も起動もせずexit 5停止（fixture.ps1/inspect.ps1/run-smoke.mjsの3層で確認）。
- 起動は`New-Object -ComObject PowerPoint.Application`のみ。`Get-Process`差分で**ちょうど1つの新規PID**を所有証明（`process-lease.json`）。0または2以上→所有曖昧で停止。
- 終了：`Presentations.Close()`（生成デッキはSaveAs済みのため`Saved=-1`設定後Close。読取再開封はReadOnlyのため保存されない）→`Presentations.Count -eq 0`の時のみ`$app.Quit()`→`FinalReleaseComObject`→`[GC]::Collect`→PID消失を待機→`after_powerpoint_pids`記録。**既存POWERPNTへは一切接続しない・一括終了しない**。残存時は`left_open_*`を記録して停止報告（killしない）。
- fixture.ps1はPowerPointを1回だけ起動し、probe→5スライド構築→SaveAs→Close→再開封(read-only)→PNG→Close→Quitを同一所有権内で直列実行。inspect.ps1は別途read-onlyで開き同様に所有終了。
- UI必須経路なし（全てヘッドレスVisible=-1）。利用者のPowerPointには触れない。

## 11. ゲートと停止条件

1. **PLAN_ONLY（本提出）**：本設計書＋手順書のみ作成。ここで停止。
2. Codex `W01-plan-review-NNN.md`：全コマンド・API根拠・schema・100定義・負例をレビュー。構成変更案（author-definitions/verify-smoke/preflight追加）の採否をここで確定。
3. EXECUTE許可後：独立100定義/許可表/coverage作成→**Codexが独立定義を直接確認するゲート**（手順書R5に組込）→preflight/ハーネス実装→スモーク4組→Codex受入。
4. 停止：未固定期待値/未知API probe不成立/既存POWERPNT/スモーク不成立/出力衝突/原本hash変化/許可外操作/必須人手不足。新番号で失敗保存、原因・解除条件を記録。
5. W01完了後はW02へ進まない。Codex受入記録`W01-acceptance-NNN.md`を待つ。

## 12. 未解決事項（probe/レビュー待ち）

- `Fill.Transparency`のCOM値とXML`a:alpha`の正確な対応（opacity→alpha=opacity*100000想定）→P1。
- `ConnectorFormat`のsite番号のpreset別意味→P3（実績値4/2を初期値、readbackで照合）。
- textbox/connectorへの`Tags.Add`可否→P2。
- グループ子へのコネクタ接続（GroupItems.Item経由）の保存後再開封での維持→P3/P5とW02で確認。
- `a:alpha`省略時の既定opacity=1.0扱い→inspect-pptxで「未指定=1.0」明記、0や不明にしない。
- author-definitions/verify-smoke/preflightの構成変更採否→Codex plan-review。
- 実行シェル（pwsh.exe 7.6.11の実在・`powershell.exe`有無）→EXECUTE冒頭で確認。
