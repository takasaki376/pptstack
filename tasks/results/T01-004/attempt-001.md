# T01-004 実行結果 attempt-001

- 実行状態：完了
- タスク状態：DONE
- 指示書：実行時 tasks/instructions/T01/T01-004.md → 現在 tasks/finish/T01-004.md、版0.1。本文・契約hash不変。
- 開始日時・Git状態・入力hash/台帳：[input-snapshot.json](input-snapshot.json)。T01-003までの未コミット変更を保全し、commit/pushなし。
- 実行日：2026-12-07 JST／作業者：Codex／通常PowerPoint確認者：利用者
- 前提：T01-002 DONE。同じWindows/PowerPoint環境と保存合意を継承。PoC01/02エンジンは変更せず、template-analysisへ局所追加。
- 変更：FX02の独立spec/mapping/手順、合成入力PPTX（Git除外）、テンプレート用アダプター/比較器/試験、PoC03報告、当該進捗/必要な準備台帳と生成一覧。原PLAN・本番コード・後続タスクは対象外。
- [PoC03報告](../../../poc/reports/PoC03.md)／[実行方法](../../../poc/src/adapters/com-powershell/template-analysis/README.md)

## 完了条件ごとの確認

| AC | 検証 | 結果 | 残り |
|---|---|---|---|
| AC01 | 3テンプレートを通常PowerPointで別名保存・確認・手動PNG、独立spec/人手mapping、18ケース | ネイティブ複製18/18で構造/関係/サイズ/テーマ/固定要素維持。入力と出力の必要人手確認完了 | 未完了なし |
| AC02 | 0.5pt/0.1度、固定要素欠落・マスタ増加、画像差、曖昧領域の停止と人手mapping、通常編集 | 差0pt/0度、欠落0/増加0。画像18/18基準内、最大画素差率0.773899%・最小SSIM0.9906194。自動12/18、曖昧6/18、未確認は終了4で停止。コピー3件の保存編集・再開封成功、警告/相違なしを利用者確認 | 提案基準による暫定合格 |
| AC03 | AddSlideとDuplicateを同じ18件で比較、不具合原因/再試験/制約 | AddSlide18件不合格、Duplicate18件成立。36試行を保存。適用範囲・未検証を報告 | 正式技術採用ではない |

## 観測事実・検証

独立期待値を解析/生成より先に定義。利用者がA/B/Cを通常PowerPointで保存・確認し、PNGを手動出力した。記載した3枚目左/6枚目右の領域対応手順への完了回答をmappingに記録。解析の自動12/18と曖昧6/18を区別し、未確認mappingではPowerPointを起動しない実拒否を試した。

新規AddSlideではスライド側番号18件と直書き6件が失われた。ネイティブDuplicateと人手mappingで同じ全18件の保全を確認。基準PNGは手動取得、独立specの構造値と前後snapshot、同一解像度へ正規化した固定領域の画像比較を実施した。

Node回帰48/48、画像比較器単体3/3成功。画像の同一/ヘッダー欠落/可変領域マスクを実証。uvでPythonをダウンロードなし探索したが未導入のためhead_check.pyは未実施。追加インストール・実行ポリシー変更なし。

初期の文字コード/出力親ディレクトリ/Mode引数不整合/COM RCWの過剰解放は修正して再試験。元失敗は保持。根本方式に由来するAddSlideの欠落はDuplicateへ置換して同ケースで再試験した。Open XML併用/別言語COMは未検証。

## 未完了・課題・制約

本タスクの必須未完了なし。利用者がコピー3件を通常編集して保存し、さらに「はい、警告も相違もありませんでした」と通常表示・固定要素・領域対応・修復警告なしを明示確認。保存コピーの再開封で3件とも本文追記/図解文字変更を抽出した。入力原本・生成原本のhash不変。[最終集計](../../../poc/runs/RUN-PoC03-20261207/PoC03/final-summary.json)。

番号は固定ネイティブ文字、Title/Bodyは通常型をCustomLayoutに置いた範囲。L1/L2は同じ幾何配置で関係維持を比較し、多様な特殊placeholder/任意配置の網羅ではない。画像は固定マスク外を評価し、可変領域の文字切れ/全体美観の全件合格は主張しない。手動PNGの元解像度差を記録して正規化した。詳細条件・SSIM定義は報告参照。

macOS・別Office・PoC04以降・本番仕様・正式選定は未実施。全生証跡とPPTXはローカル/Git除外、外部保存なし。保存期間・責任者・削除確認は既存合意を継承。

## 台帳更新と終了

T01-004をDONE、latest_resultを本記録へ更新し、指示書本文不変でfinishへ移動済み。instruction_path/contract_refと閲覧リンクを更新して一覧を再生成した。次候補T01-005は案内のみで未実行。

最終検査：Node48件＋画像3件の検査が成功。管理check・generate --check（102件、DONE9/TODO93、警告0）、要件build-requirements --check、git diff --checkが成功。開始snapshotの保全対象101ファイル（T01-003の未コミット変更も含む）、他101タスク行・他21ケース・他13fixtureを保全。移動指示書の本文hash不変、入力/出力原本hash不変、最終PowerPoint残存0。生証跡とFX02/PPTXのGit追跡0・ignore適用を確認。commit・pushなし。
