import fs from 'node:fs';import {RUN,read,put,hash} from './io.mjs';
const ledger=read('tasks/task-index.yaml'),t=ledger.tasks.find(t=>t.id==='T01-014');
put('tasks/results/T01-014/attempt-003.md','# T01-014 実行結果 attempt-003\n\n- 実行状態：実行中\n- タスク状態：IN_PROGRESS\n- 再開理由：利用者が「編集しました。全て問題ありません。」と回答。\n- 前回結果：attempt-002.md（保全）。指示書0.1・入力/前提/保管条件を継承。\n');
const files=read('poc/expected/FX11/review-manifest.json').files.map(f=>{const dir=RUN+'/manual-input-001/'+f.level;fs.mkdirSync(dir,{recursive:true});const copy=dir+'/edited.pptx';fs.copyFileSync(f.path,copy,fs.constants.COPYFILE_EXCL);return {...f,copy,edited_sha256:hash(copy)};});
put(RUN+'/manual-input-001/confirmation.json',{at:new Date().toISOString(),answer:'編集しました。全て問題ありません。',scope:'all nine requested normal note-edit/save/reopen and notes-screen checks',files});
put(RUN+'/manual-input-001/package-jobs.json',files.map(f=>({action:'read',input:f.copy,output:RUN+'/manual-input-001/'+f.level+'/package.json'})));
t.status='IN_PROGRESS';t.latest_result='tasks/results/T01-014/attempt-003.md';fs.writeFileSync('tasks/task-index.yaml',JSON.stringify(ledger,null,2)+'\n');
