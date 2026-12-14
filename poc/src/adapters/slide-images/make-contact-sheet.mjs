import fs from 'node:fs';import path from 'node:path';
// Build contact-sheet.html for PoC08 manual review: per case show export PNG + show reference PNG.
const root=process.cwd();
const runId=process.argv[2]||'RUN-PoC08-20261213';
const sel=JSON.parse(fs.readFileSync('poc/expected/PoC08/selection.json','utf8'));
const refman=JSON.parse(fs.readFileSync('poc/expected/PoC08/reference-manifest.json','utf8'));
const refById=Object.fromEntries(refman.cases.map(c=>[c.id,c]));
const reviewDir=path.join(root,'poc/work/PoC08',runId,'review');
const rel=p=>path.relative(reviewDir,p).replace(/\\/g,'/');
const rows=sel.cases.map(c=>{
 const id=c.id;
 const expP=path.join(root,'poc/runs',runId,'PoC08/exports/rep1',`${id}__main1920__r1.png`);
 const showP=path.join(root,refById[id].show_reference.path);
 const normP=refById[id].normal_reference?.path?path.join(root,refById[id].normal_reference.path):null;
 const dyn=c.dynamic||refById[id].dynamic;
 const dynNote=dyn?`<br><b>動的:</b> ${dyn.spec?dyn.spec.note:''}`:'';
 return `<tr><td>${id}</td><td>${c.original_id||''}</td><td>${c.review_file||''} p${c.review_page??''}</td>`
  +`<td><a href="${rel(expP)}"><img src="${rel(expP)}" loading="lazy"></a><br>export 1920w</td>`
  +`<td><a href="${rel(showP)}"><img src="${rel(showP)}" loading="lazy"></a><br>show ref</td>`
  +`<td>${normP?`<a href="${rel(normP)}"><img src="${rel(normP)}" loading="lazy"></a><br>normal ref`:''}${dynNote}</td></tr>`;
}).join('\n');
const html=`<!doctype html><meta charset="utf-8"><title>PoC08 contact sheet ${runId}</title>
<style>body{font-family:sans-serif}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px;vertical-align:top;font-size:12px}img{max-width:640px;border:1px solid #ddd}</style>
<h1>PoC08 ${runId} 画像化レビュー</h1>
<p>左=Slide.Export PNG(1920w)、中=ショー開始フレーム基準、右=通常表示基準/動的メモ。見比べて欠落・置換・崩れを確認。詳細手順は manual-checklist.md。</p>
<table><tr><th>ID</th><th>元ID</th><th>source</th><th>export PNG</th><th>show基準</th><th>normal/動的</th></tr>
${rows}
</table>`;
fs.writeFileSync(path.join(reviewDir,'contact-sheet.html'),html);
console.log('written',path.join(reviewDir,'contact-sheet.html'));
