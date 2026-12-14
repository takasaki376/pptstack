# T01-013 実行結果 attempt-002（最終）

- 実行状態：完了
- タスク状態：DONE
- 指示書の実行時パス・現在パス：tasks/finish/T01-013.md（完了保管へ移動）
- 指示書版・hash／入力版・hash／コード版：instruction_version 0.1、input-snapshot.json、code-manifest-001.json（RUN-PoC08-20261213）
- 前回：attempt-001（実行中記録）。本attemptで全工程を完了。
- 作業者／確認者：Devin（実装・自動検証）／通常操作確認・動的実操作は利用者（全件実施済み）
- 前提タスク結果・必要決定・承認記録：T01-010 attempt-004 DONE、T01-011 attempt-003 DONE、T01-012 attempt-007 DONE。必要決定なし。閾値はproposed_unapproved継続
- 変更ファイル：本attempt、tasks/results/T01-013/input-snapshot.json、task-indexの当該行、poc/src/{adapters,core,tests}/slide-images/、poc/expected/PoC08/、poc/work/PoC08/、poc/reports/PoC08.md、poc/runs/RUN-PoC08-20261213/
- 出力・証跡への相対リンク：poc/reports/PoC08.md、poc/runs/RUN-PoC08-20261213/PoC08/、poc/expected/PoC08/

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 代表20枚・全基準・静止フレーム・独立表示正解・人手操作と機械照合の対応を実行前に固定 | selection/coverage/reference-manifest/manual-checklistを実行前に生成・hash固定 | 20枚選定、coverage 380行、基準PNG（show/normal）採取済み | poc/expected/PoC08/ | なし |
| AC02 | 20枚×3回と追加サイズ全件を実行し、ID/寸法/比率/内容/画像差/フォントを評価 | export-images.ps1で100出力、evaluate/compare/dimで全件評価 | 主60件+追加40件すべて成功・errors 0。寸法100/100、画像差 主1920で17/20 pass（IMG07/09/13未達）、追加960/2560で17/20・16/20 fail（系統的閾値超過）、安定性60/60 | image-results/、compare-results.json(160比較)、dim-results.json | なし（未達は実測として記録） |
| AC03 | 全20枚の画像転用・通常操作・保存再開封と動的2例の別記録 | per-source subset 8ファイル転用、verify-transfer照合、COMスライドショーイベント記録、利用者実操作 | 転用20/20・移動・保存再開封 pass。動的：IMG07アニメーション順序をCOMイベントで確認（ANIM_A→ANIM_B、Next2回消費）、IMG08音声再生を利用者確認。キオスク設定問題を発見・レビュー用コピーのみ修正 | transfer-verify-result.json、dynamic/、manual-confirmation.json | 画面ピクセル記録はセッション分離で未取得（COM+利用者確認で代替・報告に明記） |
| AC04 | 予熱1回と別5測定、未達の必要代替・回帰、全ACの証跡監査と報告 | perf-exports 6バッチ、negatives.mjs 7件、evidence.mjs監査 | 中央値2088ms/バッチ（基準60s）、ピーク323MB。負例7/7検出。evidence-index/code-manifest/audit-result生成。coverage確定 pass309/fail71/pending0 | perf-exports/、negatives、audit-result.json、coverage-results.json、PoC08.md | なし |

## 観測事実

- **機能エクスポート**：100/100成功。`Slide.Export`はアニメーション最終状態を出力（IMG07で実証）。
- **画像差**：主1920比較で17/20 pass。IMG07=アニメーション状態差（約6.8%、仕様上の既知相違）、IMG09=1.08%・IMG13=1.07%（アンチエイリアス縁差、SSIM≥0.99）。追加サイズ960/2560は系統的に閾値1%超過（最大約1.9%）——提案閾値が主1920向け設計である可能性を示唆。
- **転用**：初回集約でOfficeテーマ上書き欠陥（accent1 156082 vs 1769AA）を利用者指摘で発見→元素材ごとのsubset 8ファイルへ再構築。修正後PNGは原本exportと完全一致（IMG09でCR0/SSIM1.0）。利用者編集後の自動照合20/20 pass。
- **動的**：`FX03/source.pptx`の`presProps.xml`に`<p:kiosk>`混入を利用者の操作不可事象から発見。調査の結果、fixture由来ではなく本runのsurvey段階で`capture-show.ps1`が`SlideShowSettings.ShowType=3`を設定→`Close()`時にPowerPointが保存したものと特定（mtime 2026-12-13 00:53 JST、zip差分はpresProps+メタデータのみでスライド内容同一）。原本はPoC04保全コピーから記録hash d2e74dfc…へ復元し、汚染版をrun内に保全。capture系4スクリプトを読み取り専用オープンへ修正。COMイベント記録でアニメーション順序・音声スライド到達を確認。
- **環境制約**：エージェント実行セッションと対話デスクトップが分離され、CopyFromScreenがロック画面様画像を返す。動的の画面ピクセル記録は断念し、COMイベントログ＋利用者目視/試聴で代替（invalid-lockscreen/へ無効キャプチャ保全）。

## 未完了・課題・制約

- 画像差の閾値未達（IMG07/09/13＋追加サイズ系統的超過）はproposed閾値のままfailとして記録。正式基準での再評価・閾値設計の検討が今後の課題。
- 画面ピクセルによる動的記録は環境制約で未取得。必要なら別環境での再取得を検討。
- macOS・他Office版・本番実装は未検証。技術の正式採用は未承認（proposed_unapproved）。
- レビュー用`source-FX03.pptx`は利用者によるスライドショー設定変更あり（原本は不変・hash参照）。

## 台帳更新と終了

- T01-013をDONEへ更新し、latest_resultを本attemptへ設定。指示書はtasks/finish/T01-013.mdへ移動。管理ツールcheck/generate/generate --checkを実行。
