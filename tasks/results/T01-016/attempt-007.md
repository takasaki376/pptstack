# T01-016 実行結果 attempt-007

BLOCKED（修正後10件の利用者通常編集待ち）。開始2026-12-22T22:25:58.833Z。利用者がcriterion-resolution-001案Aを明示選択。元uncertain JSON/全履歴を残し、5件を技術分類frame_overflowへ対応付け、実用上の不具合とは区別。全100正解・50/50・11必須特徴の対をCodexが再照合しW02受入。技術正式採用/本番要件変更は承認されていない。

W03/inputにsource/入力v0.3/正解/分類許諾/label-free候補入力を固定。保存実体から全文・位置・ID・書式と実測参照を確認。旧canonical fixtureはbeforeコピーへ保全してv0.3へ昇格。全候補のコードは人手正解やD/Nラベルを読み込まず、同じ100IDで評価器のみが結合する。

AC01受入、AC02/03/04はW03設計→画像代替最小実証→正式評価→10修正→人手通常編集の順で実施予定。後続ID/Devinへの再委託なし。

## ACと現在結果

| AC | 実施結果 | 未完了 |
|---|---|---|
| AC01 | 人手100/50:50と全特徴対を直接照合。Aによる技術分類と実用意見を分離 | なし（旧元回答と全版保全） |
| AC02 | 3候補×100、全3分類/12特徴/重大本文FNを算出し独立再計算一致 | 最終報告の全体整合監査 |
| AC03 | 修正10の保存再開封/全文/18pt/非対象保持、画像11part再検査を通過 | 利用者の通常編集/保存再開封、その保存実体とafter画面のCodex直接検査 |
| AC04 | 評価器14/14、修正正常/実PPTX異常3/3、画像blank/小欠落、現証跡/コード索引 | 利用者回収後の新索引・最終監査・親完了判定 |

## 実測

geometry：TP50/FP5/FN0/TN45、precision90.91%/recall100%。COM：known50/10/0/35と正常5unknown、known precision83.33%、保守的全100precision76.92%。image：50/0/0/50、precision/recall100%。重大本文FN各0。比較の境界5は技術分類で実用不具合と同一視しない。後付け閾値緩和なし、画像だけこの合成データで提案精度を満たす。正式採用の承認ではない。

source/input/GT/code hashと300結果はW03/evaluation-001、画像実体はimage-main-001（200slides/200PNG）、8スモークは別母数。geometry概算誤差、COM字形と行送り/表セル原点の未解決を過検知/partialで記録。PowerPoint参照方式も未知資料/フォント/Office/他OSの保証なし。実代替フォント名は未同定。

## 修正と利用者確認

corrections-main-001は25元スライド＋20snapshotの45枚、review-sourceは20枚のみ。修正10件にサイズ/配置/分割/全文復元を含め、原文をUnicode列で一致、全run18pt、非対象shape/tableセル/グループ背景保持。分割後11partをimage-corrected-001で再描画し全てink recall1/枠外0/slide外0。

manual-review-001/review-edit.pptxが利用者専用20枚（初期hash8b4b44e1a6559e07515f9609e0695754518ba1aac0d78aeda9ad3baea74d8f20）。index.html/operations.json/manual-checklist.mdに対象10/slide/場所/置換語/期待全文/保存再開封/画面方針を具体化。偶数after10で指定語1箇所だけ打ち替え、Ctrl+S→閉じる→再開封→確認→閉じる。返却はcorrection-edit-return-001.json。旧100正解を再確認させない。

ui001は本文欠けで保全し不採用。RedrawWindow後のui002全20の対象本文を直接確認（タイトル/サムネイルの残像は評価外）。人手後のafter10はCodexが保存済みコピーを保全し直接表示確認する。利用者PPTX/返却をDevinへ委託しない。配布フォームの正常/失敗false/復元/途中保存/10ID出力/20実画像読込の6検証を通過。

## 失敗・手順上の制約と保全

image-smoke001はcanvas変更がshapeもresizeして停止。002でサイズ維持/平行移動へ修正、analysis001のDPI変換/透明RGB誤認も実pixel合成へ修正しanalysis002を受入。旧失敗と変異を保持。analysis001の実行ソースsnapshotは未取得、現コードを当時版と偽らない。validator001は同一bytesのactual/referenceを交換して無効負例となり、002で別table画像へ交換し期待image_hashで拒否。修正最小4例を通過後に10へ進んだ。

W03事前ファイル一覧JSONの作成が遅れ、実装後inventoryとしてW03-artifacts-001.jsonへ明記。設計/正解/主閾値の事前固定と最小受入は実施済み。時間/費用/トークン削減は未測定。詳細レビューW03-acceptance-001.md。証跡/コード/監査はW03/manual-wait-002/。最初のmanual-wait001は検証器用の意図的破損PPTXまで正常ZIPとして解析し停止したため保全。002ではその既知負例だけをparse-failure/nullとして索引化し、正常資料の解析失敗は従来どおり拒否する。管理検査後も人手未実施のためDONE移動せず、別IDは実行しない。
