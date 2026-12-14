> 2026-12-14 時点（attempt-004・レビュー補完後）：機能エクスポート100件・寸法・画像差・性能・転用・動的2例・負例試験17件・利用者の通常操作確認・**PDF代替比較**まで完了。**画像差は主1920比較で17/20 pass（IMG07/09/13が閾値未達）、追加サイズ960/2560比較は17/20・16/20が閾値未達**という結果をそのまま記録する。PDF代替でも同系の未達が再現し、差分はラスタライザ経路差と評価。runは RUN-PoC08-20261213。全閾値はproposed_unapproved。

# PoC08 スライド画像化の全件評価

T01-013。代表20枚（IMG01〜IMG20）をPowerPoint COMの`Slide.Export`でPNG化し、独立基準（編集画面・スライドショー開始フレームの画面キャプチャ）との画像差・寸法・内容対応・性能・画像転用を評価した。

## 入力・独立正解・環境

選定は実行前に固定（[selection.json](../expected/PoC08/selection.json) v0.3）：FX02-A/B/C各1枚、FX03 source.pptx 5枚（ラスター/SVG/接続線/アニメーション/音声を含む）、FX06 review-editable 3枚、FX07 updated-review-editable 9枚（チャートG01〜G07・表T01〜T02）。スライドサイズは960×540が17枚、720×540（IMG02）・800×650（IMG03）。[coverage.json](../expected/PoC08/coverage.json)は380行でcriterion_id/要素/期待値/自動検査/人手項目を対応付け（R08転用20行はcriteria.yamlに正式基準がなくlocal ID扱い、plan_ref出所付き）。

独立基準は[reference-manifest.json](../expected/PoC08/reference-manifest.json)：通常表示（編集UIを含む全画面→スライド領域切出）とスライドショー開始フレーム（全画面1920×1200→非黒bbox切出）を実行前に採取。動的2枚の静止PNG期待状態は「ショー開始直後・未クリック」で試行前に固定。比較はマスクなし・全画面、RGB差8/255超の画素率≤1%かつSSIM≥0.99（proposed）。

Windows、PowerPoint 16.0.20625.20206、Node v24.22.1、Windows PowerShell 5.1.26100.10248、画面1920×1200@96DPI。既存PowerPointプロセスがあれば接続せず停止。COMは`Visible=-1`のヘッドレスで実行。[環境](../runs/RUN-PoC08-20261213/PoC08/environment.json)。

## 実行結果（自動評価）

| 項目 | 結果 |
|---|---|
| 主出力 20枚×3回 | 60/60 成功、manifest mapping missing/dup/extra/error すべて0 |
| 追加サイズ 幅960/2560 各20枚 | 40/40 成功 |
| PNG寸法・アスペクト | 100/100 pass（hash照合も全件一致） |
| 画像差 rep1-3 vs ショー開始基準（1920） | **17/20 ケース pass**（IMG07/09/13が全repで未達） |
| 3回相互安定性 | 60/60 pairwise 比較すべて差分0（決定的、最大ChangedRate 0.000173） |
| 追加サイズの基準比較 | **960：17/20 fail、2560：16/20 fail**（閾値1%超過。IMG01-03のみ両サイズpass） |

### 画像差 未達の解析（観測事実）

