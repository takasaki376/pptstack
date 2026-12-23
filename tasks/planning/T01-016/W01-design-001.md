# T01-016 / W01 設計 001

- 状態：設計のみ。実装、PowerPoint起動、FX08生成、100件正解回収は未実施。
- 実行者：Devin CLI / `swe-2-flash-medium`。設計レビュー・受入：Codex。
- 親契約：`tasks/instructions/T01/T01-016.md` 版0.1、AC01/AC02の設計部分とW01分割。
- 基準日：2026-12-19。run予定：`poc/runs/RUN-PoC15-20261219-001/PoC15/`（設計時点で未存在。実装直前に再確認し、衝突時は新番号）。

## 1. 入力実体確認

| 入力 | 実パス | 確認結果 |
|---|---|---|
| 親指示書 | `tasks/instructions/T01/T01-016.md` | 版0.1、sha256 `a16a1be8c4e9bc9e055988bf74355d3178cd579385121fc0c04667774dcb22e9`、11,093 bytes |
| W01指示 | `tasks/planning/T01-016/W01.md` | sha256 `b9039f8ca9311e9199bc6bbcb155e231664593a43eded1cb33da729928391c8c` |
| 分割計画 | `tasks/planning/T01-016/delegation-plan.md` | sha256 `6277b8cbe6e1550bc6a9e04429368c30e846d15e6f8213627045d3059b0d293b` |
| PLAN | `docs/sources/PowerPointプラグイン_技術検証計画書.md` | PoC15は§8、FX08は§5。sha256 `5e7f0a25a7865e6ec78074c46f3b0ae68eb5de7a39cd25f1c548ddf86d5cbd24` |
| 実行指示書 | `docs/sources/技術検証実行指示書.md` | PoC15行を確認。sha256 `e0c1243b0be034886e2a83a5c2446b24254ebfbb3a144e7e282a7ca39f283512` |
| 要件 | `docs/requirements/requirements.md` | F08/F10/NF17を確認。sha256 `ccca25c151d3d1a2913467b532984d0d46afc6240d95c717bbb7586453a72509` |
| baseline manifest | `resources/presentation-baselines/user-default/v1/manifest.json` | sha256 `8b1ff283ba068f439305ce12c3ede45d883073ebe4daab3bb026982c7e06e9df` |
| baseline PPTX | `resources/presentation-baselines/user-default/v1/baseline.pptx` | manifest記載sha256と実測一致：`e1db0fade43d70f7f8e58c66a8bb21a0afc4c9bd12b16d308dde129e63712397`、33,785 bytes |
| T01-011 latest | `tasks/results/T01-011/attempt-003.md` | DONE、編集可能図形78例の通常確認を継承。sha256 `36fb89a301eabb6705bfe5f8f9f51754db4c5a6ee695ac9b779cacef647867ee` |
| T01-012 latest | `tasks/results/T01-012/attempt-007.md` | DONE、表セル/グラフ通常編集9/9を継承。sha256 `5192acf6999da88e0c794c5ef45dd4d4b9ce2999daedf2616d6c5971160e844b` |
| T01-013 latest | `tasks/results/T01-013/attempt-005.md` | DONE。PoC08画像差は一部未達のまま。視覚正解へ流用しない。sha256 `beba463f5ce826aad7d60252b342dafa7640842da413151524b84287605ace17` |

前提実体は`tasks/results/T01-016/prerequisites-001.json`でも確認済み。baseline、PoC06 immutable 6件、PoC07 manual/updated、PoC08 audit/image-results/compare-resultsはすべて`present`。ただし同JSONのlimitationsどおり、PoC08画像比較の一部未達を画像正解として再利用しない。

baseline実体は`ppt/slides/slide1.xml`が1枚、`p:sldSz cx="12192000" cy="6858000"`、`ctrTitle`/`subTitle` placeholderを持つ。960×540pt、16:9。FX08は未作成であり、開始前の実在を要求しない。

## 2. 現在環境（設計時点の実測）

| 項目 | 実測 | コマンド/終了コード |
|---|---|---|
| Node | `v24.22.1` | `node --version`、終了0 |
| Windows PowerShell | `5.1.26100.10248` | `powershell.exe -NoProfile -Command '$PSVersionTable.PSVersion.ToString()'`、終了0 |
| POWERPNTプロセス | 0件 | `powershell.exe -NoProfile -Command 'if(@(Get-Process POWERPNT -ErrorAction SilentlyContinue).Count -eq 0){"POWERPNT_COUNT=0";exit 0}else{"POWERPNT_COUNT>0";exit 1}'`、終了0 |
| Office | `VersionToReport=16.0.20625.20232`、`Platform=x64`、`ProductReleaseIds=O365HomePremRetail` | `Get-ItemProperty HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration`、終了0 |
| PowerPoint exe | `C:\Program Files\Microsoft Office\root\Office16\POWERPNT.EXE` 存在 | `Get-Item`、終了0 |
| COM ProgID | `HKLM:\SOFTWARE\Classes\PowerPoint.Application\CLSID` = `{91493441-5A91-11CF-8700-00AA0060263B}` | `Get-ItemProperty`、終了0 |
| フォント | Yu Gothic系、Meiryo系、MS Gothic系、Arial、Times New Romanをレジストリで確認 | `Get-Item HKLM:\...\Fonts` のProperty列挙、終了0 |

