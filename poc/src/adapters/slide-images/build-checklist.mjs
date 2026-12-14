import fs from 'node:fs';
// Regenerate manual-checklist.md/csv from selection.json (per-source subset packaging).
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const cases=sel.cases;
const files=[...new Set(cases.map(c=>c.review_file))];
const dyn={IMG07:'アニメーション：ショー開始後、クリックごとにANIM_A(1回目：準備)→ANIM_B(2回目：確認)の順で出ることを確認。静止PNGは開始フレーム（未クリック）',IMG08:'音声：ショーでAUDIO図形をクリックし約2秒(2000ms)の再生を確認。音はPNGに含まれない'};
let md='# PoC08 代表20枚 画像化 確認チェックリスト\n\n対象：`poc/work/PoC08/RUN-PoC08-20261213/review/` の '+files.join('/')+' と対応する image-editable-*.pptx（同名で source→image-editable）、contact-sheet.html。\n※レビュー用ファイルは元素材ごとのサブセットコピー（テーマ/マスタを原本から保持）。旧・サイズ別集約版はテーマ上書きのため invalid-theme-merge/ へ退避。\n各ファイルを開き、以下を実施して Ctrl+S → 閉じる → 再開封。全ページの画像は独立しており、1ページの操作は他ページへ反映しません。\n\n各行の操作：\n1. source側の通常表示とスライドショー、対応PNG（contact-sheetの主PNGリンク）を見比べ、日本語/図表/画像/透過/線/ロゴの欠落・置換を確認。\n2. image-editable側でそのページの画像（画像オブジェクト名=SLIDE_IMAGE_<論理ID>）を選択し、右矢印1回で少し右へ移動（単一画像として選択/移動できること。分解されないこと）。移動後は元に戻さない。ページ外にはみ出さない余白を事前に用意済み。\n3. 全ページ終了後にCtrl+S→閉じる→再開封し、移動が保持され警告がないことを確認。\n\n| # | 論理ID | 元ID | source file | page | image file | page | 画像obj名 | 操作前位置(pt) | 操作後期待 | 期待結果 | 種別/備考 |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n';
let csv='row,logical_id,original_id,source_file,source_page,image_file,image_page,picture_name,pos_before_pt,expected_after,note\n';
let r=0;
for(const cs of cases){
 r++;
 const img=cs.review_file.replace('source','image-editable');
 const [W,H]=cs.slide_size_pt;
 const pos=`x=20,y=20,w=${W-40},h=${H-40}`;
 const note=cs.expected_state.kind==='dynamic'?(dyn[cs.id]||'動的'):'';
 const cells=[r,cs.id,cs.original_id,cs.review_file,cs.review_page,img,cs.review_page,cs.picture_name,pos,'xが矢印1回分(>0)増加・ページ内・比率維持','単一画像選択/移動可・分解なし・保存再開封後も移動保持・警告なし',note||'静止'];
 md+='| '+cells.join(' | ')+' |\n';
 csv+=cells.join(',')+'\n';
}
md+='\n回答形式：「全20枚の表示と画像移動、保存・再開封、動的2例の確認完了／問題：なし」または「問題：ファイル・ページ・症状」。\n';
fs.writeFileSync('poc/expected/PoC08/manual-checklist.md',md);
fs.writeFileSync('poc/expected/PoC08/manual-checklist.csv',csv);
console.log('checklist rows='+r);