- **IMG07（FX03-S11、クリック順アニメーション）**：rep1〜3・追加2サイズすべてで ChangedRate 約6.8%。画素サンプルで、export PNGはANIM_A/ANIM_Bの2図形（灰F0F0F0・緑枠042845）を**表示**するのに対し、ショー開始直後フレームは未クリックで**非表示**。`Slide.Export`はアニメーション最終状態（全オブジェクト表示）を出力し、未クリックのフレームは原理的に生成できない。編集画面基準（normal-slide.png）ではexportと同じく図形が見えることを確認済み。静止画で動的内容の保持は主張しない（指示書§4.1）。クリック順は動的記録で別途検証（下記）。
- **IMG09（FX06-D01-N、表）**：ChangedRate 1.08%（閾値1%を0.08pt超過）、SSIM 0.9955。差分は表・文字の縁のアンチエイリアス差に集中し、大きな欠落領域なし。色サンプル（ヘッダ1769AA・縞行CCD4E2/E7EBF1）は一致。
- **IMG13（FX07-G02、折れ線グラフ）**：ChangedRate 1.07%、SSIM 0.9943。差分はタイトル文字・軸ラベル・グラフ線の縁に分布（最大差分は文字画素の明暗反転＝サブピクセル差）。系列・値の欠落を示す大面積差なし。
- **追加サイズ960/2560の系統的未達**：show基準（1920）を正規化比較した結果、文字・線の縁のアンチエイリアス差がスケールで増幅され、IMG04〜20の多くでChangedRateが1%を超過（960で最大約1.9%、2560で最大約1.3%程度）。IMG01-03（単純構成）は両サイズpass。コンテンツ欠落ではないが、**提案閾値1%は追加サイズには厳しすぎる可能性**を示唆する観測事実として記録する。閾値の緩和・マスク追加は行っていない。

3件＋追加サイズの未達は「コンテンツ欠落」ではなくレンダラ差（アニメーション状態／解像度依存の縁処理）と評価するが、**閾値未達はそのまま記録**し、合格への書き換えは行っていない。coverage-results.jsonは確定値 **pass 309 / fail 71 / pending 0**（fail 71は上記未達に対応するCOMMON系・PoC08-success行）。

### PDF代替比較（指示書§5-8の局所代替・attempt-004で実施）

未達ケースを含む全20枚について、同一入力・同一状態で **PowerPoint PDF出力→Windows.Data.Pdf（WinRT）ラスタライズ→PNG** の独立経路を追加し、2方向で比較した（[pdf-alternative/](../runs/RUN-PoC08-20261213/PoC08/pdf-alternative/)）：

- **PDF画像 vs ショー基準**（60比較）：pass 16/60。IMG01-03は全サイズpass。IMG04-20は主1920でも多くが閾値未達（例 IMG12-14はCR約1.9-2.2%）。PDFレンダラは文字のヒンティング・ベクタラスタ差で独自の差分を持ち、show画面キャプチャとの直接比較では系統的に1%を超える。
- **export PNG vs PDF画像**（60比較）：pass 28/60。ラスタライザ差のみを分離した比較でも、FX07系（IMG12-20）と追加960サイズでCR1.6-3.8%の差。同一スライドを別レンダラで描いた場合の**ノイズフロアが提案閾値1%を上回る**ことを示す。

結論（観測事実）：PDF代替経路でもIMG07のアニメーション最終状態差（CR約6.8%）は同様に再現し、未達ケースの差分は**コンテンツ欠落ではなくレンダリング経路差**であることを裏付ける。一方でPDF経路自体も閾値1%を満たせないため、閾値の再検討（解像度・レンダラ別の許容差）が正式基準化の課題として残る。

## 性能

同一20枚・幅1920・同一条件で予熱1＋別5バッチ（perf-exports/）。バッチ総時間（入力open→出力完了）：予熱2748ms、m1〜m5は 2086/2088/2108/2027/2125ms。**中央値2088ms・最大2125ms**（基準60秒に対し約3.5%）。ピークWorkingSet64は約323MB（200ms間隔ポーリング）。各回生値・manifestは perf-exports/ に保存。AI待ち・人手待ちは含まない。

## 画像転用（R08）

20枚の主出力（rep1・1920w）を転用先へ1ページ1画像で挿入。**途中で集約方法の欠陥を検出・修正した**：初回はスライドサイズ別3デッキへ`Slides.Paste`で集約したが、貼付先のOfficeテーマ（accent1=156082）がFX02/FX03/FX06のaccent1=1769AAを上書きし、表・図形の色が変わることを利用者の目視指摘（source-169 p7=IMG09）で発見。集約版は`review/invalid-theme-merge/`へ退避し、**元素材ごとのサブセットコピー8ファイル**（source-FX02-A/B/C、source-FX03、source-FX06-01/02/06、source-FX07、計20ページ）へ再構築。修正後のsubsetからexportしたPNGと原本exportの画素比較は**IMG09で ChangedRate 0・SSIM 1.0 の完全一致**を確認。

