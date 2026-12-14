# T01-013 レビュー補完 attempt-004

- 実行状態：完了
- タスク状態：DONE
- 指示書：tasks/finish/T01-013.md 0.1（変更なし）
- 実験run：RUN-PoC08-20261213（既存runを補完。新規runなし・既存証跡は保全）
- 作業者：Devin／確認者：利用者レビュー（attempt-003）
- 前提：attempt-002 DONE相当の実測値を維持。閾値は引き続き proposed_unapproved。

## attempt-003 指摘への対応

| 指摘 | 対応 | 結果・証跡 |
|---|---|---|
| REV-T013-01 PDF代替未実施 | 全20枚について同一入力でPowerPoint PDF出力（pdf-export.ps1・8デッキ）→Windows.Data.Pdf（WinRT）ラスタライズ（pdf/rasterize.ps1）→PNG化し、①PDF vs ショー基準 ②export PNG vs PDF の2方向60件ずつ比較 | pdf-alternative/：vs_show pass16/60、export_vs_pdf pass28/60。IMG07のアニメーション最終状態差（CR約6.8%）はPDF経路でも再現＝コンテンツ欠落でなくレンダラ経路差と裏付け。PDF自体も閾値1%を満たせない系統的差を観測（正式基準の検討課題として記録） |
| REV-T013-02 負例・判定ロジック不足 | negatives.mjsを7→17件へ拡張（ID/ページ取違え・文字数値欠落相当の微小差・未移動・構造破損・証跡hash/path不一致・転用系5件）。finalize-coverage.mjsを引数化＋AND条件化（manual/audit/transfer/perf証跡が無ければpending維持）。verify-transfer.mjsを強化（単一SLIDE_IMAGE_*・type13・bounds・アスペクト・dx>0.5・スライドrels経由の埋込メディアsha256=export PNG照合）。evaluate.mjsにbadPaths検出追加 | negatives-results.json all_pass=true（17/17検出）。強化版verify-transferを実データへ適用：20/20 pass・bad=0（run/transfer-verify-result.json）。finalize-coverage再実行で pass309/fail71/pending0 を証跡連動で再現 |
| REV-T013-03 証跡/保管監査 | evidence.mjs：evidence-indexから自身を除外・transfer監査を強化版結果へ切替・pdf_alternative・badPathsを監査へ追加。transfer-verify-result.jsonをrun直下へ出力（review側も同一内容で更新）。manual-confirmation.json recorded_atを2026-12-14へ訂正。.gitignoreへ expected/PoC08/reference・poc/work・tests/_work を追加 | evidence-index-001.json再生成：737エントリ・自己索引0・全hash一致（独立再照合でmismatch=0）。git check-ignoreで3パス除外を確認。/poc/runs/は既存除外でPDF/PNG実体は追跡対象外 |
| スライドショー設定境界 | capture系4スクリプトはReadOnly open済み（保存不能）。audit-settings.mjsで全対象pptxのshowPr/sldSzを機械監査しslideshow-settings-audit.jsonへ記録。境界設計をPoC08.mdへ明記 | 26ファイル監査：fixture8・レビュー用16・ベースラインは全てshowPrなし（既定値）。例外は利用者の意図的修正（source-FX03 useTimings=0）と保全incidentコピーのみ。image-editable-FX03のkiosk混入はpresProps差替で除去済み |

## AC別結果（attempt-002の実測を維持＋補完）

| AC | 結果 | 補完での変化 |
|---|---|---|
| AC01 選定・coverage | 20枚・380行・独立基準採取済み | 変更なし |
| AC02 画像差評価 | 主1920で17/20 pass・追加サイズ系統的未達をfailのまま記録 | PDF代替比較を追加実施し未達の性質（レンダラ経路差）を裏付け |
| AC03 転用・動的 | 転用20/20・移動・保存再開封・動的2例確認 | verify-transferをAND条件＋メディアhash照合へ強化し再実施でpass維持 |
| AC04 性能・負例・証跡 | 予熱+5バッチ中央値2088ms | 負例17件・AND化finalize・証跡index修正・Git除外で完了 |

## 観測事実

- PDFラスタライズ経路（PowerPoint PDF→WinRT）はSlide.Export・画面キャプチャとピクセル一致しない。テキストのヒンティング/ベクタラスタ差でFX07系はexport比でもCR1.6-3.8%。画像差閾値1%は単一レンダラ内比較を前提とした設計と解釈できる。
- 強化版verify-transferは実データで全追加チェック（bounds/aspect/name/メディアsha256）を通過。PowerPointはAddPictureしたPNGをppt/mediaへバイト同一で格納することを確認。
- coverage確定値は不変（pass309/fail71/pending0）。failは全て実測の閾値未達。

## 未完了・課題・制約

- 画像差閾値（proposed_unapproved）の正式値は未承認。PDF経路のノイズフロア計測は閾値再検討の材料。
- 動的の画面ピクセル記録はセッション分離で未取得（COMイベント＋利用者確認で代替・報告明記済み）。
- 画面ロック環境ではcapture系の画面依存処理が無効化される（invalid-lockscreen/へ保全）。
- 次候補：T01-014（発表者ノート）以降。技術の正式採用は未承認のまま。

## 変更ファイル（attempt-004）

- 新規：poc/src/adapters/slide-images/pdf-export.ps1、pdf/rasterize.ps1、audit-settings.mjs、verify-transfer.mjs（強化版・パスはadapters配下）、poc/src/core/slide-images/finalize-coverage.mjs（AND化・引数化）、run配下 pdf-alternative/・slideshow-settings-audit.json・transfer-verify-result.json
- 変更：poc/src/core/slide-images/evaluate.mjs（badPaths）、finalize-evaluate.mjs（badPaths連動）、evidence.mjs（index自己除外・transfer/pdf監査）、poc/tests/slide-images/negatives.mjs（17件化）、poc/reports/PoC08.md、manual-confirmation.json（recorded_at）、.gitignore、tasks/task-index.yaml
- 保全：既存run成果・review/transfer-verify-result.json（同一内容で更新）・incidentコピー・invalid-theme-merge/・invalid-lockscreen/