注意：`poc/src/adapters/com-powershell/runtime.json`はNode v24.22.1と一致するが、PowerShell `5.1.26100.9818`、Office `16.0.20625.20174`の記録であり、今回実測の`10248`/`20232`と異なる。実装時はruntime.jsonを現行値として使わず、preflightで再取得して`environment.json`へ保存する。

## 3. 範囲と禁止

- 本書はW01設計のみ。ここで停止し、Codexレビュー後の明示実行指示まで実装しない。
- 許可：`tasks/planning/T01-016/W01-design-001.md`と同配下のread-only調査記録のみ。
- 禁止：無関係変更、インストール、commit、push、既存POWERPNTへの接続/終了、他タスク実行、FX08全100件生成。

## 4. 実装配置（レビュー後に作成）

| 種別 | パス | 役割 |
|---|---|---|
| コア | `poc/src/core/text-overflow/cases.mjs` | `text-cases.json` schema検査、ID/特徴/分類の一意性、region mapping生成 |
| コア | `poc/src/core/text-overflow/pptx-text.mjs` | PPTX ZIP/XMLからshape・table cell・group・text bodyを抽出。既存`core/offslide-badges/{zip,xml,pptx}.mjs`の方式を再利用/拡張 |
| コア | `poc/src/core/text-overflow/geometry.mjs` | EMU→pt、回転AABB、slide/frame/cell内外判定、±1pt境界比較 |
| コア | `poc/src/core/text-overflow/candidates.mjs` | `geometry`、`powerpoint_bounds`、`image`の3候補を同一`region_id`集合で実行 |
| コア | `poc/src/core/text-overflow/evaluate.mjs` | 人手正解との結合、TP/FP/FN/TN、precision/recall、分類別・特徴別集計 |
| コア | `poc/src/core/text-overflow/corrections.mjs` | C01～C10の前後全文/サイズ/非対象保持/保存再開封監査 |
| コア | `poc/src/core/text-overflow/evidence.mjs` | manifest/audit、bytes/SHA256、PNG実寸、ID/run対応、Git除外確認 |
| アダプタ | `poc/src/adapters/text-overflow/preflight.ps1` | POWERPNT事前確認、環境/Office/フォント/baseline hash記録。COM起動なし |
| アダプタ | `poc/src/adapters/text-overflow/capability-probe.ps1` | 回転・縦書き・表セル・グループ・TextFrame2/RotatedBoundsの能力照会。失敗は`unsupported`として保存 |
| アダプタ | `poc/src/adapters/text-overflow/generate-case.ps1` | baselineコピーからS001/S002/FX08用PPTXを生成、SaveAs(24)、Close、再開封、Snapshot、PNG Export、所有アプリ終了 |
| アダプタ | `poc/src/adapters/text-overflow/inspect.ps1` | 保存済みPPTXをread-onlyで開き、COM文字境界/フォント/余白/行間/回転/表セル/グループを`com-observations.json`へ保存 |
| テスト | `poc/tests/text-overflow/*.test.mjs` | schema、幾何、評価器正常/負例、画像変異負例 |
| 期待値 | `poc/expected/FX08/` | `text-cases`の独立期待、`smoke-expected.json`、`region-map.json`、`ground-truth-vNNN.json`、`coverage.json` |
| fixture | `poc/fixtures/FX08/text-cases.json` | 生成入力。人手正解ではない。PPTX/PNG実体は`poc/runs`または`poc/work`へ置き、Git追跡対象を増やさない |

既存再利用：`poc/src/core/offslide-badges/zip.mjs`/`xml.mjs`/`pptx.mjs`、`poc/src/adapters/reuse/snapshot.ps1`、`poc/src/adapters/slide-images/export-one.ps1`/`export-images.ps1`、`poc/src/adapters/reuse/ImageMetrics.cs`、`poc/src/adapters/com-powershell/worker.ps1`の所有プロセス管理方式。既存ファイルは原則変更せず、必要な共通変更が出た場合は影響と回帰をCodexへ先に示す。

## 5. API・単位・schemaの根拠

### 5.1 単位換算（固定）

- COM座標・サイズ・余白・文字境界：pt（`Single`）。
- OpenXML：`a:off/@x`、`a:off/@y`、`a:ext/@cx`、`a:ext/@cy`、`bodyPr`の`lIns/tIns/rIns/bIns`、table cellの`marL/marR/marT/marB`はEMU。
- 換算：`1 pt = 12,700 EMU`、`1 inch = 914,400 EMU = 72 pt`。
- slide：960×540pt = 12,192,000×6,858,000 EMU。
- PNG：`Slide.Export(path,"PNG",1920,1080)`は1920×1080px。960pt→1920pxなので`1 pt = 2 px`としてregion cropへ使用する。別サイズへ変える場合は`px = pt * width_px / 960`で再計算し、実寸を別記録する。
- XML回転：`a:xfrm/@rot`は60,000分の1度、時計回り正。COM `Shape.Rotation`は度、時計回り正。
- XML font size：`sz`はptの1/100。COM `Font.Size`はpt。
- XML行間：`a:lnSpc/a:spcPct/@val`は1000分率（`150000`=150%）、`a:lnSpc/a:spcPts/@val`はptの1/100。`a:spcBef`/`a:spcAft`も同じ。COM `ParagraphFormat.SpaceWithin/SpaceBefore/SpaceAfter`は`LineRule*=msoTrue(-1)`なら行数、`msoFalse(0)`ならpt。