転用後`image-editable-*.pptx` 8ファイル20ページを再生成し、[transfer-snapshot.json](../work/PoC08/RUN-PoC08-20261213/review/transfer-snapshot.json)で全ページ`SLIDE_IMAGE_<論理ID>`の画像オブジェクト1個・ネイティブ要素なしを確認（20/20）。attempt-004で[verify-transfer.mjs](../src/adapters/slide-images/verify-transfer.mjs)を強化し、利用者編集後の再開封スナップショットを**AND条件**で照合：**20/20ページで ①スライドあたりオブジェクトがSLIDE_IMAGE_*画像1個のみ（他オブジェクト・非画像型は不合格）②スライド内bounds内・アスペクト比≈スライド比 ③右へ移動（dx>0.5pt）④埋め込みメディアのsha256が対応export PNGと一致（スライドrels経由のページ単位照合）**をすべて満たすことを確認（[transfer-verify-result.json](../runs/RUN-PoC08-20261213/PoC08/transfer-verify-result.json)、pass=true・bad=0）。

## 動的2例

- **IMG07（アニメーション ANIM_A→ANIM_B）**：COMイベント記録（[slideshow-events.ps1](../src/adapters/slide-images/slideshow-events.ps1)）で、source-FX03.pptx 4ページ目・原本FX03/source.pptx 11ページ目ともに、スライド4/11でNext()がちょうど2回消費されてから次ページへ遷移することを確認（クリック順=ANIM_A→ANIM_Bで発火）。画面ピクセル記録は実行セッションと対話デスクトップの分離により取得不可（ロック画面様画像を返す）のため、COMイベントログ＋利用者の実操作確認で代替した（[dynamic-record.json](../runs/RUN-PoC08-20261213/PoC08/dynamic/FX03-subset/dynamic-record.json)等、invalid-lockscreen/へ無効キャプチャ保全）。
- **キオスク設定の発見と原本汚染の復旧**：利用者の初回操作でスライド遷移自体が効かない事象が発生。調査の結果、原本`FX03/source.pptx`の`presProps.xml`に`<p:kiosk>`（自動プレゼンテーション＋保存済タイミング）が混入していた。原因は**fixture由来ではなく、本runのsurvey段階で`capture-show.ps1`が`SlideShowSettings.ShowType=3`（キオスク＝全画面化目的）を設定した状態で`Close()`され、PowerPointが変更を保存した**こと（2026-12-13 00:53 JST、test-show2実行直後のmtimeと一致）。zip全パート比較で差分はpresProps.xml＋保存メタデータ5件のみ、スライド内容は完全に同一と確認。原本はPoC04の保全コピー（`RUN-PoC04-20261209/manual-input-001/source.pptx`、hash一致）から**記録hash d2e74dfc…へ復元済み**。汚染版は`source-pptx-kiosk-incident.pptx`としてrun内に保全。再発防止としてcapture-show/capture-references/dynamic-capture/slideshow-eventsの4スクリプトを読み取り専用オープンへ修正。レビュー用`source-FX03.pptx`は利用者が「発表者として使用する＋クリック時」へ修正しアニメーション正常再生を確認。他7レビュー用ファイルはkiosk設定なしを確認済み。selection.jsonの`source_sha256`は汚染版hash(577da784…)を記録しているが、input-snapshot.json/FX03 source-manifest.jsonの記録値(d2e74dfc…)が正本であり、復元により一致した。
- **IMG08（音声）**：利用者がsource-FX03.pptx 5ページ目で音声図形クリック→約2秒の音声再生を確認。音声はPNGに含まれないため別記録とした（[manual-confirmation.json](../runs/RUN-PoC08-20261213/PoC08/manual-confirmation.json)）。

