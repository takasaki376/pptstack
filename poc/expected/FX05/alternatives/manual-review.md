# T01-023 通常PowerPoint操作確認（新候補）

保存先：C:\Users\takas\llmPlugin\pptstack\poc\fixtures\FX05\alternatives\review

利用者が今回新しく確認する。自動COM再開封/保存/画像は通常操作確認の代用にしない。修復要求や文字/図形の欠落、編集不可、保存/再開封の問題があれば対象名と内容を回答する。

1. content-normal.pptx：1枚目S01-E03の既存「文字変更済み」を含む手編集が維持され、許可された位置変更だけが反映されていること。
2. layout-normal.pptx：1枚目S01-E04の既存手動位置が維持され、本文「PoC12 layout-normal 許可更新」が表示されること。
3. all-normal.pptx：保護した要素全体が維持され、別の許可対象の本文だけが更新されること。
4. slide-normal.pptx：保護した1枚目が維持され、別スライドの許可本文だけが更新されること。
5. FMT-B01-before/after.pptxを比較：1枚目S01-E03はAB/CDの赤/青が入れ替わる。本文はABCDのまま。
6. FMT-B02-before/after.pptxを比較：同本文で赤の適用範囲がAからABCへ変わる。
7. FMT-B03-before/after.pptx：ABとCDの段落と異種書式が表示・編集できる。空ランの位置差は通常表示では見えないため、見える差がないこと自体は問題としない。
8. FMT-B04-before/after.pptx：継承/明示の別を持つ本文ABCDが表示・編集できる。見た目の同等性は未評価であり、同じ表示になることを必須にしない。

4つのnormalと4つのFMT-afterについて、確認用コピーの本文を1箇所変更し、別名保存・閉じる・再開封する。review原本を上書きしない。前後比較用beforeは表示確認だけでよい。

回答例：全8対象を確認し、別名編集・保存・再開封も問題なし／対象名と問題の内容。