### 5.2 PowerPoint COMで使う値（資料根拠と実装済み根拠を区別）

| API/値 | 用途 | 根拠/状態 |
|---|---|---|
| `New-Object -ComObject PowerPoint.Application`、`Visible=-1`、`DisplayAlerts=2` | 所有アプリ起動、非表示、警告抑止 | 既存`worker.ps1`/`native.ps1`/`export-images.ps1`で使用済み |
| `Presentations.Open(path, ReadOnly, Untitled, WithWindow)` | baselineコピー編集は`(work,0,0,0)`、保存後再開封は`(output,-1,0,0)` | 既存`native.ps1`/`worker.ps1`で使用済み。ReadOnly=-1は既存inspectで使用 |
| `Presentations.Add(-1)`、`PageSetup.SlideWidth=960`、`PageSetup.SlideHeight=540` | 新規deckが必要な場合 | 既存`worker.ps1`/`native.ps1`で使用済み |
| `SaveAs(path,24)` | PPTX保存 | 既存複数スクリプトで使用済み。24はPoC実績値として扱い、今回も同じ出力を再検証 |
| `Slides.Add(index,12)` | 空白slide追加 | 既存`worker.ps1`/`native.ps1`で使用済み |
| `Shapes.AddTextbox(1,left,top,width,height)` | 横書きtextbox | 既存`worker.ps1`/`native.ps1`で使用済み。1は`msoTextOrientationHorizontal` |
| `Shapes.AddTable(rows,cols,left,top,width,height)`、`Table.Cell(r,c).Shape.TextFrame.TextRange` | 表セル文字 | 既存`worker.ps1`/`native.ps1`で使用済み |
| `Shape.TextFrame.TextRange.Text/.Font/.ParagraphFormat` | 全文・書式・段落書式 | 既存snapshot系で使用済み |
| `TextFrame.WordWrap=-1/0`、`AutoSize=0/1`、`MarginLeft/Right/Top/Bottom` | 折返し・自動調整・余白 | `AutoSize`値は`ppAutoSizeNone=0`、`ppAutoSizeShapeToFitText=1`、`ppAutoSizeMixed=-2`。WordWrapは`msoTrue=-1`/`msoFalse=0`。既存コードでも`-1`/`0`を使用 |
| `Shape.Rotation` | 形状回転deg | 既存`reuse/snapshot.ps1`/`cross-template/audit.ps1`で読み取り済み |
| `TextFrame.Orientation` / `TextFrame2.Orientation` | 縦書き等 | `MsoTextOrientation`: horizontal=1, upward=2, downward=3, verticalFarEast=4, vertical=5, horizontalRotatedFarEast=6, mixed=-2。設定/読戻しはスモークで確認 |
| `TextRange.BoundLeft/BoundTop/BoundWidth/BoundHeight` | 文字境界pt | Microsoft Learnでread-only・ptを確認。座標系がslide基準であることはスモークで実測確認 |
| `TextRange.RotatedBounds` / `TextRange2.RotatedBounds` | 回転込み文字境界頂点 | Microsoft Learnで8個のSingle頂点を確認。PowerShell COMからの呼出し・座標系・回転反映は未確認。能力照会で失敗した場合は`unsupported`とし、主実験へ推測適用しない |
| `Font.Name`、`NameAscii`、`NameFarEast`、`NameOther`、`NameComplexScript`、`Size` | フォント置換の観測/設定 | Name系の意味はMicrosoft Learnで確認。日本語は`Name`だけでなく`NameFarEast`等を分けて記録する。実際の読戻し値はスモークで確認 |
| `ParagraphFormat.SpaceWithin/LineRuleWithin/SpaceBefore/SpaceAfter/LineRuleBefore/LineRuleAfter/Alignment` | 行間・段落間 | Microsoft Learnで確認。`SpaceWithin`は`LineRuleWithin`により行数/ptが変わるため必ず対で保存 |
| `Slide.Export(path,"PNG",width,height)` | PNG出力 | 既存`export-one.ps1`/`export-images.ps1`で使用済み |

### 5.3 OpenXML抽出対象

`pptx-text.mjs`は少なくとも次をslide単位・shape単位で保存する。名前だけで同一性を決めず、slide index、shape `cNvPr/@id`、name、table row/column、group pathを保持する。

