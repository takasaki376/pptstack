# W03画像代替の局所修正002

最小image-smoke-001でPageSetup1600×900に変えると既存shape寸法も拡大された。保存物・実行版・失敗JSONを保全して全100禁止。入力source hash不変。

PageSetup変更を完全に除去し、960×540ptのまま対象ancestorだけ移動する。各caseのframe左を350pt（縦書きは左へ文字が伸びるため650pt）、上を150ptへ平行移動。shift_x/yはcaseごと保存し、原frameと元slide範囲を同じoffsetへ写す。geometry/COMを画像の正解にしない。画像判定は実字形pixelから行い、元frame/slideは比較領域の定義に使う。

actual/referenceを1920×1080で出力。XMLの累積group変換/table cellのglobal boundsを解析し、原frame+offset/原本文/18pt/方向/rotationが一致するか8例で検証。PNGの字形がcanvas端へ達してしまう例はclipped_unknownとし正常にしない。固定閾値（各RGB<96、ink recall0.995、frame/slide外2pixel超）は001から変更なし。

根拠：Microsoft Learn [Slide.Duplicate](https://learn.microsoft.com/en-us/office/vba/api/powerpoint.slide.duplicate)はSlideRangeを返す。MoveToは同collection内の位置、PageSetup寸法はpt。スモークでresizeの実副作用を観測したため、その経路を避ける局所設計。外部設定緩和/インストール/原本変更なし。通常レビューとしてCodexがこの修正を受入、8例再実証後にだけ主100へ進む。
