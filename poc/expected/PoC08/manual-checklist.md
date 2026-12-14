# PoC08 代表20枚 画像化 確認チェックリスト

対象：`poc/work/PoC08/RUN-PoC08-20261213/review/` の source-FX02-A.pptx/source-FX02-B.pptx/source-FX02-C.pptx/source-FX03.pptx/source-FX06-01.pptx/source-FX06-02.pptx/source-FX06-06.pptx/source-FX07.pptx と対応する image-editable-*.pptx（同名で source→image-editable）、contact-sheet.html。
※レビュー用ファイルは元素材ごとのサブセットコピー（テーマ/マスタを原本から保持）。旧・サイズ別集約版はテーマ上書きのため invalid-theme-merge/ へ退避。
各ファイルを開き、以下を実施して Ctrl+S → 閉じる → 再開封。全ページの画像は独立しており、1ページの操作は他ページへ反映しません。

各行の操作：
1. source側の通常表示とスライドショー、対応PNG（contact-sheetの主PNGリンク）を見比べ、日本語/図表/画像/透過/線/ロゴの欠落・置換を確認。
2. image-editable側でそのページの画像（画像オブジェクト名=SLIDE_IMAGE_<論理ID>）を選択し、右矢印1回で少し右へ移動（単一画像として選択/移動できること。分解されないこと）。移動後は元に戻さない。ページ外にはみ出さない余白を事前に用意済み。
3. 全ページ終了後にCtrl+S→閉じる→再開封し、移動が保持され警告がないことを確認。

| # | 論理ID | 元ID | source file | page | image file | page | 画像obj名 | 操作前位置(pt) | 操作後期待 | 期待結果 | 種別/備考 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | IMG01 | FX02-A-M1-L1 | source-FX02-A.pptx | 1 | image-editable-FX02-A.pptx | 1 | SLIDE_IMAGE_IMG01 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 2 | IMG02 | FX02-B-M1-L1 | source-FX02-B.pptx | 1 | image-editable-FX02-B.pptx | 1 | SLIDE_IMAGE_IMG02 | x=20,y=20,w=680,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 3 | IMG03 | FX02-C-M1-L1 | source-FX02-C.pptx | 1 | image-editable-FX02-C.pptx | 1 | SLIDE_IMAGE_IMG03 | x=20,y=20,w=760,h=610 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 4 | IMG04 | FX03-S02 | source-FX03.pptx | 1 | image-editable-FX03.pptx | 1 | SLIDE_IMAGE_IMG04 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 5 | IMG05 | FX03-S03 | source-FX03.pptx | 2 | image-editable-FX03.pptx | 2 | SLIDE_IMAGE_IMG05 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 6 | IMG06 | FX03-S07 | source-FX03.pptx | 3 | image-editable-FX03.pptx | 3 | SLIDE_IMAGE_IMG06 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 7 | IMG07 | FX03-S11 | source-FX03.pptx | 4 | image-editable-FX03.pptx | 4 | SLIDE_IMAGE_IMG07 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | アニメーション：ショー開始後、クリックごとにANIM_A(1回目：準備)→ANIM_B(2回目：確認)の順で出ることを確認。静止PNGは開始フレーム（未クリック） |
| 8 | IMG08 | FX03-S12 | source-FX03.pptx | 5 | image-editable-FX03.pptx | 5 | SLIDE_IMAGE_IMG08 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 音声：ショーでAUDIO図形をクリックし約2秒(2000ms)の再生を確認。音はPNGに含まれない |
| 9 | IMG09 | FX06-D01-N | source-FX06-01.pptx | 1 | image-editable-FX06-01.pptx | 1 | SLIDE_IMAGE_IMG09 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 10 | IMG10 | FX06-D07-H | source-FX06-02.pptx | 1 | image-editable-FX06-02.pptx | 1 | SLIDE_IMAGE_IMG10 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 11 | IMG11 | FX06-X04 | source-FX06-06.pptx | 1 | image-editable-FX06-06.pptx | 1 | SLIDE_IMAGE_IMG11 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 12 | IMG12 | FX07-G01 | source-FX07.pptx | 1 | image-editable-FX07.pptx | 1 | SLIDE_IMAGE_IMG12 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 13 | IMG13 | FX07-G02 | source-FX07.pptx | 2 | image-editable-FX07.pptx | 2 | SLIDE_IMAGE_IMG13 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 14 | IMG14 | FX07-G03 | source-FX07.pptx | 3 | image-editable-FX07.pptx | 3 | SLIDE_IMAGE_IMG14 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 15 | IMG15 | FX07-G04 | source-FX07.pptx | 4 | image-editable-FX07.pptx | 4 | SLIDE_IMAGE_IMG15 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 16 | IMG16 | FX07-G05 | source-FX07.pptx | 5 | image-editable-FX07.pptx | 5 | SLIDE_IMAGE_IMG16 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 17 | IMG17 | FX07-G06 | source-FX07.pptx | 6 | image-editable-FX07.pptx | 6 | SLIDE_IMAGE_IMG17 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 18 | IMG18 | FX07-G07 | source-FX07.pptx | 7 | image-editable-FX07.pptx | 7 | SLIDE_IMAGE_IMG18 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 19 | IMG19 | FX07-T01 | source-FX07.pptx | 8 | image-editable-FX07.pptx | 8 | SLIDE_IMAGE_IMG19 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |
| 20 | IMG20 | FX07-T02 | source-FX07.pptx | 9 | image-editable-FX07.pptx | 9 | SLIDE_IMAGE_IMG20 | x=20,y=20,w=920,h=500 | xが矢印1回分(>0)増加・ページ内・比率維持 | 単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし | 静止 |

回答形式：「全20枚の表示と画像移動、保存・再開封、動的2例の確認完了／問題：なし」または「問題：ファイル・ページ・症状」。
