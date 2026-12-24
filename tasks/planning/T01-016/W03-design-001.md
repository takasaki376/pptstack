# W03 Codex直接実行設計001

W02は利用者のA選択と全100/50:50/全特徴対の照合を受入。source/input/GTはW03/inputへhash固定。Codexが設計・実装・実体検証を担当し、Devinは使用しない。

## 候補と固定値

候補はdetector-input.jsonのみを読み、source_text（独立要求元全文）と保存XML抽出文字・書式・位置、COM観測、画像参照を入力にする。case_id/意図/人手分類/重大欠落を渡さずassertLabelFreeで拒否。評価器だけがGTを読む。

1. geometry：保存文字と要求全文をUnicode列比較。文字数にASCII0.5×font/非ASCII1×fontの幅を割り当て、行送り1.2×fontで収容幅/高さを概算。wrapと改行、縦書きの列、回転frameの四隅AABB、slide寸法を計算。外側frameから0.5pt超を疑義。字形を実測しない概算であり、精度未達はそのまま記録。
2. powerpoint_bounds：実PowerPointの保存再開封観測を使用。source/fulltext差分、水平/縦書きBoundLeft/Top/Width/Heightと外側frame、slideを比較、許容0.5pt。回転はAABB近似であることを記録。表セルはRangeの原点がグローバルでないため幅/高さ容量を別に比較し、未解決の原点はpartialとして残す。未対応を正常へ変換しない。
3. image：W01 System.Drawing独立フォント描画方式は不合格のまま。代替は**保存された対象だけ**のPowerPoint描画と、同じネイティブ対象へ要求全文を戻した参照描画を比較。原slideをDuplicate、対象ancestorだけ保持、canvas1600×900ptへ拡張し対象を(+320,+180)pt移動、3200×1800PNGで実証。原slideの範囲はこのoffset上の960×540pt。caseごとactual/referenceの2枚。表は親table保持で左上セルだけ画像対象。グループは親を移動しXML変換を検証。実際の原PNGにも対応を保持。

画像の黒字画素はR/G/B各<96。正常glyph比較のink recall>=0.995、黒画素のframe/slide外が2pixel超を疑義。参照とactualは同一サイズ/同一配置、frame四隅の回転polygonへpixel中心を逆回転して判定。表の残3セルや周辺contextはROIから除外、灰色frame/ガイドは黒字閾値から外れる。PNGは実bytes/寸法/hashと保存PPTXの実IDを照合。固定値は主100を読む前に確定し、後付け緩和しない。

画像方式の最小は正常R003（表）、R016（±1正常）、R013(group)、R028(縦)、R026(回転)と、欠落R009、枠外R008、slide外R004。各actual/referenceを保存再開封→PNG→XML解析。正常を受理すること、実画像blankと句点1字分のwhite変異を拒否することを主100前に確認。スモーク失敗なら全100へ進まず、原因と新番号で局所修正。表示canvas変更で実shape座標/文字が変わっていないかも確認。

## 集計

3×100行を同GTへ結合。全ID集合/source hash/実測参照を検証し、全体/3分類/特徴別TP/FP/FN/TN、precision/recall、重大本文FN、対応率を再計算。null/unknownを正常0としない。known-onlyの混同行列に加え、未対応positiveをFN・未対応negativeをFPと置く保守的な全100上下限を区別して記録。提案閾値98%/95%/重大FN0は未承認のまま。境界5は利用者Aで技術分類した出所を保持し、実用上の文字切れ評価と同一視しない。

## 修正10と人手

正式検出後に、検出されたR001/R005/R009/R042/R004/R024/R020/R011/R034/R043を候補に固定。最終的な検出実績を照合してから採用。サイズ（18ptを下げず枠を広げる）、分割（R020の3段落を2native shapeへ、join改行で全文保持）、配置（slide外2）を含め、欠落は独立要求元全文から復元。非対象90とcontext全保持、保存再開封/全文/18pt/境界/画像を検査。失敗時は当該方式だけ局所修正。

確認資料はbefore/afterの20枚を1PPTXへまとめ、専用編集コピーを事前用意。各after本文の最初の「確認」を「点検」へ置換する通常編集を10対象へ指定（分割は該当partを明記）。これは修正アルゴリズムの全文保持検査と別の、意図した利用者編集として期待文字を定義。保存→閉じる→再開封→表示確認→閉じる。元の全ケースに対する再確認は要求しない。20通常画面は取得可能な経路をCodexが準備し、利用者保存後のafterはCodexが保存物から直接回収/照合。

## 評価器と保全

正常一式100を受理した後、欠落/重複/未知/取り違え/別run/古いpass/path-hash不一致/保存再開封失敗/解析例外/人手欠落/画像欠落/修正全文欠落/18pt下限違反を、実JSON/PPTX/PNGの独立コピーへ注入し本評価器を通す。期待reasonも照合。未実施をpassにしない。全出力はW03内新番号で衝突停止、原本/利用者保存物/全失敗を保全。PowerPoint事前PID0/所有判定/所有資料Close/Quit/親PID0。インストール・commit・push・他IDなし。
