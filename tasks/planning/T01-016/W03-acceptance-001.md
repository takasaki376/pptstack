# W03技術成果・人手配布物レビュー001

Codex直接確認。親AC01とAC02の主実験を受入、AC03は自動10修正まで受入、人手の通常編集は未実施。W03全体/親DONEにはしない。

- 人手100正解50/50、11必須特徴＋slide境界の対、A選択の分類出所をW03/inputへ固定。元uncertain原JSONは保持。本番実用基準や技術正式採用ではない。
- 各候補100ID/入力hash/原PPTX物理ID/全文・実PNG/hashを直接読取。geometry TP50 FP5 FN0 TN45、COM known TP50 FP10 FN0 TN35＋正常5unknown（保守的全100はFP15）、image TP50 FP0 FN0 TN50。重大本文FNは3候補とも0。別集計コードで300行から独立再計算し不一致0。3分類・12特徴別も保存。
- 幾何概算とCOMは提案precision95%未達、imageだけ固定した合成データで提案基準を満たす。画像の正常5/実異常3とblank/句点34pixelの実欠落は主前に実証。W01 System.Drawing方式の失敗を消さない。PowerPoint参照方式は任意資料/未知文章/別書体/他Officeの保証ではない。
- 評価器：validator002の完全100を受理し、欠落/重複/未知/取り違え/別run/古いpass/path-hash/保存再開封/解析例外/人手欠落/必須画像/別画像bytesを期待reasonで拒否、14/14。validator001の別画像probeはactual/reference同一bytesを取り違えた無効変異だったため、異なるtable画像への実交換へ修正して別番号で実施。旧失敗を保持。
- 修正10：検出実績と対応付け、サイズ/配置/分割/全文復元。保存PPTXのUnicode全文/18pt/ID/非対象原25slideの全shape/tableセル/group背景を直接照合。分割後11partの画像再検査で全11がink recall1/枠外0/slide外0。17ptと実文字XへのPPTX変異を本検査器が別reasonで拒否、正常10と合わせ3/3。
- 確認資料20枚はbefore/afterを1PPTX、専用編集コピーを事前用意。operations.jsonの対象10/実slide ID/cell/group/part/指定置換/期待全文を実資料と照合。index.html/手順の順序は対象語1箇所だけ編集→Ctrl+S→閉じる→同じ資料再開封→表示確認→閉じる。フォーム6/6（失敗false保持/再表示/途中保存/10ID出力/20画像実読込）を実ブラウザーで検証。合成回答は別profile/別URLでユーザー回答ではない。
- 通常表示ui001は本文にも再描画欠けがあったため、成功宣言には使わず保全。RedrawWindow後のui002全20枚をCodexが直接見て対象本文と修正前後を確認。タイトルの一部/サムネイルにPrintWindow残像が残るため、対象本文の可読性確認に限定して採用。対象/元ファイル/slide ID/index/view9/hashはcapture.jsonとoperationsに対応。保存後after10はユーザー保存コピーからCodexが改めて確認する。

手順書は実行前に作ったが、W03-artifacts-001.jsonの一覧作成は実装後になった。事前JSONだったとは記録しない。ケース/正解/閾値/設計・label-freeの固定と各最小受入は主実験前に実施し、後付け閾値変更なし。

追加人手は修正後10の通常編集/保存再開封だけ。既確認の100正解・境界・通常保存を繰り返させない。返却JSONと保存実体・after表示の最終照合はCodex本人。画像候補の正式採用、実用基準、後続IDを実行する許可とはしない。