- `ppt/presentation.xml`：`p:sldSz`、slide順、`p:sldIdLst`。
- `ppt/slides/slideN.xml`：`p:sp`/`p:graphicFrame`/`p:grpSp`/`p:pic`/`p:cxnSp`、`a:xfrm`、`a:off/ext/chOff/chExt/rot`、`p:cNvPr`、`p:ph`、`p:tags`/custDataLst。
- text body：`a:bodyPr`（`wrap`、`anchor`、`vert`、`lIns/tIns/rIns/bIns`、`anchorCtr`）、`a:lstStyle`、`a:p`/`a:pPr`（`algn`、`lvl`、`marL/marR/indent`、`lnSpc/spcBef/spcAft`）、`a:r`/`a:rPr`（`sz`、`b`、`i`、`latin/ea/cs typeface`）、`a:t`、`a:br`、`a:fld`。
- table：`a:graphicData/a:tbl/a:tblGrid/a:tr/a:tc`、`gridSpan`/`hMerge`/`vMerge`、`tcPr/marL/marR/marT/marB`/`vert`、各`a:txBody`。
- group：`p:grpSp/p:grpSpPr/a:xfrm`の`off/ext/chOff/chExt`と子shape座標を、既存`pptx.mjs`と同じslide-space変換で解決。回転を含むgroupは`rotated_or_unresolved`として正常扱いしない。
- 未解決は`unknown`/`unsupported`で保存し、0や正常へ置換しない。

### 5.4 主要JSON schema（実装時に`schema_version:"0.1"`で固定）

`region-map.json`（検出器へ渡さない）：

```json
{
  "schema_version": "0.1",
  "fixture_id": "FX08",
  "mapping_version": "v001",
  "slide_size_pt": {"width": 960, "height": 540},
  "cases": [
    {
      "case_id": "D001",
      "region_id": "R073",
      "slide_index": 3,
      "shape_address": {"kind": "textbox", "shape_id": "12", "name": "FX08-R073"},
      "role": "body",
      "design_intent": {"defect": true, "class": "frame_overflow"},
      "features": ["boundary_pm1pt"],
      "mapping_seed": "<sha256 of fixture text-cases.json + fixed salt>",
      "png": {"path": "poc/runs/.../png/slide-003.png", "crop_px": [1200, 600, 240, 80]}
    }
  ]
}
```

`detector-input.json`（候補へ渡す唯一の入力。ラベル項目を持たない）：

```json
{
  "schema_version": "0.1",
  "run_id": "RUN-PoC15-20261219-001",
  "input_hash": "<sha256 of source pptx + xml-observations + com-observations + png manifest>",
  "slide_size_pt": {"width": 960, "height": 540},
  "regions": [
    {
      "region_id": "R073",
      "slide_index": 3,
      "shape_address": {"kind": "textbox", "shape_id": "12", "name": "FX08-R073"},
      "expected_text_sha256": "<sha256 of expected full text, not the text itself if policy requires>",
      "xml_observation_ref": "observations/xml/slide-003.json#/regions/R073",
      "com_observation_ref": "observations/com/slide-003.json#/regions/R073",
      "png_ref": "png/slide-003.png"
    }
  ]
}
```

`prediction-row.json`（候補ごと100行）：

```json
{
  "schema_version": "0.1",
  "run_id": "RUN-PoC15-20261219-001",
  "candidate": "geometry|powerpoint_bounds|image",
  "code_hash": "<sha256 of candidate implementation files>",
  "input_hash": "<same as detector-input>",
  "rows": [
    {
      "region_id": "R073",
      "status": "defect|normal|unknown",
      "defect_class": "missing_text|frame_overflow|slide_outside|null",
      "supported": true,
      "reasons": ["bound_bottom_exceeds_frame_inner_bottom_by_12.5pt"],
      "measurements": {"bound": {}, "frame_inner": {}, "slide": {}, "image": {}},
      "evidence_refs": ["observations/com/slide-003.json#/regions/R073"]
    }
  ]
}
```

`ground-truth-vNNN.json`（人手確定後のみ正式評価へ使用）：

```json
{
  "schema_version": "0.1",
  "version": "v001",
  "status": "human_confirmed",
  "reviewer": "<user or Codex-confirmed reviewer>",
  "confirmed_at": "<ISO8601>",
  "source_pptx_sha256": "<hash>",
  "png_manifest_sha256": "<hash>",
  "rows": [
    {
      "region_id": "R073",
      "case_id": "D001",
      "verdict": "defect|normal",
      "defect_class": "missing_text|frame_overflow|slide_outside|null",
      "major_body_missing": false,
      "features_observed": ["boundary_pm1pt"],
      "evidence": ["review/slide-003.png", "manual-input/v001.csv#R073"]
    }
  ]
}
```

`result-row.json`（評価器の内部行）：`runId/caseId/regionId/inputHash/codeHash/path/observations/prediction/groundTruth/status/reason`を必須とし、`status`は`pass|fail|unknown|not_run|blocked`、`reason`は固定コード列挙。例外・未実施を`pass`や0へ変換しない。

## 6. 保存再開封スモーク（W01の実証対象）

### 6.1 事前停止条件

1. `preflight.ps1`で`Get-Process POWERPNT`が1件以上なら、接続も起動もせず終了5で停止し、PID一覧を報告する。
2. baseline hashが`e1db0fade43d70f7f8e58c66a8bb21a0afc4c9bd12b16d308dde129e63712397`と不一致なら停止。
3. 出力先`smoke-001`/`smoke-002`または同名ファイルが既存なら停止し、新subrun番号を使う。
4. Node/PowerShell/Office/フォントの必須項目が取得不能なら、その項目を`unknown`として保存し、主実験へ進めない。

