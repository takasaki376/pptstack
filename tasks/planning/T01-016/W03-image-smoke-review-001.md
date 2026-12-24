# W03画像代替最小実証の受入

Codex。image-smoke-001はcanvas変更がshapeもresizeして停止。image-smoke-002は原960×540を維持し8対象を平行移動してactual/reference16枚を保存再開封。XMLで本文・18pt・frame+offset・寸法・物理ID/参照対応を照合し不一致0、終了後PID0。

analysis001はDrawImageUnscaledが144dpi PNGを96dpi canvasへ実質縮小し、未描画透明領域のRGB0を黒字と誤認。巨大なcanvas端の黒領域としてunknownになった。全100は禁止のまま、画素単位のsource/destination矩形と白背景への合成へ修正。固定閾値は変更しない。旧結果/変異画像を保全。analysis001の実行ソース独立snapshotは未取得であり、最新ソースをその当時版だと説明しない。

analysis002：正常R003(table)/R013(group)/R016(±1正常)/R026(rotation)/R028(vertical)の5件すべてink recall1/枠外0、受理。R004 slide_outside、R008 frame_overflow(枠外黒画素9)、R009 missing_text(recall0.42358)を検知。候補はGTを読んでいない。別途正常R016の実PNGをblank化してrecall0、末尾句点の連結黒字34pixelを実際に除去してrecall0.98024、どちらも固定0.995閾値でmissing_textとして拒否。小欠落と全白紙を区別して証跡保全。

画像candidate代替の最小受入。ここから同方式の全100へ進める。主100の精度は未測定。原source/人手正解とこのスモークの母数を混ぜない。主100にも保存再開封/XML/PNG/hash/不明の検査を同じ経路で適用する。