## 利用者の通常操作確認（完了）

[manual-checklist.md](../expected/PoC08/manual-checklist.md)に基づき実施済み（詳細は[manual-confirmation.json](../runs/RUN-PoC08-20261213/PoC08/manual-confirmation.json)）：

- 全20枚のsource側表示⇔export PNG見比べ：**問題なし**（テーマ修正後のper-source subsetファイルで確認）
- image-editable 8ファイル：各ページの`SLIDE_IMAGE_*`を矢印キーで移動→Ctrl+S→閉じる→再開封：実施済み、自動照合20/20 pass
- 動的2例：上記の通り確認済み

## 負例試験・証跡監査

[poc/tests/slide-images/negatives.mjs](../tests/slide-images/negatives.mjs)：**17件すべて検出**（all_pass=true）。内訳：PNG欠落・manifest重複ID・寸法不一致・manifest hash不一致・強画像差・微小差の人手ゲート・予期しないファイル・**ID/ページ取違え（2ケースoracleで候補入替→双方diff_fail）**・**文字/数値欠落に相当する微小差がmanual-confirmationなしで自動合格しないこと（finalize-coverage ANDゲート）**・**画像差passだが構造破損（重複ID）でmapping fail**・**ファイル改ざんによる証跡hash不一致**・**manifest path逸脱（badPaths検出をevaluate.mjsへ追加）**・転用系5件（正常系pass・未移動・構造破損・非画像オブジェクト・画像bytes不一致を強化版verify-transfer.mjsで検出）。run配下のファイルとexpected/review/コードをsha256で[evidence-index-001.json](../runs/RUN-PoC08-20261213/PoC08/evidence-index-001.json)（**evidence-index自身を除外するよう修正**）・[code-manifest-001.json](../runs/RUN-PoC08-20261213/PoC08/code-manifest-001.json)へ登録し、[audit-result.json](../runs/RUN-PoC08-20261213/PoC08/audit-result.json)に機械監査を集約。coverage確定はfinalize-coverage.mjsを**AND条件化**（manual-confirmation/audit/transfer-verify-result/perf証跡が無ければpendingのまま、証跡なしでpassにしない）。

## 未検証・留意点

1. 画面ピクセルによる動的記録は未取得（セッション分離）。COMイベントログと利用者確認で代替。
2. 追加サイズ960/2560の画像差は提案閾値1%を系統的に超過。閾値が主1920向け設計である可能性があり、正式基準の検討課題。
3. IMG07の静止PNGはアニメーション最終状態を含む。動的内容を静止画で保持する要件がある場合は別方式が必要。
4. 未検証：macOS・他Office版・本番実装。技術の正式採用は未承認（proposed_unapproved）。レビュー用`source-FX03.pptx`は利用者によるスライドショー設定変更あり（集約版はinvalid-theme-merge/へ保全）。原本`FX03/source.pptx`はsurvey中のcapture-show.ps1による意図しないキオスク設定混入を検出し、PoC04保全コピーから記録hash d2e74dfc…へ復元済み（汚染版はsource-pptx-kiosk-incident.pptxとしてrun内に保全）。

## スライドショー設定の境界（attempt-004で明文化）

今回のキオスク混入事故を受け、設定持込防止の設計を以下に固定する：

- **capture系スクリプトは対象ファイルを読み取り専用で開く**（`Presentations.Open(path,-1,0,-1)`：ReadOnly=true）。capture-show.ps1が実行時に設定する`SlideShowSettings.ShowType=3`等はCOMセッション上の一時状態に限定され、ReadOnlyのため`Close()`時にファイルへ保存されない。capture-references/dynamic-capture/slideshow-eventsも同様に修正済み。
- **設定監査を機械化**：[audit-settings.mjs](../src/adapters/slide-images/audit-settings.mjs)で全対象pptxの`presProps.xml`（showPr/kiosk/useTimings/advanceMode）と`presentation.xml`（sldSz）をzip走査し、[slideshow-settings-audit.json](../runs/RUN-PoC08-20261213/PoC08/slideshow-settings-audit.json)へ記録。結果：fixture8件・レビュー用16件・ベースライン`プレゼンテーション1.pptx`は全てshowPrなし（既定値）。例外は利用者の意図的修正（source-FX03.pptxのuseTimings=0＝発表者モード＋クリック時）と保全用incidentコピーのみ。
- **意図的な設定変更は許容するが記録する**：スライドサイズ変更（FX02-B=4:3、FX02-C=800×650等）や利用者によるショー設定修正は問題ないが、本監査JSONと報告で出所を明記する。初期値のミス（既定値からの無自覚な逸脱）は本監査で検出可能。