### 6.2 設計上の再現コマンド（実装後に作成。現時点では対象スクリプト未作成）

```powershell
# 1) COMを起動しない事前確認
powershell.exe -NoProfile -ExecutionPolicy Bypass -File poc/src/adapters/text-overflow/preflight.ps1 -ResponseFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/preflight.json

# 2) 能力照会（回転/縦書き/表セル/グループ/TextFrame2/RotatedBounds）
powershell.exe -NoProfile -ExecutionPolicy Bypass -File poc/src/adapters/text-overflow/capability-probe.ps1 -OutputDirectory poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/capability -ResponseFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/api-probe.json

# 3) S001正常ケース生成→保存→Close→再開封→解析→PNG
powershell.exe -NoProfile -ExecutionPolicy Bypass -File poc/src/adapters/text-overflow/generate-case.ps1 -CaseId S001 -Baseline resources/presentation-baselines/user-default/v1/baseline.pptx -WorkFile poc/work/PoC15/RUN-PoC15-20261219-001/S001-work.pptx -OutputFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/S001-normal.pptx -EvidenceDirectory poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001 -ResponseFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/generate-result.json

# 4) 保存済みPPTXのread-only COM観測
powershell.exe -NoProfile -ExecutionPolicy Bypass -File poc/src/adapters/text-overflow/inspect.ps1 -InputFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/S001-normal.pptx -ResponseFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/com-observations.json

# 5) S002欠陥ケース（同じ引数でCaseId/Output/Evidenceをsmoke-002へ変更）
powershell.exe -NoProfile -ExecutionPolicy Bypass -File poc/src/adapters/text-overflow/generate-case.ps1 -CaseId S002 -Baseline resources/presentation-baselines/user-default/v1/baseline.pptx -WorkFile poc/work/PoC15/RUN-PoC15-20261219-001/S002-work.pptx -OutputFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-002/S002-defect.pptx -EvidenceDirectory poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-002 -ResponseFile poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-002/generate-result.json

# 6) XML観測とスモーク判定
node poc/src/core/text-overflow/inspect-pptx.mjs poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/S001-normal.pptx --out poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-001/xml-observations.json
node poc/src/core/text-overflow/inspect-pptx.mjs poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-002/S002-defect.pptx --out poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-002/xml-observations.json
node poc/src/core/text-overflow/verify-smoke.mjs --expected poc/expected/FX08/smoke-expected.json --run poc/runs/RUN-PoC15-20261219-001/PoC15 --out poc/runs/RUN-PoC15-20261219-001/PoC15/smoke-result.json
```

`verify-smoke.mjs`は実装時に作成する判定器で、各ケースのPPTX hash、slide数、slide size、shape/cell ID集合、全文、フォント、余白、折返し、行間、回転、Bound値、PNG実寸/hash、再開封成功、所有プロセス終了を独立期待と照合する。`pass`は全必須項目AND。未知・解析失敗・画像欠落は`fail`/`unknown`であり、passにしない。

### 6.3 S001/S002の固定内容

`poc/expected/FX08/smoke-expected.json`へ実装前に固定する値：

- 共通：baseline sha256 `e1db...2397`、slide 1枚、960×540pt、保存形式24、PNG 1920×1080、フォント`Yu Gothic`、本文18pt/注釈10ptはスモークでは18ptを使用。
- S001：タイトル`FX08 smoke S001`、副題`通常表示の確認文です。`、追加注釈`Smoke normal region.`。いずれも枠内・slide内。期待`status=normal`、`defect_class=null`。
- S002：タイトル`FX08 smoke S002`、本文`これは枠内に収容できない長い検証文字列です。折り返しても枠の下端を超えます。`を`Left=600pt, Top=300pt, Width=120pt, Height=40pt, Orientation=1, WordWrap=-1, AutoSize=0, Margin*=4pt, Font.Size=18pt`で配置。期待`status=defect`、主分類`frame_overflow`、`slide_outside=false`。Bound矩形がframe inner（概ね`Left+MarginLeft`～`Left+Width-MarginRight`、`Top+MarginTop`～`Top+Height-MarginBottom`）を下方向に超え、かつslide 0～960×0～540内に留まることをCOM/XML両方で確認する。境界値は実測を保存し、期待値へ後付けしない。

### 6.4 スモーク証跡と所有アプリ終了

各subrunへ保存：`preflight.json`、`api-probe.json`、`capability/probe.pptx`、`process-lease.json`、`generate-result.json`、`S00X-*.pptx`、`reopen-snapshot.json`、`com-observations.json`、`xml-observations.json`、`slide-1.png`、`png-info.json`、`cleanup-result.json`、`smoke-result.json`、`environment.json`。

所有プロセス規則：

