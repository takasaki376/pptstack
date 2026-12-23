# W02 最小試作受入001

2026-12-20 Codex。prototype-003の12領域/3枚を保存PPTX・COM/XML・PNGで照合し12/12一致。3PNGを直接確認。縦書き4、回転25度、表セル、group、未導入フォント指定、校正±1ptを実行した。

- 初回prototypeは表セルへtextbox固有setterを使って失敗。コード/結果を保全し、表セルはネイティブframeを保持して実値を検査するよう修正。prototype-002以降は単一行間/18pt/全文/方向が一致。
- prototype-002では縦書きの収容不能がスライド外へ達した。主実験前に入力の旧版を保全し、欠陥意図の縦書きframeを同じpanel内で右へ320pt移動。prototype-003で内容がslide内に残ることを確認した。意図ラベル・要求元全文・寸法基準は変えていない。
- calibrationは保存再開封後のYu Gothic18pt/SpaceWithin1.0を確認。文字境界高さ21.6pt、上下余白8ptを加えた基準29.6ptに対し±1ptを入力へ固定。
- baseline hash不変、終了後POWERPNT0。入力と実行コードhashは各process/generation JSONに保存。
- これらは意図ラベルの人手正解化ではない。100件の正式精度評価は未実施。

判定：W02 S06の100領域生成へ進行可。未導入フォントの実際の代替フォント名は不明のまま保持。画像候補のSystem.Drawing未達は継承し、主評価前に代替実証する。