## 証跡

- [image-results.json](../runs/RUN-PoC08-20261213/PoC08/image-results/image-results.json)（20ケースのdims/diff/stability/extra個別結果）／[compare-results.json](../runs/RUN-PoC08-20261213/PoC08/image-results/compare-results.json)（160比較）／[pre-checks.json](../runs/RUN-PoC08-20261213/PoC08/image-results/pre-checks.json)
- [perf-exports/index.json](../runs/RUN-PoC08-20261213/PoC08/perf-exports/index.json)＋m1〜m5/warmup manifest
- [transfer-verify-result.json](../runs/RUN-PoC08-20261213/PoC08/transfer-verify-result.json)／[transfer-snapshot.json](../work/PoC08/RUN-PoC08-20261213/review/transfer-snapshot.json)／[subset-snapshot.json](../work/PoC08/RUN-PoC08-20261213/review/subset-snapshot.json)／[review-mapping.json](../expected/PoC08/review-mapping.json)
- [manual-checklist.md](../expected/PoC08/manual-checklist.md)／[manual-confirmation.json](../runs/RUN-PoC08-20261213/PoC08/manual-confirmation.json)／[contact-sheet.html](../work/PoC08/RUN-PoC08-20261213/review/contact-sheet.html)
- 動的記録：[dynamic/](../runs/RUN-PoC08-20261213/PoC08/dynamic/)（slideshow-events各ログ・dynamic-record.json）
- PDF代替：[pdf-alternative/](../runs/RUN-PoC08-20261213/PoC08/pdf-alternative/)（8 PDF・60+60 PNG・compare-plan/results×2・rasterize.ps1/pdf-export.ps1）
- 設定監査：[slideshow-settings-audit.json](../runs/RUN-PoC08-20261213/PoC08/slideshow-settings-audit.json)／[audit-settings.mjs](../src/adapters/slide-images/audit-settings.mjs)
- 実装: [export-images.ps1](../src/adapters/slide-images/export-images.ps1)、[evaluate.mjs](../src/core/slide-images/evaluate.mjs)、[compare-images.ps1](../src/adapters/slide-images/compare-images.ps1)、[subset-review.ps1](../src/adapters/slide-images/subset-review.ps1)、[transfer-images.ps1](../src/adapters/slide-images/transfer-images.ps1)、[verify-transfer.mjs](../src/adapters/slide-images/verify-transfer.mjs)、[finalize-coverage.mjs](../src/core/slide-images/finalize-coverage.mjs)、[dynamic-capture.ps1](../src/adapters/slide-images/dynamic-capture.ps1)、[slideshow-events.ps1](../src/adapters/slide-images/slideshow-events.ps1)

## 2026-12-14 完了再判定（attempt-005）

[独立再判定](../../tasks/results/T01-013/attempt-005.md)で追加対応の完了を確認。737証跡/68コードのhash一致、100PNG実寸法/hash一致、全20転用画像の保存後サイズ/埋込画像一致を確認した。PDF代替120比較と負例17件の保存証跡を確認し、別sandboxで確認欠落/転用失敗がpassにならないことを再検証。通常表示の全件比較は人手、全件機械画素比較はshow基準。画像差の未達と動的ピクセル記録等の制約は継承し、タスクDONEと方式全面合格/正式採用を分ける。