1. 起動前PID一覧を保存。既存があれば停止。
2. `New-Object -ComObject PowerPoint.Application`後、増分したPOWERPNT PIDがちょうど1つであることを確認し、`process-lease.json`へbefore/created/start time/pathを保存。
3. 生成・保存・Close・再開封・解析・PNGの全段階で同じ所有PIDを追跡。`GetActiveObject`で他者アプリへ接続しない。
4. 終了時は対象presentationだけ`Close`し、COM参照を`ReleaseComObject`、`Presentations.Count=0`を確認してから`Quit()`。PID消失を最大60秒待機。残存時はkillせず`cleanup=quit_failed`で停止・報告。
5. 例外時も部分PPTX・JSON・ログを保全し、所有資料だけ閉じる。所有権を証明できない場合はQuitせず停止する。

## 7. FX08 100領域・独立正解・ラベル漏洩防止

### 7.1 母数と特徴

- `D001`～`D050`：欠陥意図50件、`N001`～`N050`：正常意図50件。人手正解確定後の正式集計は50/50必須。
- 3分類：`missing_text`、`frame_overflow`、`slide_outside`。各欠陥は主分類を1つ持ち、副次兆候は`secondary_flags`へ分離する。
- 重大本文欠落：`role=body`かつ`defect_class=missing_text`。注釈は`role=note`。
- 11特徴：`kinsoku_ja`、`alnum_mix`、`long_url`、`line_break`、`bullet`、`vertical`、`rotation`、`table_cell`、`group`、`font_substitution`、`boundary_pm1pt`。各特徴について欠陥/正常の対を最低1組。重複付与可、件数水増し不可。`boundary_pm1pt`は同一全文・フォントで基準寸法と±1ptを別記録。`font_substitution`は要求フォント名とCOM `Font.Name*`/XML typeface/描画観測を分けて記録。
- 配置：同サイズ1ファイル複数スライド。スライド数・region配置はW02設計で固定し、全100領域が`region_id`で一意に識別できること。スライド/shape/cellには`FX08-R###`名と論理IDタグを付け、D/Nを名称へ含めない。

### 7.2 独立期待値と人手正解の前後

1. W02で`text-cases.json`と`expected-intent.json`を先に固定：全文、role、承認文、期待領域/方向/分類意図、論理ID、特徴、生成パラメータ。生成出力から正解を逆生成しない。
2. `region-map.json`で`case_id`↔`region_id`↔slide/shape/cell/PNG/cropを固定。`case_id`のD/Nは管理側だけに使い、スライド名・検出器入力・候補出力・人手フォームの主キーは`region_id`に統一する。
3. 人手レビュー資料は検出器予測・候補名・D/Nを見せない。`review-edit.pptx`はbaseline保全済み専用コピーを事前作成し、Ctrl+S可能。通常表示画面と対応表で100領域を判定してもらう。
4. 回収物：`ground-truth-candidates-vNNN.json`（region_id、verdict、defect_class、major_body_missing、features_observed、証跡画像/回答参照）と画面証跡。Codexが保存PPTX/PNG/XMLと直接照合し、50/50・100 ID・3分類・重大本文の整合を確認して`ground-truth-vNNN.json`を`human_confirmed`で固定する。
5. 不一致は旧版を保全し`vNNN+1`を作る。全100正解と50/50確定前にW03の正式精度評価を開始しない。意図ラベルを人手正解へ流用しない。

### 7.3 ラベル漏洩防止

- 候補CLIは`detector-input.json`だけを読み、`poc/expected/FX08`・`poc/fixtures/FX08`のlabel/intent/ground-truthを読まない。
- `detector-input.json`へ`case_id`、`design_intent`、`ground_truth`、`verdict`、`defect_class`、`role`、`major_body_missing`を含めない。`role`は評価器側のground-truth/mappingだけに保持する。
- `region_id`は`R001`～`R100`の固定ランダム順で、D/N順・特徴順・欠陥分類順を推測できない対応表を`region-map.json`へ保存する。対応表は候補実行後まで候補へ渡さない。
- PNGファイル名・shape名・スライド順にもD/Nを出さない。人手フォームは`region_id`と実描画だけで判定可能にする。
- 評価器試験に「入力schemaへ禁止キーがあれば拒否」「`region-map`無しで候補を実行できない」「候補がexpectedを読んだ形跡（path参照）を拒否」を含める。

## 8. 3候補の比較法

| 候補 | 入力 | 判定方法 | 得意/限界 |
|---|---|---|---|
| `geometry` | `pptx-text.mjs`のXML観測のみ | slide 0～960×0～540pt、frame inner、table cell矩形、group変換後bounds、`a:bodyPr`余白/`wrap`/`vert`、font size/行間から推定文字領域を計算。`missing_text`はXML全文と描画対象の対応が取れないため原則`unsupported` | PowerPoint非依存で再現性高いが、禁則・フォント実測・回転・表セル継承は近似。未解決は`unknown` |
| `powerpoint_bounds` | 保存再開封PPTXへのread-only COM観測 | `BoundLeft/Top/Width/Height`、可能なら`RotatedBounds`頂点、`Shape.Left/Top/Width/Height/Rotation`、`TextFrame`余白/WordWrap/AutoSize/Orientation、`ParagraphFormat`、`Font.Name*`、table cell addressをptで保存。slide外・frame inner超過・回転頂点のslide外を分類 | 実描画に近いがCOM能力依存。`RotatedBounds`・group子座標・縦書き境界はスモーク未確認のため、失敗時は該当領域を`unknown`/人手回送 |
| `image` | `Slide.Export` PNGと独立期待render | 1920×1080 PNGを`1pt=2px`でcropし、期待文字を同一フォント/サイズ/色で白背景へ`System.Drawing`描画したmaskと比較。`missing_text`は期待inkに対する実ink再現率、`frame_overflow`は期待frame外への有意ink、`slide_outside`はslide端での clipping/期待外inkで判定 | 実画像の欠落を直接見られるが、背景・回転・表セル・アンチエイリアスで閾値依存。閾値は`image-policy.json`へ事前固定し、正解を見て調整しない。未対応は`unknown` |

