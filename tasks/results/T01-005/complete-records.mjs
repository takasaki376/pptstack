import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {ROOT,readJson,json,sha} from '../../../poc/src/core/model.mjs';
const run='poc/runs/RUN-PoC10-20261207/PoC10/',summary=readJson(path.join(ROOT,run,'identity-summary-final-004.json'));
assert.equal(summary.evaluated,21);assert.deepEqual(summary.operation_effect_failures,[]);assert.equal(summary.manual_confirmation_required,false);assert.equal(summary.verdict,'proposed_criteria_not_met');
const before=readJson(path.join(ROOT,run,'setup/config-before.json'));
const write=(p,text)=>fs.writeFileSync(path.join(ROOT,p),text);
const casesPath='poc/cases/manifest.yaml',cases=readJson(path.join(ROOT,casesPath)),priorCases=JSON.parse(before[casesPath]);
for(const c of cases.cases.filter(c=>c.id!=='PoC10'))assert.deepEqual(c,priorCases.cases.find(x=>x.id===c.id),'Other case changed: '+c.id);
const pc=cases.cases.find(c=>c.id==='PoC10');
for(const [i,count]of [16,5].entries())Object.assign(pc.groups[i],{planned_independent_cases:count,actual_cases:count,execution_status:'completed',enumeration_rule:i===0?'16 native user edits, one independent copy each':'5 separate automated boundary/native cases; disjoint from 16 manual cases',case_ids:summary.cases.filter(c=>(c.method==='manual')===(i===0)).map(c=>c.case_id)});
Object.assign(pc,{execution_status:'completed',verdict:'proposed_criteria_not_met',measurements:summary.criteria_results,report_ref:'poc/reports/PoC10.md',operation_inventory_ref:'poc/fixtures/FX04/edits.yaml',evidence_ref:run+'evidence-final-004/suite.json',group_overlap:0,manual_confirmation_ref:'poc/expected/FX04/confirmation.md',criterion_note:'Unapproved PLAN proposals; task completion is distinct from functional pass'});json(path.join(ROOT,casesPath),cases);
const fixturePath='poc/fixtures/manifest.json',fixtures=readJson(path.join(ROOT,fixturePath)),priorFixtures=JSON.parse(before[fixturePath]);
for(const c of fixtures.fixtures.filter(c=>c.id!=='FX04'))assert.deepEqual(c,priorFixtures.fixtures.find(x=>x.id===c.id),'Other fixture changed: '+c.id);
const fx=fixtures.fixtures.find(c=>c.id==='FX04');for(const file of fx.planned_files)Object.assign(file,{status:file.path.endsWith('.pptx')?'created_by_user_native_SaveAs_from_synthetic_seed':'independent_operation_inventory_created',sha256:sha(path.join(ROOT,file.path)),size_bytes:fs.statSync(path.join(ROOT,file.path)).size,git_tracking:file.path.endsWith('.pptx')?'excluded_local_binary':'managed_specification'});
Object.assign(fx,{created:true,sha256:sha(path.join(ROOT,'poc/fixtures/FX04/base.pptx')),expected_status:'independent_spec_and_operation_truth_created',confirmation_status:'user_confirmed_16_native_edits_and_no_repair_warning; all_operation_effects_extracted',confirmed_by:'user',confirmation_ref:'poc/expected/FX04/confirmation.md',counting:{slides:8,recursive_objects:80,top_level:76,group_descendants:4,COM_records:79,OOXML_supplemental_groups:1,table_chart_count_as_one:true,exclude:['cells','series','masters']}});json(path.join(ROOT,fixturePath),fixtures);
const executionPath='poc/config/execution.yaml',execution=readJson(path.join(ROOT,executionPath));if(!execution.authorized_targets.includes('PoC10'))execution.authorized_targets.push('PoC10');execution.poc10_trial={task:'T01-005',authorization:'Explicit user T01-005 request and existing synthetic/local storage agreement',scope:'FX04 only, 21 independent operations and initial-ID alternatives',runtime:'Node '+process.version+' + Windows PowerShell 5.1 + PowerPoint COM 16.0.20625.20174 x64 + standard ZIP/XML',external_dependencies:[],external_storage:false,formal_selection:false,report_ref:'poc/reports/PoC10.md'};json(path.join(ROOT,executionPath),execution);
const manualPath='poc/environment/manual-actions.md';let manual=fs.readFileSync(path.join(ROOT,manualPath),'utf8');manual=manual.replace('PoC10/11/12/X01操作群は未確認','PoC10は21ケース具体化・実施済み（T01-005、報告参照）。PoC11/12/X01操作群は未確認');manual=manual.replace('## MAN-FX04 FX04の作成・独立正解確認','## MAN-FX04 FX04の作成・独立正解確認\n\n- T01-005更新（2026-12-07）：8枚80要素、独立21操作を作成。通常16操作と自動5操作を別集計し、利用者の編集保存・入れ子残存・修復警告なしと全操作反映を確認済み。[確認記録](../expected/FX04/confirmation.md)／[PoC10報告](../reports/PoC10.md)。以下のnot_createdはT01-001準備時点の履歴。');write(manualPath,manual);
const candidateTable=summary.cases[0].candidates.map(x=>{const vals=summary.cases.map(c=>c.candidates.find(y=>y.method===x.method)),sum=k=>vals.reduce((a,c)=>a+c[k],0);return `| ${x.method} | ${sum('correct')} | ${sum('wrong')} | ${sum('ambiguous')} |`;}).join('\n');
const operationTable=summary.cases.map(c=>`| ${c.case_id} | ${c.method==='manual'?'通常':'自動'} | ${c.population_after} | ${c.tracked_clear_survivors}/${c.expected_clear_survivors} | ${c.hybrid.wrong} | ${c.ambiguous_reported} | ${c.write_gate_exit} |`).join('\n');
write('poc/reports/PoC10.md',`# PoC10 スライド・図形ID管理

T01-005／2026-12-07。規定の実験・分析を完了。機能はPLANの未承認基準案を一部満たさず、正式方式は未採用。

## 目的・入力・独立正解

通常のPowerPoint編集後も設計上の論理要素を追跡し、曖昧な対応への書込みを止める能力を検証した。FX04は8枚80要素。トップレベル76＋グループ内4で、グループのコンテナと子を数える。表/グラフは各1、セル/系列/マスタは除外。各操作前の80要素を全て台帳に残し、21独立コピーの操作前観測は計1,680、操作後は計1,610。通常16件、自動5件は重複しない。

独立正解は照合前にspec.json、operations.json、edits.yamlへ固定。利用者が通常保存・16編集・入れ子残存・修復警告なしを確認した。[操作手順](../expected/FX04/manual-actions.md)／[確認記録](../expected/FX04/confirmation.md)。コピー元/複製親の正解は事前に指定した操作履歴と固定ラベルで判定し、追跡器へ正解を渡していない。複製ケースで原本位置を使うのは採点側だけで、追跡器は名前・位置を対応根拠に使わない。

基準原本はCOM列挙79、Open XML補完1。内側グループをCOM Shape.ID取得成功に数えない。利用者の再保存により原本hashが変化したが、baseline-002/003のSlideID・物理ID・UUID・親子・内容・幾何・Z順に差異なし。byte一致とは区別した。

## PLAN指標の結果

| 基準案 | 実測 | 暫定判定 |
|---|---|---|
| 明確な存続要素の追跡100% | 1,593/1,594（約99.94%） | 未達 |
| 誤同定0 | 0 | 充足 |
| 重複ID検出100% | 期待UUID重複12群/検出12群 | 充足 |
| 新規/複製区別100% | 新規2/2、複製の自動確定0/12、合計2/14 | 未達 |
| 曖昧未警告0 | 既知の複製12・同形2は全件警告、ID衝突1も警告 | 充足 |

明確な存続1,594の分母にはID衝突の存続1件を含める。対象外資料の元80要素を削除/存続と断定せず、コピー先1個を別の複製母集団にする。同形2件は存続対応が曖昧な別母集団として明記し、成功に数えない。曖昧は計15観測（複製12、衝突1、同形2）、5ケースで人手対応が必要。さらに未初期化の追加/グループ2ケースを含め、7ケースで書込ゲートをコード4で停止。7件とも専用sentinelのhash不変、許可14件は専用sentinelの書込みを確認。PPTXパッチ機能を実装したという意味ではない。

| ケース | 経路 | 操作後要素 | 追跡/明確存続 | 誤同定 | 曖昧 | ゲート |
|---|---|---:|---:|---:|---:|---:|
${operationTable}

14の0/0はコピー先に元の存続要素がないためで、成功100%へ換算しない。複製親S07-E03は人手操作正解に記録し、追跡器は資料を跨ぐ由来を自動確定しなかった。

## ID候補の比較

以下は操作後1,610観測を単独候補で照合した診断生件数。列合計に含まれない観測は一意キー未取得/不一致で、成功ではない。単独一致を書込許可に使わない。

| 候補 | 正対応 | 誤同定 | 重複等で曖昧 |
|---|---:|---:|---:|
${candidateTable}

SlideIDだけでは図形を識別できず、Shape.ID単独もスライド間で重複する。名前は改名・複製で失敗し、パーツ位置単独は並替/保存/転用で誤る。Tags/独自UUIDは複製で重複し、欠落もあり得る。文書範囲・検証済み履歴・物理ID・UUID・パーツを併用すると誤同定0にできたが、衝突1件は確定を保留した。名前やページ番号だけへの代替は行わない。

## 代替策・制約・後続条件

タグ欠落は独自UUID、全メタデータ欠落は検証済みの文書内外部台帳で追跡できた。グループ化/解除はUUIDとパーツ補完を併用。新規追加/グループの別コピーへ初回IDを付与する代替では、既存80＋新規1をそれぞれ確認し、ID未付与時の停止から許可へ移ることを確認した。初回IDは合成試験の局所名前空間で、本番体系の決定ではない。

複製のタグ/UUIDを原本と異なるIDへ自動で付け替えることはせず、元/複製親の明示対応や操作履歴が必要。検証済みコピー履歴という外部条件を満たさない資料では、物理ID一致だけで確定/削除推論を行わない。[未解決課題](../../issues/ISSUE-T01-005-01.md)。PoC11以降は、曖昧を競合/停止として扱う能力を前提にし、追跡100%成立済みと解釈しない。

この環境のCOM Tags.Itemでは小文字指定s01-e04が保存再開封後も小文字で返った。公式の大文字保存説明を実測に代用せず、論理タグを大文字、UUIDを小文字へ正規化した。独自UUIDの合成格納先AlternativeTextは、アクセシビリティ説明との両立が未設計。COMで非公開の内側グループはOpen XMLで取得し、座標系を混同しない。UI自動確認ツールは起動不可だったため通常操作は利用者が実施。Python用head_checkは未実施で、この合成検証資料を完成プレゼンとして評価していない。

## 再現・証跡・保存

[実行方法](../src/core/identity/README.md)。Node標準ライブラリ＋Windows PowerShell 5.1＋PowerPoint COM 16.0.20625.20174 x64＋標準.NET ZIP/XML。依存追加・ExecutionPolicy変更なし。ユニットテスト15件PASS。利用者PowerPointが存在すれば接続せず、自分の試験資料/空アプリだけ終了する。終了遅延では次のCOM処理を止め、ユーザー資料を一括終了しない。

ローカル証跡は ${run}。最終採用はbaseline-003、通常snapshot-003（14のみsnapshot-004）、自動native-002、最終identity-summary-final-004.json、各evidence-final-004と集約evidence-final-004/suite.json。前後JSON、全スライドPNG、ID対応、停止sentinel、input/output hash、コードhash、ログ、独立正解/基準版、通常確認を記録。before.png/after.pngは1枚目の代表で、全画像への参照をmanifestへ保持。画素差の基準を使わないためoverlayだけ理由付きN/A。

初期グループ作成失敗、COM終了遅延による旧試行、保存先照会時の診断、14の9枚90要素版も上書きせず保持。利用者の編集済みファイルはFX04からimported-003/004へ複写し、元ファイルを変更していない。PPTXと生証跡はGit除外、外部保存なし。保管は採用判断完了まで、保管/削除責任者は利用者、削除は別途確認、バックアップ未確認という合意を継承。

参考：[SlideID](https://learn.microsoft.com/en-us/office/vba/api/powerpoint.slide.slideid)、[Shape.Tags](https://learn.microsoft.com/en-us/office/vba/api/powerpoint.shape.tags)。正式採用・基準承認とタスクDONEは別管理。
`);
const ledgerPath='tasks/task-index.yaml',ledger=readJson(path.join(ROOT,ledgerPath)),task=ledger.tasks.find(t=>t.id==='T01-005');const source=path.join(ROOT,task.instruction_path),destination=path.join(ROOT,'tasks/finish/T01-005.md');assert.equal(fs.existsSync(destination),false);const hash=sha(source);assert.ok(destination.startsWith(ROOT+path.sep));fs.renameSync(source,destination);assert.equal(sha(destination),hash);Object.assign(task,{status:'DONE',latest_result:'tasks/results/T01-005/attempt-002.md',instruction_path:'tasks/finish/T01-005.md',contract_ref:'tasks/finish/T01-005.md#task-contract'});json(path.join(ROOT,ledgerPath),ledger);
let readme=fs.readFileSync(path.join(ROOT,'README.md'),'utf8');readme=readme.replace('T01-001〜T01-004を完了。全102タスク中DONE 9件、TODO 93件。','T01-001〜T01-005を完了。全102タスク中DONE 10件、TODO 92件。');readme=readme.replace('生証跡・FX02の入力PPTX','生証跡・FX02/FX04の入力PPTX');readme=readme.replace('## 主要資料','T01-005は8枚80要素・通常16操作＋自動5操作を完了。追跡1,593/1,594、誤同定0、重複UUID12/12群を検出。複製の自動確定と追跡100%の基準案は未達で、曖昧時の書込停止と初回ID付与代替を確認。[PoC10報告](poc/reports/PoC10.md)／[結果](tasks/results/T01-005/attempt-001.md)。\n\n## 主要資料');readme=readme.replace('tasks/instructions/T01/T01-005.mdだけ','tasks/instructions/T01/T01-006.mdだけ');readme=readme.replace('・[T01-004](tasks/finish/T01-004.md)。','・[T01-004](tasks/finish/T01-004.md)・[T01-005](tasks/finish/T01-005.md)。');readme=readme.replace('次候補は[T01-005](tasks/instructions/T01/T01-005.md)。','次候補は[T01-006](tasks/instructions/T01/T01-006.md)。');write('README.md',readme);
console.log('Updated only PoC10/FX04 records and T01-005 completion; instruction hash preserved');
