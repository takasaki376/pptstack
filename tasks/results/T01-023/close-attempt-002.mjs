import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
const root='tasks/results/T01-023',read=p=>JSON.parse(fs.readFileSync(p)),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put=(p,v)=>{if(fs.existsSync(p))throw Error('Preserve '+p);fs.writeFileSync(p,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');};
const started=new Date().toISOString(),previous=read(root+'/final-validation.json'),ledger=read('tasks/task-index.yaml'),before=structuredClone(ledger),t=ledger.tasks.find(t=>t.id==='T01-023');
assert.equal(t.status,'BLOCKED');assert.equal(t.latest_result,root+'/attempt-001.md');
const preserved=[root+'/attempt-001.md',root+'/final-validation.json',root+'/input-snapshot.json'].map(p=>({path:p,sha256:hash(p)}));
for(const p of previous.code)assert.equal(hash(p.path),p.sha256,'Candidate code changed '+p.path);
const reviews=read('poc/expected/FX05/alternatives/review-manifest.json');for(const p of reviews.files)assert.equal(hash(p.path),p.sha256,'Review original changed '+p.path);
const evidence=read('poc/runs/RUN-T01-023-20261209/T01-023/evidence-index-001.json');for(const p of evidence.raw_outputs)assert.equal(hash(p.path),p.sha256,'Raw evidence changed '+p.path);
const instructionHash=hash(t.instruction_path);assert.equal(instructionHash,read(root+'/input-snapshot.json').instruction_sha256);
put('poc/expected/FX05/alternatives/confirmation.json',{status:'confirmed',recorded_at:started,task:'T01-023',user_statement:'全8対象を確認し、別名編集・保存・再開封も問題なし',scope:'four normal candidate B outputs and four FMT-after fixtures; before/after display comparison per pending review question',review_manifest:'poc/expected/FX05/alternatives/review-manifest.json',review_original_hashes_verified:true,normal_display_edit_save_reopen:'user_confirmed_no_issues',repair_or_missing_content_or_edit_save_issue:'none_reported_in_response_to_explicit_review_question',automatic_native_checks_separate:true,formal_adoption_or_threshold_approval:false,reference_result:root+'/attempt-002.md'});
let issue=fs.readFileSync('issues/ISSUE-T01-023-01.md','utf8').replace('- 状態：OPEN','- 状態：CLOSED');issue=issue.replace(/- 現状：[^\n]+/,'- 現状：利用者が新8対象の表示・別名編集・保存・再開封について「問題なし」と回答。必須通常操作の確認待ちを解消。');issue+='\n- 解消記録：poc/expected/FX05/alternatives/confirmation.json、tasks/results/T01-023/attempt-002.md。旧attempt-001のBLOCKED記録は保全。再実験・旧版回答の転用・技術承認なし。\n';fs.writeFileSync('issues/ISSUE-T01-023-01.md',issue);
const index=read('issues/issue-index.yaml');const item=index.issues.find(i=>i.id==='ISSUE-T01-023-01');assert.equal(item.status,'OPEN');item.status='CLOSED';item.resolution_ref='poc/expected/FX05/alternatives/confirmation.json';fs.writeFileSync('issues/issue-index.yaml',JSON.stringify(index,null,2)+'\n');
let report=fs.readFileSync('poc/reports/alternative-comparison.md','utf8');
report=report.replace('タスク状態BLOCKED','タスク状態DONE').replace('新8対象の通常操作確認待ち。自動検査や旧版の確認で代用しない。','利用者が新8対象の表示・別名編集・保存・再開封を問題なしと確認。[確認記録](../expected/FX05/alternatives/confirmation.json)を採用。');
report=report.replace('必須通常操作未確認のため最終受入前。','新8対象の通常操作確認取得済み。').replace('確認を依頼済みで、回答を待つ。','[今回の回答](../expected/FX05/alternatives/confirmation.json)を記録済み。旧版の回答は流用していない。');
report+='\n## 確認後の完了記録\n\n利用者回答「全8対象を確認し、別名編集・保存・再開封も問題なし」を受領し、[attempt-002](../../tasks/results/T01-023/attempt-002.md)で完了。attempt-001と自動証跡中のpendingは当時の状態として保全する。新しい実験/アプリ操作/性能測定は行わず、review原本12ファイル・旧実験コード・raw証跡のhashを照合した。タスクDONEは技術採用や閾値承認ではなく、ID旧未達・空ランraw差等の制約は維持する。\n';fs.writeFileSync('poc/reports/alternative-comparison.md',report);
const dest='tasks/finish/T01-023.md';assert.equal(fs.existsSync(dest),false);assert.ok(path.resolve(dest).startsWith(path.resolve('tasks/finish')+path.sep));fs.renameSync(t.instruction_path,dest);assert.equal(hash(dest),instructionHash);t.status='DONE';t.instruction_path=dest;t.contract_ref=dest+'#task-contract';t.latest_result=root+'/attempt-002.md';
put(root+'/attempt-002.md',`# T01-023 実行結果 attempt-002

- 実行状態：完了
- タスク状態：DONE
- 指示書実行時パス：tasks/instructions/T01/T01-023.md／現在：tasks/finish/T01-023.md
- 版：0.1、hash：${instructionHash}（移動前後不変）
- 開始日時UTC：${started}（利用者日付2026-12-09 JST）／終了：closure-validation-002.json
- 作業者：Codex／通常操作確認者：利用者
- 再開理由：前attemptの唯一の残条件、新8対象の通常操作確認を受領
- 前提・決定：T01-008 DONE、必要決定なし。observes T01-019/020未到来の扱いは維持
- 入力/コード/環境：attempt-001、input-snapshot.json、final-validation.json、environment.json。77/77テストは前回実施済み結果を参照、新規実験・テスト再実行なし

## 完了条件ごとの確認

| AC | 検証 | 結果・母数 | 証跡 | 未確認・制約 |
|---|---|---|---|---|
| AC01 | 固定候補・16ケース・旧評価対応とhashを再照合 | 充足、旧コードとraw証跡不変 | input-snapshot、evidence-index-001、closure-validation-002 | 閾値未承認 |
| AC02 | 前回4領域の同条件実験・独立公開再抽出を引継ぎ | 実施完了、A9/16・B16/16は固定境界の診断値 | 比較報告、audit-001 | 継承実表示N/A・一般化不可 |
| AC03 | 関連回帰・実機38と新8対象の通常操作を区別 | 充足、利用者「全8対象を確認し、別名編集・保存・再開封も問題なし」 | confirmation.json、review-manifest、attempt-001 | ID1593/1594・複製0/12、空ランraw差2/8は残存 |
| AC04 | observations未到来・後半評価への引継ぎ・採用未決定を確認 | 充足、G2/G5保留維持 | 比較報告 | 統合・macOS・他AI等未検証 |

## 観測事実

新8対象の通常PowerPoint確認回答をそのまま記録。旧回答・自動検査で代用しない。review原本12ファイル、前回最終コード、証跡索引の全rawファイルhashを照合。不一致なし。PowerPoint起動や新実験は行っていない。前回attempt-001/final-validation/生証跡は上書きせず当時のBLOCKED/pendingを履歴として残す。

## 課題・提案・制約

ISSUE-T01-023-01のみCLOSED。ISSUE-T01-023-02と旧ID/静的指摘の課題はOPENを維持し、旧実装は修正しない。候補Bの局所試用は正式採用・共通契約・要件変更・閾値承認ではない。未検証の性能・継承・任意資料/Office版/macOS/他AIを0や成功で埋めない。

## 変更・台帳と終了

confirmation.json、比較報告、確認待ち課題/索引、当該台帳行、新attempt/照合記録と生成一覧を更新。指示書をhash不変でfinishへ移動しinstruction_path/contract_refを同期。他120タスク行・前attemptを保全。管理check/generate/generate --check、要件生成checkの結果はclosure-validation-002.json。

次候補はT01-009/011/014（実行前に各環境・入力条件を確認）。後続タスクは実行していない。
`);
assert.deepEqual(ledger.tasks.filter(x=>x.id!=='T01-023'),before.tasks.filter(x=>x.id!=='T01-023'));fs.writeFileSync('tasks/task-index.yaml',JSON.stringify(ledger,null,2)+'\n');
const checks=[];for(const args of [['tools/task-management/cli.mjs','check'],['tools/task-management/cli.mjs','generate'],['tools/task-management/cli.mjs','generate','--check'],['docs/requirements/build-requirements.mjs','--check']]){const r=spawnSync(process.execPath,args,{encoding:'utf8'});checks.push({command:'node '+args.join(' '),exit:r.status,stdout:r.stdout,stderr:r.stderr});if(r.status!==0)throw Error(r.stdout+r.stderr);}
for(const p of preserved)assert.equal(hash(p.path),p.sha256);
put(root+'/closure-validation-002.json',{started_at:started,finished_at:new Date().toISOString(),status:'DONE',confirmation:'poc/expected/FX05/alternatives/confirmation.json',instruction_sha256:instructionHash,previous_attempt_preserved:preserved,code_files_verified:previous.code.length,review_original_files_verified:reviews.files.length,raw_evidence_files_verified:evidence.raw_outputs.length,other_120_task_rows_unchanged:true,new_poc_runs:0,new_test_runs:0,previous_tests:{passed:77,total:77},checks,formal_adoption:false});
console.log(JSON.stringify({status:'DONE',review_files:reviews.files.length,raw_files:evidence.raw_outputs.length,checks:checks.map(c=>({command:c.command,exit:c.exit}))},null,2));