スコアリング（全候補共通、`unknown`を消さない）：

- `TP`：GT=`defect`かつ予測=`defect`（全体検出）。分類別は`defect_class`一致も別集計。
- `FN`：GT=`defect`かつ予測=`normal`または`unknown`。
- `FP`：GT=`normal`かつ予測=`defect`。
- `TN`：GT=`normal`かつ予測=`normal`。
- `unknown_normal`：GT=`normal`かつ予測=`unknown`はTN/FPへ入れず別記。
- `precision = TP/(TP+FP)`、分母0は`N/A`。`recall = TP/(TP+FN)`、分母0は`N/A`。未実施は`not_run`で別状態。
- 重大本文FN：`major_body_missing=true`のFN件数。暫定基準はrecall≥98%、precision≥95%、重大本文FN0、正常50のFP数併記。基準は`proposed_unapproved`であり、結果を見て緩和しない。
- 対応率：`supported=true`行数/100、`unknown`理由別件数、特徴別の支持/未対応を報告。未対応を正常へ変換しない。

## 9. 修正C01～C10・通常編集・保存実体監査

- 検出結果確定後、決定的規則（`region_id`昇順、ただし`missing_text/frame_overflow/slide_outside`と特徴を偏らせない）で10件を固定。`size`/`split`/`placement`の3方式を各1件以上含める。特定方式が不成立なら失敗/代替として記録し、無理に合格へしない。
- 各Cについて`correction-plan.json`を先に固定：対象`region_id`/shape/cell、方式、変更前全文、変更後全文、承認文、期待最小サイズ（本文18pt/注釈10pt、テンプレート別値は別集計）、非対象shape/cell一覧、再検査方法。
- 自動修正はネイティブtextbox/table cellを維持し、画像化・全文削除・承認文の意味変更をしない。Unicode列は維持し、改行差は`line_break_delta`として独立記録。修正後に保存→Close→再開封→XML/COM/PNGで全文・書式・境界・非対象保持を再検査する。
- 利用者通常編集：専用`review-edit.pptx`を事前コピーし、C01～C10へ「対象を開く→指定文字列を置換/移動→Ctrl+S→閉じる→同じファイル再開封→修復要求なし/全文可読」を割当。before/after画面を各1枚（計20枚）と全スライド通常表示を要求する。証跡名はW02/W03設計で実スライド配置とともに固定し、Codexレビュー後に依頼する。
- 回収後、Codexが保存実体を探索・hash付き新番号コピーで保全し、全slide/shape/cell ID集合、100正解の画像対応、C01～C10の前後全文/編集値/フォントサイズ/位置/非対象保持、20画面の対象/run/可読性、保存再開封回答を直接照合する。Devinへ最終人手照合を委託しない。

## 10. 評価器の正常/負例（実画像変異を含む）

`poc/tests/text-overflow/`では、まず正常な100件結果一式を実評価器へ通して受理を確認し、その後に実データコピーへ各異常を注入して本実装関数へ渡す。`const pass=false`や件数だけのAND式は禁止。各負例は期待`reason`コードまで検証し、対になる正常例が通ることも確認する。

必須負例と期待reason（実装時に固定）：

- `missing_case`：100件中1 region欠落。
- `duplicate_region`：同一`region_id`重複。
- `unknown_region`：期待集合にないID。
- `region_swap`：2件の予測/正解を取り違え。
- `run_mismatch`：別runIdの結果を流用。
- `stale_pass`：古いpass結果を新版入力へ流用。
- `input_hash_mismatch` / `code_hash_mismatch` / `path_mismatch`：実体path/hash不一致。
- `reopen_failed`：保存再開封失敗フラグまたは再開封証跡欠落。
- `parse_error`：XML/JSON解析例外を注入。
- `human_gt_missing`：人手正解100件未確定で正式評価へ進もうとする。
- `image_missing`：必須PNG/manifest欠落。
- `correction_text_missing`：C01～C10の全文欠落。
- `min_size_violation`：本文18pt/注釈10pt未満。
- `image_blank_region`：実PNGコピーの対象cropをblank化し、画像評価器が`missing_text`または同等理由で拒否。
- `image_small_text_missing`：実PNGコピーの小さい文字領域だけを欠落させ、画像評価器が検出。PPTX内座標検査だけで代用しない。

画像負例は`poc/tests/slide-images/make-png.ps1`や`System.Drawing`で実PNGを変異させ、`evaluate-image`の実経路へ通す。正常対照として変異なし同一cropが受理されることも確認する。

## 11. 再実行保全・停止

