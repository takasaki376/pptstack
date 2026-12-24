# W03設計001のレビュー

Codex直接担当。Aの許諾を技術分類だけに限定し、元uncertain/実用観点を保持。GTと候補入力の分離、source全文を読む欠落検査と分類ラベル非混入、幾何概算/COM不明/画像描画の手法差を確認。候補の失敗を基準変更で救済しない。

画像代替は未実証APIを含むため、Slide.Duplicate/SlideRange.Item/MoveTo/Slide.Delete/PageSetupサイズ/Shapes.Deleteによる保持対象の独立化を8例で先に実証する。shape translation/画像寸法/正常受理/実小欠落拒否が揃わなければ全100禁止。8例中normal5/異常3は主100へ別母数追加しない。配布物は修正後に再レビューする。

現時点の許可範囲：label-free入力による画像代替最小実装/実証と評価器実装。mainへの受入は実出力を直接見て別記録。通常設計レビューの利用者追加承認は不要。
