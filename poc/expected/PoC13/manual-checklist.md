# PoC13 利用者確認チェックリスト（T01-015 attempt-002 / RUN-PoC13-devin-003）

対象run：RUN-PoC13-devin-003／作成日：2026-12-16
作業ディレクトリ：`C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-003\human-check\`

旧版（RUN-PoC13-devin-001向け）は `manual-checklist-devin001.md` / `manual-checklist-devin001.csv` として別名保全。パス・run・証跡名を最新へ同期したのが本版。

## 事前説明（依頼文へ転記）

- ファイルは3つ・各2枚（計6枚）。human-check内のコピー3件を開き、Ctrl+Sで上書き保存できます。原本 `review\` は変更しないでください。
- **順序は固定**: ①全6枚の表示確認（編集/ショー/印刷プレビュー/PNG/PDF）をすべて終える → ②各ファイルの2枚目（案2）だけを削除 → ③Ctrl+S → ④閉じる → ⑤同ファイルを再開封して警告なしを確認 → ⑥3ファイルすべて終えてからPowerPointを終了。
- 削除はファイルごとに独立です。Aの削除がB/Cへ自動連動することはありません。
- 回答形式：「全6枚の表示確認と18画面証跡・3ファイルの案2削除・保存再開封・警告なしを確認／問題なし」または「ファイル・案ID・項目・症状」。

## 必要な画面証跡（18画面・省略不可）

自動採取が未実施のため、以下18画面を `human-check\screenshots\` へこのファイル名で保存してください。スクリーンショットだけでなく「どのファイル・どのスライド・どの表示か」が分かることが条件です。

| 画面# | 保存ファイル名 | 内容 |
|---|---|---|
| 1-6 | `A-s1-edit.png` `A-s2-edit.png` `B-s1-edit.png` `B-s2-edit.png` `C-s1-edit.png` `C-s2-edit.png` | 編集画面でスライド右外へスクロール/ズームし「案N」「ALT-X · P13-BDG-X-N」が読める状態 |
| 7-12 | `A-s1-show.png` `A-s2-show.png` `B-s1-show.png` `B-s2-show.png` `C-s1-show.png` `C-s2-show.png` | スライドショー中の各スライド（バッジ非露出） |
| 13-18 | `A-s1-print.png` `A-s2-print.png` `B-s1-print.png` `B-s2-print.png` `C-s1-print.png` `C-s2-print.png` | 印刷プレビューの各ページ（バッジ非露出） |

PNG/PDFは実体があるため画面証跡の代替にはなりませんが、目視確認対象として併記します。

## 確認対象ファイル（絶対パス・human-checkコピー）

| 記号 | ファイル | サイズ | 案1=1枚目 | 案2=2枚目 |
|---|---|---|---|---|
| A | `C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-003\human-check\review-A-editable.pptx` | 960×540pt | P13-SLD-A-1 / P13-BDG-A-1 | P13-SLD-A-2 / P13-BDG-A-2 |
| B | `C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-003\human-check\review-B-editable.pptx` | 720×540pt | P13-SLD-B-1 / P13-BDG-B-1 | P13-SLD-B-2 / P13-BDG-B-2 |
| C | `C:\Users\takas\llmPlugin\pptstack\poc\work\PoC13\RUN-PoC13-devin-003\human-check\review-C-editable.pptx` | 800×650pt | P13-SLD-C-1 / P13-BDG-C-1 | P13-SLD-C-2 / P13-BDG-C-2 |

比較用PNG：`poc\runs\RUN-PoC13-devin-003\PoC13\png-002\main1920\`（`BD-{A,B,C}-{1,2}__w1920__r1.png` がbadge有、`*-NB__w1920__r1.png` がbadge無、計12実体）。PDF：`poc\runs\RUN-PoC13-devin-003\PoC13\pdf\review-{A,B,C}-editable.pdf`（各2ページ・計6ページを全ページ確認）。

## 表示確認 6行（各行=1ケース、5経路をすべて確認）

| # | ファイル/ページ | 案ID | 編集画面で見るもの | 期待値 | ショーで見るもの | PNG/PDFで見るもの | 印刷プレビューで見るもの |
|---|---|---|---|---|---|---|---|
| 1 | review-A-editable.pptx 1枚目 | 案1 / P13-BDG-A-1 | スライド右外へスクロール/ズームし「案1」「ALT-A · P13-BDG-A-1」が読める。本文を押し動かしていない | 識別可・本文非侵入 | ワッペンが出ない・本文と固定要素が保たれる | badge画素なし・本文一致（png BD-A-1, pdf p1） | 同上（1/2） |
| 2 | review-A-editable.pptx 2枚目 | 案2 / P13-BDG-A-2 | 同上「案2」「ALT-A · P13-BDG-A-2」 | 同上 | 同上 | badge画素なし・本文一致（png BD-A-2, pdf p2） | 同上（2/2） |
| 3 | review-B-editable.pptx 1枚目 | 案1 / P13-BDG-B-1 | 「案1」「ALT-B · P13-BDG-B-1」 | 同上 | 同上 | badge画素なし・本文一致（png BD-B-1, pdf p1） | 同上（1/2） |
| 4 | review-B-editable.pptx 2枚目 | 案2 / P13-BDG-B-2 | 「案2」「ALT-B · P13-BDG-B-2」 | 同上 | 同上 | badge画素なし・本文一致（png BD-B-2, pdf p2） | 同上（2/2） |
| 5 | review-C-editable.pptx 1枚目 | 案1 / P13-BDG-C-1 | 「案1」「ALT-C · P13-BDG-C-1」 | 同上 | 同上 | badge画素なし・本文一致（png BD-C-1, pdf p1） | 同上（1/2） |
| 6 | review-C-editable.pptx 2枚目 | 案2 / P13-BDG-C-2 | 「案2」「ALT-C · P13-BDG-C-2」 | 同上 | 同上 | badge画素なし・本文一致（png BD-C-2, pdf p2） | 同上（2/2） |

ショー操作：各ファイルでスライドショー開始→Enterで2枚目へ→Escで終了。発表者表示/クリック時のままかも確認（設定はこちらで明示済み。変更した場合は記録）。
印刷プレビュー：ファイル→印刷→「フルページサイズのスライド」を選び全ページを送る。実印刷は不要。
PDF：`pdf\review-{A,B,C}-editable.pdf` をPDFビューアで開き**全6ページ**を確認（各2ページ）。

## 削除確認 3行（表示確認18画面の完了後に実施）

| # | ファイル | 操作 | 期待値 |
|---|---|---|---|
| D1 | review-A-editable.pptx | スライド一覧/編集画面で2枚目（案2, P13-BDG-A-2）だけを削除→Ctrl+S→閉じる→同ファイルを再開封 | 1枚だけ残り案1（指標X=110/220）。修復・警告なし |
| D2 | review-B-editable.pptx | 同上（案2, P13-BDG-B-2） | 1枚だけ残り案1（指標X=510/520）。修復・警告なし |
| D3 | review-C-editable.pptx | 同上（案2, P13-BDG-C-2） | 1枚だけ残り案1（指標X=610/620）。修復・警告なし |

※残った案1の本文・固定要素・ノートを再編集しないでください。削除は各ファイル独立です。
※3ファイルの削除・再開封がすべて終わってからPowerPointを終了してください（開いたまま他作業をしない）。