- `poc/work/`は可変、`poc/runs/<run-id>/PoC15/<subrun>`は保全。実行前に出力衝突を検査し、既存なら停止または新`smoke-NNN`/`fixture-NNN`/`evaluation-NNN`/`corrections-NNN`/`validator-NNN`/`review-NNN`を使う。失敗・途中結果・旧期待値・旧コード版・ユーザー編集コピーを無履歴で上書きしない。
- 結果JSONはコマンド、終了コード、環境、入力/コードhash、case/run ID、個別判定、未実施理由を持つ。保存済み有効結果の再利用は要求版・入力hash・証跡一致を確認した場合のみ。
- 停止条件：モデル不在、baseline hash変化、既存POWERPNT、COM所有権不証明、API能力不成立、保存/再開封/XML/PNG失敗、出力衝突、group/回転/縦書き/フォント置換の未解決、秘密情報検出、人手正解未確定での正式評価。停止時は原因・解除条件・保全物を報告する。
- 最終索引は`evidence-manifest-NNN.json`/`code-manifest-NNN.json`/`audit-NNN.json`を新番号で作り、自己/循環参照は除外理由を記す。全ファイル存在/bytes/SHA256を再計算し、PNG実寸・PPTXページ/ID集合・run対応・未回収0を確認。生証跡は`git ls-files`と`git check-ignore`で非追跡/除外を確認し、追跡済みや除外漏れは実体を保全して対処を記録する。削除・履歴改変・pushはしない。

## 12. 未確認点とスモーク解除方法

| 未確認点 | 現時点の扱い | スモーク/確認方法 | 不成立時 |
|---|---|---|---|
| `TextRange.RotatedBounds`/`TextRange2.RotatedBounds`のPowerShell COM呼出し、引数のbyref扱い、座標系、回転反映 | 未確認。主実験へ使わない | `capability-probe.ps1`でRotation=15のtextboxを作り、Bound*とRotatedBounds頂点を保存。頂点がslide ptで時計回り回転を反映するか既知値と照合 | `unsupported`。回転領域は`unknown`/人手回送。代替はXML `a:xfrm/@rot`+shape boundsの保守AABBだが、これも近似として別候補扱い |
| `TextFrame2`/`TextFrame.Orientation`の設定・読戻し、vertical/verticalFarEastの実効境界 | 未確認 | probeでOrientation=1/5を設定し、COM/XMLの`vert`/`orientation`読戻しとBound値を保存 | 未対応の向きは`unknown`。自動合格にしない |
| group子shapeのCOM座標系（slide基準かgroup基準か）と`chOff/chExt`変換 | 未確認 | probeで2矩形groupを作り、親子`Left/Top/Width/Height`とXML xfrmを比較。既存`pptx.mjs`のslide-space変換と一致するか確認 | group領域はXML側で解決不能なら`unknown`。W02でgroupケース生成前に代替経路を固定 |
| table cellのBound座標がcell相対かslide相対か、結合セルの扱い | 未確認 | probeで2×2表・結合セルを作り、`Table.Cell(r,c).Shape`のBound/Left/TopとXML `tc`位置を比較 | cell addressで一意化できない場合は当該領域を`unknown` |
| `AutoSize`読戻し値、`WordWrap`と実際のclip/overflow関係、PowerPointが文字を削除しない前提 | 未確認 | S001/S002で`AutoSize=0`固定、WordWrap=-1、Bound値とPNGを照合 | 文字欠落を幾何だけで断定せず、`missing_text`は画像/人手正解を優先 |
| 日本語禁則・フォント置換の実測フォント名（`Name`/`NameAscii`/`NameFarEast`/`NameOther`/`NameComplexScript`） | 未確認 | probeで要求`Yu Gothic`と代替`Meiryo`を設定し、5プロパティとXML `latin/ea/cs` typefaceを保存 | 置換観測と要求値を分離。実フォント再レンダリングが必要ならW03の代替試験へ |
| 画像候補のcrop座標・閾値・背景/回転対応 | 未確認 | `image-policy.json`を候補実行前に固定し、S001/S002と実画像変異で評価器経路を確認 | 閾値を正解へ合わせて変更しない。未対応は`unknown`/人手回送 |
| `SaveAs(path,24)`、`Open(...,0,0,0)`、`Open(...,-1,0,0)`、`Slide.Export(...,"PNG",1920,1080)` | 既存コードで使用済みだが今回環境での再確認が必要 | S001/S002で実施し、PPTX/XML/PNG/再開封を照合 | 失敗時は当該分割停止。別形式/別経路を推測で主実験へ使わない |

## 13. Codex受入との対応

- AC01設計：100領域・独立期待・人手正解前後・11特徴/3分類/region漏洩防止を§7へ固定。
- AC02設計：API/単位/schema、3候補、比較式、スモーク2件、証跡/所有終了を§5～§8・§6へ固定。
- W01完了条件：本設計レビュー合格後、S001/S002の保存→Close→再開封→解析→PNGと所有アプリ終了を実測し、`smoke-result.json`・実ファイル・プロセス記録をCodexが直接確認する。報告passだけでは受理しない。
- 本設計書の作成のみではW01をDONEにしない。次の分割（W02）も実行しない。
