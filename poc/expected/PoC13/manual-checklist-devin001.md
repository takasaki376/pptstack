# PoC13 利用者確認チェックリスト（T01-015 attempt-001）

対象run：RUN-PoC13-devin-001／作成日：2026-12-15
作業ディレクトリ：`C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-001\review\`

## 事前説明（依頼文へ転記）

- ファイルは3つ・各2枚（計6枚）。編集コピーは既に作成済みで、Ctrl+Sで上書き保存できます。
- **先に全6枚の表示確認（編集/ショー/印刷プレビュー/PNG/PDF）を終えてから**、各ファイルの2枚目（案2）だけを削除してください。削除後に無くなった案2の画面は要求しません。
- 削除はファイルごとに独立です。Aの削除がB/Cへ自動連動することはありません。
- 回答形式：「全6枚の表示4経路と編集時識別を確認、3ファイルの案2削除・保存再開封完了／問題なし」または「ファイル・案ID・項目・症状」。
- 保存が必要な画面は `review\screenshots\` へPNGで保存してください（任意だが有効画面の代替証跡になります）。

## 確認対象ファイル（絶対パス）

| 記号 | ファイル | サイズ | 案1=1枚目 | 案2=2枚目 |
|---|---|---|---|---|
| A | `C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-001\review\review-A-editable.pptx` | 960×540pt | P13-SLD-A-1 / P13-BDG-A-1 | P13-SLD-A-2 / P13-BDG-A-2 |
| B | `C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-001\review\review-B-editable.pptx` | 720×540pt | P13-SLD-B-1 / P13-BDG-B-1 | P13-SLD-B-2 / P13-BDG-B-2 |
| C | `C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-001\review\review-C-editable.pptx` | 800×650pt | P13-SLD-C-1 / P13-BDG-C-1 | P13-SLD-C-2 / P13-BDG-C-2 |

比較用PNG：`review\png\`（badge有）と `review\png-nobadge\`（badge無）。PDF：`review\pdf\review-{A,B,C}-editable.pdf`（各2ページ）。

## 表示確認 6行（各行=1ケース、4経路をすべて確認）

| # | ファイル/ページ | 案ID | 編集画面で見るもの | 期待値 | ショー/投影で見るもの | PNG/PDFで見るもの | 印刷プレビューで見るもの |
|---|---|---|---|---|---|---|---|
| 1 | review-A-editable.pptx 1枚目 | 案1 / P13-BDG-A-1 | スライド右外へスクロール/ズームし「案1」「ALT-A · P13-BDG-A-1」が読める。本文を押し動かしていない | 識別可・本文非侵入 | ワッペンが出ない・本文と固定要素が保たれる | badge画素なし・本文一致（png/A案1, pdf p1） | 同上（フルページサイズ 1/2） |
| 2 | review-A-editable.pptx 2枚目 | 案2 / P13-BDG-A-2 | 同上「案2」「ALT-A · P13-BDG-A-2」 | 同上 | 同上 | badge画素なし・本文一致（png/A案2, pdf p2） | 同上（2/2） |
| 3 | review-B-editable.pptx 1枚目 | 案1 / P13-BDG-B-1 | 「案1」「ALT-B · P13-BDG-B-1」 | 同上 | 同上 | badge画素なし・本文一致（png/B案1, pdf p1） | 同上（1/2） |
| 4 | review-B-editable.pptx 2枚目 | 案2 / P13-BDG-B-2 | 「案2」「ALT-B · P13-BDG-B-2」 | 同上 | 同上 | badge画素なし・本文一致（png/B案2, pdf p2） | 同上（2/2） |
| 5 | review-C-editable.pptx 1枚目 | 案1 / P13-BDG-C-1 | 「案1」「ALT-C · P13-BDG-C-1」 | 同上 | 同上 | badge画素なし・本文一致（png/C案1, pdf p1） | 同上（1/2） |
| 6 | review-C-editable.pptx 2枚目 | 案2 / P13-BDG-C-2 | 「案2」「ALT-C · P13-BDG-C-2」 | 同上 | 同上 | badge画素なし・本文一致（png/C案2, pdf p2） | 同上（2/2） |

ショー操作：各ファイルでスライドショー開始→Enterで2枚目へ→Escで終了。発表者表示/クリック時のままかも確認（設定はこちらで明示済み。変更した場合は記録）。
印刷プレビュー：ファイル→印刷→「フルページサイズのスライド」を選び全ページを送る。実印刷は不要。

## 削除確認 3行（表示確認の完了後に実施）

| # | ファイル | 操作 | 期待値 |
|---|---|---|---|
| D1 | review-A-editable.pptx | スライド一覧/編集画面で2枚目（案2, P13-BDG-A-2）だけを削除→Ctrl+S→閉じる→同ファイルを再開封 | 1枚だけ残り案1（指標X=110/220）。修復・警告なし |
| D2 | review-B-editable.pptx | 同上（案2, P13-BDG-B-2） | 1枚だけ残り案1（指標X=510/520）。修復・警告なし |
| D3 | review-C-editable.pptx | 同上（案2, P13-BDG-C-2） | 1枚だけ残り案1（指標X=610/620）。修復・警告なし |

※残った案1の本文・固定要素・ノートを再編集しないでください。削除は各ファイル独立です。
