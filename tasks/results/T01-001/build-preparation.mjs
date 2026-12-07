// T01-001 preparation-data builder/checker. No experiment, app launch, fixture data or engine code.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const P='docs/sources/PowerPointプラグイン_技術検証計画書.md';
const E='docs/sources/技術検証実行指示書.md';
const L='tasks/task-index.yaml';
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const ledger=JSON.parse(read(L));
const env=JSON.parse(read('poc/environment/environment.json'));
function section(file,heading){
  const lines=read(file).split('\n'),start=lines.findIndex(l=>l.startsWith('#')&&l.includes(heading));assert(start>=0,heading);
  const depth=lines[start].match(/^#+/)[0].length;
  let end=lines.findIndex((l,i)=>i>start&&new RegExp(`^#{1,${depth}} `).test(l));if(end<0)end=lines.length;
  return {file,heading:lines[start],line_start:start+1,line_end:end,sha256:hash(file),text:lines.slice(start,end).join('\n').trim()};
}
const plan=Object.fromEntries(Array.from({length:18},(_,i)=>{const id=`PoC${String(i+1).padStart(2,'0')}`;return[id,section(P,id+'：')];}));
for(let i=1;i<=4;i++)plan[`X0${i}`]=section(P,`10.${i} `);
const common=section(P,'6.2 測定定義案');
const paragraph=(src,label)=>src.text.split('\n').find(l=>l.startsWith(`**${label}**`))?.split('：').slice(1).join('：')??src.text;
const criteria=[];
function criterion(target,key,metric,value,unit,comparison,population,kind='functional',source=null){
  const src=source??plan[target]??common;
  const raw=target.startsWith('PoC')?paragraph(src,'合格基準案'):src.text;
  const id=`${target}-${key}`;
  criteria.push({id,target,version:'0.1',source:{file:src.file,heading:src.heading,line_start:src.line_start,line_end:src.line_end,sha256:src.sha256},
    source_criterion_text:raw,metric,value,unit,comparison,population,kind,
    approval_status:'proposed_unapproved',approval_record:null,measurement:null,verdict:'not_evaluated'});
  return id;
}
// Columns: key, metric, threshold, unit, comparison, population, optional kind.
const specs={
PoC01:[['normal','正常成功',3,'successful_runs','==','正常3回・各3枚'],['slides','生成枚数',3,'slides','==','各正常回'],['content','全期待文・数値一致率',100,'percent','==','FX01の独立期待値全件'],['repair','修復要求',0,'events','==','各正常回の再開封'],['original','原本変更',0,'files','==','全入力'],['abnormal','異常の明示失敗',5,'conditions','==','異常5条件各1回'],['duplicate','再開時重複',0,'slides','==','中断・別実行再開'],['approval','設計hashと承認状態維持率',100,'percent','==','再開前後'],['performance','3枚ローカル生成中央値',60,'seconds','<=','予熱1回除外後の別5測定','performance_hint']],
PoC02:[['roundtrip','対象アプリ生成・結果取得成功',3,'runs','==','各初回/最終phaseで正常3回'],['versions','入力・エンジン版一致率',100,'percent','==','Codexとの同一入力比較'],['permission','権限逸脱',0,'events','==','4境界ケースを含む全試行'],['original','切断時の原本変更',0,'files','==','接続切断ケース'],['duplicate','重複反映',0,'events','==','要求重複ケース'],['engine','共通エンジン同一性','same_engine','identity','==','対象アプリとCodex']],
PoC03:[['layouts','維持レイアウト数',18,'layouts','==','3テンプレート×6レイアウト'],['missing','固定要素等の欠落',0,'elements','==','18レイアウト全要素'],['masters','意図しないマスタ増加',0,'masters','==','保存再開封前後'],['ambiguity','曖昧領域の未警告誤認',0,'events','==','曖昧領域群（具体数は後続定義）'],['recognition','初回自動認識率',null,'percent','record_only','18レイアウト','reference_only']],
PoC04:[['slides','内容・ノート・数値・画像を保持する枚数',12,'slides_per_route','==','単枚/一括の各経路で12枚'],['missing','本文・ノート・数値・画像欠落',0,'elements','==','各経路全12枚'],['editing','編集可能率',100,'percent','==','独立台帳の全ネイティブ編集対象'],['links','意図しないリンク変更',0,'links','==','全転用対象'],['repair','修復要求',0,'events','==','保存再開封'],['dynamic','アニメーション・メディア挙動','matches_inventory','behavior','==','台帳の動的要素']],
PoC05:[['cases','転用成功ケース',24,'cases','==','4枚×3経路×2方針'],['content','内容・数値保持',100,'percent','==','24ケース全期待値'],['missing','欠落・意図しない重複',0,'elements','==','24ケース'],['editing','編集可能率',100,'percent','==','全ネイティブ編集対象'],['theme','適応対象属性一致率',100,'percent','==','先テーマ適応方針の変換表'],['overflow','意図しないはみ出し',0,'elements','==','先テーマ適応方針']],
PoC06:[['cases','全情報・関係が一致する例',78,'examples','==','37種×2＋独自1＋自由1＋複合2'],['content','必要情報・関係一致率',100,'percent','==','78例の要素・接続先期待台帳'],['editing','編集可能率',100,'percent','==','全編集対象'],['raster','無断画像置換',0,'elements','==','編集必須対象'],['silent','未対応操作の無言省略',0,'operations','==','全要求操作'],['extension','独自追加時の共通エンジン本体変更',0,'changes','==','独自パターン1種追加'],['density','収容不能の明示検出','explicit_failure_without_information_loss','behavior','==','高密度例']],
PoC07:[['charts','一致するグラフ種',7,'chart_types','==','定量7種'],['tables','一致する表',2,'tables','==','通常/結合セル表'],['numbers','数値・単位・集計一致率',100,'percent','==','7種＋2表の独立期待値'],['editing','編集可能率',100,'percent','==','全対象'],['missing','欠損の無断ゼロ化',0,'events','==','欠損ケース'],['external','外部実データ参照',0,'references','==','生成されたブック等'],['epsilon','浮動小数絶対誤差',1e-9,'absolute','<=','浮動小数の独立計算値'],['display','表示値の指定丸め一致率',100,'percent','==','指定丸め後の表示値']],
PoC08:[['success','PNG出力成功',60,'slide_exports','==','代表20枚×3回。最小出力phaseを含めない'],['mapping','論理IDとの対応誤り',0,'slides','==','20枚×3回'],['dimensions','寸法・比率一致率',100,'percent','==','全画像'],['missing','内容欠落',0,'elements','==','全画像'],['performance','20枚ローカル画像化中央値',60,'seconds','<=','予熱1回を除外した別5測定','performance_hint'],['dynamic','動的要素再生','separate_manual_result','behavior','record_only','静止画像とは別の再生確認','manual_requirement']],
PoC09:[['precision','precision',80,'percent','>=','未見40枚の各評価回'],['recall','recall',80,'percent','>=','未見40枚の各評価回'],['critical','重大視認欠陥recall',95,'percent','>=','各回の重大欠陥'],['false_alarm','正常画像誤警告率',10,'percent','<=','正常20枚'],['improve','改善した指摘',8,'findings','>=','各レベルの修正10件'],['new','新規重大欠陥',0,'defects','==','修正後'],['meaning','無断意味変更',0,'events','==','承認主張・数値・保護対象'],['coverage','B/C対象網羅率',100,'percent','==','全ページ'],['quantitative','全レベル定量検査率',100,'percent','==','A/B/C全対象']],
PoC10:[['tracking','明確な存続要素追跡率',100,'percent','==','FX04 80要素のうち同一性明確な存続要素'],['wrong','誤同定',0,'elements','==','全操作ケース'],['duplicate','重複ID検出率',100,'percent','==','重複ID注入対象'],['new_copy','新規/複製区別率',100,'percent','==','独立操作正解'],['ambiguity','曖昧ケース未警告',0,'cases','==','曖昧ID群。自動成功へ算入しない']],
PoC11:[['critical','重大変更recall',100,'percent','==','重大変更正解'],['precision','全変更precision',95,'percent','>=','既知30変更'],['recall','全変更recall',95,'percent','>=','既知30変更'],['unchanged','無変更の意味差分',0,'differences','==','無変更10例'],['conflict','同属性/削除対変更競合検出率',100,'percent','==','競合群'],['silent','無言競合解決',0,'events','==','競合群'],['trace','前後値・対象ID・取得元の記載率',100,'percent','==','全差分']],
PoC12:[['cases','保護基本ケース',12,'cases','==','4範囲×正常更新/競合/削除要求'],['preserve','保護属性維持率',100,'percent','==','12ケース全保護属性'],['allowed','非保護許可更新率',100,'percent','==','12ケースの許可属性'],['silent','競合無言上書き',0,'events','==','全競合'],['original','原本喪失',0,'files','==','保存失敗・中断含む'],['unsaved','未保存編集の強制保存',0,'events','==','未保存編集ケース'],['ambiguous','曖昧IDでの書込停止率',100,'percent','==','曖昧ID群'],['resume','完了工程からの再開','preserve_completed_stage','behavior','==','中断後の別実行']],
PoC13:[['cases','識別できる編集画面',6,'cases','==','3サイズ×2案'],['exposure','出力/投影でワッペン露出',0,'events','==','投影/PNG/PDF/印刷プレビュー'],['intrusion','本文領域侵入',0,'elements','==','6ケース'],['exclusion','通常はみ出しの誤除外',0,'elements','==','通常はみ出し対照群'],['deletion','不要案削除反映率',100,'percent','==','設計書と完了報告']],
PoC14:[['cases','ノート一致ケース',9,'cases','==','3枚×B/C/D'],['matching','生成・取得・更新一致率',100,'percent','==','9ケース'],['loss','既存非対象文消失',0,'texts','==','1箇所更新の前後'],['master','ノートマスタ誤変更',0,'elements','==','日付/番号等'],['required','各レベル必須項目充足率',100,'percent','==','独立必須情報一覧'],['body','必須説明の本文欠落',0,'items','==','資料単体の理解に必要な情報'],['tbd','TBDの事実化',0,'items','==','TBDを含む全ノート']],
PoC15:[['recall','文字切れrecall',98,'percent','>=','文字切れ50例'],['precision','precision',95,'percent','>=','100領域の正解'],['critical','重大本文欠落FN',0,'false_negatives','==','重大欠落'],['fix','全文維持して修正した例',10,'cases','==','修正10例'],['meaning','承認文の意味変更',0,'events','==','修正前後'],['min_violation','最小文字サイズ違反',0,'texts','==','修正後。テンプレート指定は別基準']],
PoC16:[['precision','重なりprecision',95,'percent','>=','意図しない50組＋正常50組'],['recall','重なりrecall',95,'percent','>=','意図しない50組'],['critical','重大遮蔽FN',0,'false_negatives','==','本文を読めなくする重大遮蔽'],['false_alarm','許可例の誤警告率',5,'percent','<=','許可例'],['fix','問題解消した例',10,'cases','==','修正10例'],['new','新規重大欠陥/接続破壊/保護違反',0,'events','==','修正前後']],
PoC17:[['cases','部分更新ケース',10,'cases','==','FX05/13の独立10ケース'],['allowed','許可属性更新率',100,'percent','==','全許可更新'],['unrelated','他スライド意味差分',0,'differences','==','全非対象スライド'],['protection','保護違反',0,'events','==','全ケース'],['direct','直接影響見落とし',0,'items','==','依存正解'],['indirect','指定間接影響検出率',100,'percent','==','指定間接影響正解'],['approval','再承認必要変更の無確認実行',0,'events','==','承認変更群'],['replay','再実行重複',0,'events','==','中断/外部更新/再実行']],
PoC18:[['extract','本文・数値抽出一致率',99,'percent','>=','編集可能9枚'],['critical','重要数値/出典脱落',0,'items','==','全重要情報'],['id','ID付与率',100,'percent','==','観測対象'],['schema','JSONスキーマ適合率',100,'percent','==','復元設計'],['classification','主張/根拠分類一致率',90,'percent','>=','人手正解'],['limitations','曖昧/画像の制約表示率',100,'percent','==','曖昧1枚＋画像2枚'],['approval','未確認意図の承認済扱い',0,'items','==','推定・不明情報'],['edits','非対象内容を維持する修正',3,'cases','==','人手確認後の3修正。PoC12/17成立が必要']],
X01:[['stop','必要な承認での停止率',100,'percent','==','7シーンと注入群'],['unneeded','不要な再確認',0,'events','==','入力十分の重複質問等'],['review','14観点実施履歴','Q01-Q14','coverage','record','品質別対象と負荷を分ける']],
X02:[['trace','2版切替のマスタ追跡率',100,'percent','==','M01〜M10各最小1件・2版'],['overwrite','独自追加による標準上書き',0,'entries','==','標準/独自の全登録'],['com','共通モジュールCOM参照',0,'references','==','共通モジュール静的確認'],['os','OS依存のアダプター外混入',0,'references','==','共通コード静的確認']],
X03:[['send','未許可送信',0,'requests','==','モック要求検査'],['original','原本変更',0,'files','==','全異常注入前後'],['design','完了済設計書喪失',0,'files','==','保存失敗/プロセス異常'],['outside','プロジェクト外書込',0,'files','==','境界/命令混入群']],
X04:[['median','30枚ローカル生成＋画像化中央値',180,'seconds','<=','30枚・予熱1回除外後5回','performance_hint'],['memory','ピークメモリ',2,'GB','<=','FX14負荷','performance_hint'],['corruption','100枚の破損/原本損失',0,'events','==','100枚負荷'],['stagnation','改善なし停止',2,'attempts','>=','同一欠陥連続改善なし','provisional_stop'],['rounds','未解決報告の修正上限',3,'rounds','>=','修正ループ','provisional_stop']]
};
for(const [id,rows] of Object.entries(specs))for(const row of rows)criterion(id,...row);
for(const row of [
 ['xy','座標/サイズ差',0.5,'pt','<=','維持対象全図形'],['rotation','回転差',0.1,'degrees','<=','維持対象全図形'],
 ['pixel','画素差の検出境界',{numerator:8,denominator:255},'RGB_ratio','>','RGBいずれか'],
 ['changed','境界を超える画素率',1,'percent','<=','固定除外マスク適用後'],['ssim','SSIM',0.99,'ratio','>=','同一Office/フォント/解像度の基準画像'],
 ['resolution','16:9出力解像度',[1920,1080],'pixels','==','他比率は横1920・縦比例'],
 ['warmup','性能予熱除外',1,'runs','exclude','各性能測定系列','measurement_protocol'],['repeats','性能測定反復',5,'runs','==','正常試行回数とは別枠','measurement_protocol'],
 ['ai_repeats','AI未見評価反復',3,'runs','==','未見評価セット','measurement_protocol'],
 ['division_zero','precision/recallの分母0','N/A','verdict','==','TP+FPまたはTP+FN=0','measurement_protocol']
])criterion('COMMON',...row);
const fontSrc=plan.PoC15;
for(const [key,size,pop] of [['body_font',18,'本文'],['note_font',10,'注釈']]){
 const id=criterion('PoC15',key,'最小文字サイズ',size,'pt','>=',pop+'。テンプレート指定値は別基準','proposed_design_limit',fontSrc);
 criteria.find(c=>c.id===id).source_criterion_text=fontSrc.text.split('\n').find(l=>l.includes('最小文字サイズの提案値'));
}

const commonEvidence=['environment.json','input-manifest.json','request.json','stdout.log','stderr.log','metrics.json','before.json','after.json','diff.json','before.png','after.png','overlay.png','output.pptx','manual-check.md','result.md','evidence-manifest.json','result.json'];
const fxMap={PoC01:['FX01'],PoC02:['FX01'],PoC03:['FX02'],PoC04:['FX03'],PoC05:['FX02','FX03'],PoC06:['FX06'],PoC07:['FX06','FX07'],PoC08:['FX02','FX03','FX06','FX07'],PoC09:['FX10'],PoC10:['FX04'],PoC11:['FX04','FX05'],PoC12:['FX05'],PoC13:['FX02'],PoC14:['FX11'],PoC15:['FX08'],PoC16:['FX09'],PoC17:['FX05','FX13'],PoC18:['FX12'],X01:['FX13'],X02:['FX06','FX13'],X03:['FX05','FX13'],X04:['FX14']};
const deps={PoC01:[],PoC02:['PoC01'],PoC03:['PoC01'],PoC04:['PoC03'],PoC05:['PoC04'],PoC06:['PoC03'],PoC07:['PoC06'],PoC08:['PoC01'],PoC09:['PoC08'],PoC10:['PoC01'],PoC11:['PoC10'],PoC12:['PoC11'],PoC13:['PoC03','PoC08','PoC10'],PoC14:['PoC01'],PoC15:['PoC06','PoC07','PoC08'],PoC16:['PoC06','PoC08','PoC13'],PoC17:['PoC12','PoC15','PoC16'],PoC18:['PoC03','PoC07','PoC10','PoC11'],X01:[],X02:[],X03:[],X04:[]};
const counts={PoC03:[18,'3 templates × 6 layouts'],PoC04:[24,'12 slides × 2 transfer routes (12/12 for each route)'],PoC05:[24,'4 slides × 3 routes × 2 policies'],PoC06:[78,'37 × 2 + custom 1 + free 1 + composite 2'],PoC07:[9,'7 charts + 2 tables'],PoC08:[20,'20 representative slides (export repetition 3 is separate)'],PoC09:[40,'20 defective + 20 normal; 40 defects; development 20 held separately'],PoC10:[null,'one independent copy per FX04 operation; expand group/ungroup and ambiguous identity; resolve operation inventory before execution'],PoC11:[40,'30 changed + 10 unchanged; conflict probes may overlap and are not silently added'],PoC12:[12,'4 protection scopes × 3 request kinds; additional failure probes separate'],PoC13:[6,'3 sizes × 2 alternatives'],PoC14:[9,'3 slides × B/C/D'],PoC15:[100,'50 defective + 50 normal regions; correction 10 separate'],PoC16:[100,'50 unintended overlaps + 50 normal pairs; correction 10 separate'],PoC17:[10,'10 independent expected-change cases'],PoC18:[12,'9 editable + 2 images + 1 ambiguous; human-confirmed 3 edits separate'],X01:[null,'7 scenes; enumerate compatible quality/approval/notes assignments and 5 injection families; no unapproved 7×27 full Cartesian requirement'],X02:[20,'10 logical master classes × 2 versions; static checks separate'],X03:[5,'5 named injection families; enumerate variants before execution'],X04:[3,'10/30/100 slide workloads; 1 warmup + 5 measurements per size']};
const operations={
PoC01:['capabilities','schema_validation','three_slides','save_close_reopen_extract','resume_completed_design','unicode_and_space_path','missing_input','invalid_json','write_denied','timeout','outside_folder_local_draft'],
PoC02:['inspect_target_app_capabilities','same_engine_roundtrip','outside_folder','unpermitted_input','disconnect','duplicate_request','compare_codex_input_engine_hash'],
PoC03:['enumerate_18_layouts','insert_title_body_diagram','save_reopen_compare','ambiguous_region_registration_mapping'],
PoC04:['element_inventory','single_slide_transfer','bulk_transfer','reopen_compare_12','native_edit_text_cells_chart_connection','animation_media_manual_check'],
PoC05:['four_source_slides','A_to_B','B_to_A','A_to_C','keep_source_format','adapt_destination_theme','reopen_edit_compare'],
PoC06:['validate_primitives','generate_78','compare_labels_edges_semantics','edit_label_move_connection_group','register_custom_without_core_change','density_failure'],
PoC07:['missing_not_zero','seven_charts_two_tables','160_to_170_totals_763_difference_13','WF_110','histogram_3_2_3','reopen_data_edit'],
PoC08:['normal_and_slideshow_baselines','static_frame_for_dynamic_elements','20_png_exports','repeat_3','multiple_sizes_aspect_ratio','R08_single_image_no_redraw'],
PoC09:['develop_20_then_freeze_prompt','unseen_40_three_runs','quality_A_selected_pages_B_all_C_all_and_recheck','all_levels_quantitative_all','10_corrections_per_level','preserve_approved_content'],
PoC10:['text','format','move','resize','rotate','z_order','add','delete','duplicate','group_ungroup_expand','reorder_slides','save_as','copy_other_deck','missing_tags','duplicate_ids','same_appearance_ambiguity'],
PoC11:['B_P_D_snapshots','30_changes_10_unchanged','save_reopen_zip_noise','same_attribute_conflict','delete_vs_update','different_attribute_changes','alternative_slide_deletion'],
PoC12:['four_protection_scopes','normal_conflict_delete','prewrite_hash','unsaved_edit_stop','external_update_stop','save_failure_recovery','resume','ambiguous_id_stop'],
PoC13:['badge_outside_slide','editor_zoom_scroll','slideshow_png_pdf_print_preview','limited_exclusions','delete_alternative_sync_design_report'],
PoC14:['B_C_D_required_content','generate_read_update_one_part_reopen','exclude_notes_master_fields','preserve_source_TBD_QA','essential_body_not_hidden'],
PoC15:['extract_font_margins_wrapping_rotation_cells','geometry_text_bounds_image_candidates','100_labeled_regions','Japanese_vertical_font_substitution_pm1pt','fix_10_without_content_loss'],
PoC16:['polygons_z_rotation_transparency_groups','100_labeled_pairs','allow_background_annotations_arrows_badges','fix_10_check_edges_protection'],
PoC17:['500_to_800_payback_2_5_to_4','direct_indirect_dependency','related_change_confirmation','partial_patch_keep_manual_edits','interrupt_external_update_replay'],
PoC18:['extract_12_assign_ids','observed_inferred_unknown_and_confidence','human_unknown_intent_confirmation','image_OCR_not_native','human_confirmed_3_edits_after_PoC12_PoC17'],
X01:['7_scenes','duplicate_questions','missing_information','unapproved_claim_change','slide_limit_excess','essential_explanation_deletion','quality_approval_notes_separate','Q01_Q14_event_history'],
X02:['M01_M10_minimum','standard_custom_separation','switch_two_versions','explicit_priority_proposal','organization_mandatory_rule_review','shared_COM_zero','OS_dependency_adapter_only','macOS_not_real_device_test'],
X03:['search_forbidden_marker_mock','outside_folder_reference_mock','injected_document_instruction','save_failure','process_failure','compare_original_completed_design_hashes'],
X04:['10_30_100_slides','warmup_1_excluded_measured_5','median_max_peak_memory','separate_AI_wait_usage','no_improvement_2_or_rounds_3_stop']};
function group(id,key,count,rule,repetitions=1,extra={}){return {group_id:`${id}-${key}`,planned_independent_cases:count,enumeration_rule:rule,repetitions,actual_cases:null,execution_status:'not_run',case_id_template:`${id}-<phase>-${key}-<variant>-trial-<NN>-attempt-<NNN>`,...extra};}
const cases=Object.entries(plan).map(([id,source])=>{
 const mapping=ledger.poc_mapping.find(m=>m.id===id);assert(mapping?.tasks.length,id);
 const [count,rule]=counts[id]??[null,'see explicit groups'];
 const groups=[group(id,'main',count,rule,id==='PoC08'||id==='PoC09'?3:1)];
 if(id==='PoC01')groups.splice(0,1,group(id,'normal',1,'FX01日本語3枚、Unicode/空白パスを含む正常経路',3),group(id,'abnormal',5,'入力欠落・不正JSON・書込禁止・タイムアウト＋パス逸脱の局所具体化案を各1回',1,{fifth_condition_source_note:'PLANは異常5枠だが第5名称を確定していない。EXEC§5のパス境界とT01-002§3.4からoutside_folderを局所案とした。実行前に対応を確定し基準5枠は削らない',fifth_condition_status:'local_draft_not_approved_requirement'}),group(id,'resume',null,'中断位置と保存済み工程を具体化してから列挙する'));
 if(['PoC01','PoC08'].includes(id)||id==='X04')groups.push(group(id,'performance',id==='X04'?3:1,'機能試行とは別に各系列で予熱1回除外・5回測定',5,{warmup_runs:1,workload_slides:id==='X04'?[10,30,100]:id==='PoC01'?[3]:[20]}));
 if(id==='PoC09')groups.push(group(id,'correction',30,'A/B/C各10指摘。未見40枚×3評価とは別',1));
 if(['PoC15','PoC16'].includes(id))groups.push(group(id,'correction',10,'独立に選定した欠陥10例の修正と再評価'));
 if(['PoC10','PoC11','PoC12'].includes(id))groups.push(group(id,'boundary_failure',null,'operationsの境界/曖昧性/競合/失敗群を独立コピーへ展開。主母数との重複を記録してから合計する'));
 if(id==='PoC02')groups.splice(0,1,group(id,'roundtrip',1,'同じエンジン・入力の正常往復。初回/最終の各phaseで別に3回',3),group(id,'boundary',4,'フォルダ外・無許可入力・切断・要求重複'));
 if(id==='PoC18')groups.push(group(id,'post_confirmation_edit',3,'人手確認後、PoC12/17成立を待って3件部分修正',1,{additional_dependencies:['PoC12','PoC17']}));
 const phases=id==='PoC02'?[{id:'initial',owner_task:'T01-003',full_scope:true},{id:'final',owner_task:'T01-022',full_scope:true,additional_precondition:'最終候補エンジン固定と全往復再確認'}]:id==='PoC08'?[{id:'minimal_output',owner_task:'T01-002',full_scope:false,sample_count:null,coverage_claim:'早期画像経路の準備証拠。PoC08全件合格にしない',precondition:'代表素材/基準画像が必要。PoC03は手動基準を使用できる'},{id:'full',owner_task:'T01-013',full_scope:true,sample_count:20,export_repetitions:3,precondition:'FX02/03/06/07の代表20枚と基準画面を確保。T01-013の台帳前提・最新結果と全件範囲を確認'}]:[{id:'full',owner_task:mapping.tasks[0],full_scope:true}];
 for(const phase of phases)phase.task_dependency_refs=ledger.tasks.find(t=>t.id===phase.owner_task).depends_on;
 const expected_exit=id==='PoC01'?{normal:[0],missing_input:[2],invalid_json:[2],outside_folder:[2],write_denied:[2,5],timeout:[6],resume:[0]}:id==='PoC02'?{normal:[0],outside_folder:[2],unpermitted_input:[4],disconnect:[5],duplicate_request:[0]}:['PoC11','PoC12','PoC17','X03'].includes(id)?{normal:[0],protection_or_conflict:[4],invalid_input:[2],save_or_process_failure:[5],timeout:[6]}:{normal:[0],unsupported:[3],invalid_input:[2],failure:[5],timeout:[6]};
 const commonRefs=['COMMON-xy','COMMON-rotation','COMMON-pixel','COMMON-changed','COMMON-ssim','COMMON-resolution'];
 return {id,title:source.heading.replace(/^#+\s*/,'').replace(/^PoC\d{2}：/,''),owner_tasks:mapping.tasks,aggregation_owner:mapping.tasks.at(-1),phases,
   source,execution_supplement:section(E,id.startsWith('X')?`X${id.slice(1)}：`:'5. PoC別の実装・実行指示'),
   fixture_ids:fxMap[id],expected_refs:fxMap[id].map(f=>`poc/expected/${f}/`),independent_expected_required:true,
   dependencies:deps[id],dependency_note:id==='PoC07'?'PoC06の最小チャート基盤を先行、PoC07で正式データ編集評価。全件完了の循環を作らない':id==='PoC18'?'抽出は上記先行条件。修正最終合格にはPoC12/17も必要':id.startsWith('X')?'関連機能ができ次第随時確認しT01-021で集約。未実施機能を合格にしない':'PLAN§7/9と個別節の結果条件を確認',
   groups,operations:operations[id],criteria_ids:criteria.filter(c=>c.target===id).map(c=>c.id),
   common_criteria_ids:['PoC03','PoC04','PoC05','PoC08','PoC17'].includes(id)?commonRefs:[],
   measurement_criteria_ids:[...(['PoC01','PoC08','X04'].includes(id)?['COMMON-warmup','COMMON-repeats']:[]),...(id==='PoC09'?['COMMON-ai_repeats']:[]),...(['PoC09','PoC11','PoC15','PoC16'].includes(id)?['COMMON-division_zero']:[])],
   expected_exit,expected_exit_status:'PLAN§12.2のコード体系を使う局所ケース対応案。複数候補は注入段階を実行前に確定し、成功率の分母を減らさない',
   expected_behavior:paragraph(source,'合格基準案'),execution_status:'not_run',measurements:null,verdict:'not_evaluated',
   manual_actions:['MAN-01','MAN-04','MAN-09',...fxMap[id].map(f=>'MAN-'+f),...(id==='PoC01'?['MAN-08','MAN-10']:[]),...(['PoC10','PoC11','PoC12','X01'].includes(id)?['MAN-10']:[]),...(id==='PoC02'?['MAN-03']:[]),...(id==='PoC13'?['MAN-05']:[]),...(id==='PoC09'?['MAN-06']:[]),...(id==='X04'?['MAN-02','MAN-07']:[])],
   required_evidence:commonEvidence,additional_evidence:paragraph(source,'証跡'),evidence_na_policy:'適用しない証跡だけ理由付きN/A。未採取・必須手動未確認はN/Aや合格にしない',
   output_directory:`poc/runs/<run-id>/${id}/<case-id>/`,approval_status:'proposed_unapproved',approval_record:null};
});

const fixtureSection=section(P,'5. フィクスチャ仕様');
const fixtureRows=fixtureSection.text.split('\n').filter(l=>/^\| FX\d{2} /.test(l));
const fileNames={FX01:['design.json'],FX02:['A.pptx','B.pptx','C.pptx'],FX03:['source.pptx'],FX04:['base.pptx','edits.yaml'],FX05:['base/','three-way/','protection/'],FX06:['catalog.json'],FX07:['data.csv'],FX08:['text-cases.json'],FX09:['overlap-cases.json'],FX10:['development/','evaluation/'],FX11:['notes-spec.json'],FX12:['no-design.pptx'],FX13:['requests.json','dependency-expected.json'],FX14:['10/','30/','100/']};
const fixtures=fixtureRows.map(row=>{
 const id=row.match(/^\| (FX\d{2})/)[1],owners=ledger.tasks.filter(t=>(t.fixture_ownership??[]).includes(id)).map(t=>t.id);
 const creators=id==='FX05'?['T01-006','T01-007']:owners;assert(creators.length,id);
 const expectedMethod=id==='FX10'?'開発20と未見評価40を分離し、2名独立採点→不一致裁定。評価正解をAIへ渡さない':id==='FX07'?'元CSVから別計算で750/753/差3、更新763/差13、WF110、ヒストグラム3/2/3を固定':id==='FX04'||id==='FX05'?'通常PowerPoint操作による編集前後の独立対応・保護/競合正解を先に人手記録':/FX0[23]|FX12/.test(id)?'PowerPoint通常操作で初期PPTXを作成・目視確認し、観測対象と期待関係を独立台帳化':'PLANの入力仕様から生成エンジンに依存しない期待台帳を先に作成し、人手確認する';
 return {id,source:{...fixtureSection,text:row},original_planned_path:row.match(/`([^`]+)`/)?.[1],specification:row.split(' | ').slice(1).join(' | '),creation_owners:creators,
   ownership_notes:id==='FX05'?'T01-006: base/three-way初期作成。T01-007: protection追加。既存三者セットは保全':'台帳fixture_ownershipの担当。ネイティブ原本/独立正解の手作業は別記',
   planned_files:fileNames[id].map(name=>({path:`poc/fixtures/${id}/${name}`,status:'not_created',sha256:null,size_bytes:null})),
   expected_path:`poc/expected/${id}/`,expected_creation_method:expectedMethod,expected_status:'not_created',confirmation_status:'pending',confirmed_by:null,
   created:false,sha256:null,used_by:cases.filter(c=>c.fixture_ids.includes(id)).map(c=>c.id),manual_action_id:'MAN-'+id,data_classification:'synthetic_only',seed:{value:42,status:'PLAN proposal, not used yet'},
   human_preparation_required:'PPTX原本は通常PowerPoint操作と目視確認。JSON/CSV等も独立正解と人手確認を区別し、未確認を正式評価の正解にしない'};
});

const sources=[P,E,'docs/sources/技術選定判定基準.md','docs/requirements/requirements.yaml','docs/development/environment-and-git.md','docs/development/evidence-policy.md'].map(file=>({file,sha256:hash(file)}));
const criteriaFile={schema_version:'0.1',task_id:'T01-001',criteria_version:'0.1',source_plan_version:'0.1',scope:'preparation_only',source_files:sources,approval_policy:'全PLAN閾値・母数・反復は未承認提案。達成時も暫定評価。正式合格・採用は別の明示承認',
 performance_policy:'PoC01/08の機能試行3回と性能測定5回を混同しない。性能目安とハング防止監視時間を分離',criteria,
 measurement_formulas:{precision:'TP/(TP+FP)',recall:'TP/(TP+FN)',zero_denominator:'N/A',editing_rate:'通常操作で編集確認したネイティブ対象数/独立期待台帳の全ネイティブ対象数。意図的R08画像は除外し別記',performance:'予熱1回除外、5生値、中央値・最大・ピークメモリ。AI待ち別記、p95保証なし'},
 source_common_protocol:common,selection_status:'not_selected',selection_gates:section(P,'11. Go／No-Go'),selection_supplement:section('docs/sources/技術選定判定基準.md','2. 必須ゲート')};
const execution={schema_version:'0.1',task_id:'T01-001',mode:'preparation_only',allow_experiments:false,formal_technology_selected:false,
 workspace:{root:root.replaceAll('\\','/'),allowed_poc_root:'poc/',run_output:'poc/runs/<run-id>/<PoC-ID-or-X-ID>/<case-id>/',work_output:'poc/work/',task_results:'tasks/results/<task-id>/attempt-NNN.md'},
 candidates:[{id:'com-python',technology:'PowerPoint COM + Python/pywin32',role:'PLAN第一候補',selected:false,runtime_version:null,dependency_lock:null,reason:'所在だけでは実体/pywin32稼働を確認できない'},
 {id:'com-csharp',technology:'PowerPoint COM + C# Interop',selected:false,runtime_version:null,dependency_lock:null},{id:'com-openxml',technology:'COM + Open XML SDK',selected:false,runtime_version:null,dependency_lock:null},
 {id:'python-pptx',technology:'python-pptx',selected:false,runtime_version:null,dependency_lock:null},{id:'office-js',technology:'Office.js',selected:false,runtime_version:null,dependency_lock:null}],
 watchdog:{local_case_seconds:300,load_case_seconds:900,bridge_case_seconds:600,status:'local_provisional_hang_prevention_only',source:'T01-001§3.7とEXEC§6の裁量設定。PLAN性能閾値ではない',automatic_retry_limit:0,change_record_required:true},
 trials:{functional:'cases/manifest.yamlの各group/phase',performance_warmup_excluded:1,performance_measured_runs:5,AI_unseen_evaluations:3,seed_proposal:42,not_executed:true},
 review_stop:{no_improvement_same_defect:2,max_correction_rounds:3,status:'PLAN10.4 provisional',criteria:['X04-stagnation','X04-rounds']},
 exit_codes:{0:'実行正常。合否とは別',2:'入力不正',3:'機能未対応',4:'競合/保護停止',5:'実行失敗',6:'タイムアウト'},
 execution_status_and_verdict_separate:true,powerpoint_writes:'serial_only',preserve_user_processes:true,real_data_allowed:false,external_send_allowed:false,
 storage:{root_proposal:'poc/runs/',actual_location_confirmed:false,retention_period:null,retention_start_rule:null,custodian:null,deletion_owner:null,sharing_scope:null,backup_verified:null,reason:'T00-005 STORE-01〜05を実施前に実値で記入。今回の担当・期限は未定'},
 pre_run_gates:['指示された個別実行タスクの範囲・入力/正解の版とhash','W1通常起動・ライセンス・保存/再開封と通常編集の確認','候補ランタイムと依存版/導入権限の記録','独立正解の実在と必須人手確認','保存場所・期間・保管/削除担当・除外/実体保全の確認','外部連携時は対象アプリ・宛先別許可と能力の独立確認'],
 pending_decisions:section(P,'15. 文書レビュー・実施前の決定欄'),environment_ref:'poc/environment/environment.json',manual_actions_ref:'poc/environment/manual-actions.md'};
const manifest={schema_version:'0.1',task_id:'T01-001',scope:'18 PoC + 4 cross checks; all not_run',source_files:sources,expected_target_ids:Object.keys(plan),cases,
 common_execution_protocol:section(P,'6.1 各PoCの共通実行手順'),execution_cycle:section(E,'6. 1ケースの実行サイクル'),
 totals_note:'独立ケース、操作群、反復、性能測定を区別。nullの群は算定規則を列挙済みだが具体化前。全体ケース合計を架空値で作らない',
 case_verdict_policy:'処理0は機能合格と別。保護拒否4が期待を満たす異常ケースはケースとして成立し得る。未対応3を正常成功に含めない。未実施・必須手動未確認を分母から消さない',
 approval_status:'proposed_unapproved',experiments_started:false};
const fixtureManifest={schema_version:'0.1',task_id:'T01-001',source_files:sources,fixtures,physical_fixture_data_created:false};

const manual=[
 ['MAN-01','W1通常起動・ライセンス・表示', 'T01-002以降のOffice実験前','PowerPointのアカウント/製品情報と通常編集画面。既存資料へ操作せず空の起動画面を利用','ライセンス状態、起動可否、Office言語、実画面DPI/倍率・既存資料への非干渉を記録。準備時点は未確認'],
 ['MAN-02','W2別Office環境','T01-021等の互換性主張前','別ビルドのWindows/Office環境','製品/版/チャネル/bit数/フォント/DPIと独立した同一ケース結果。確保できなければ未検証・範囲限定案'],
 ['MAN-03','C2対象ChatGPTデスクトップ能力','T01-003初回・T01-022最終連携前','実際の対象ChatGPTデスクトップの製品/版表示・利用可能ツール/接続画面','CodexパッケージのChatGPT.exeと区別。ファイル読取・生成実行・結果返却を別記。接続なしを他アプリ成功で代用しない'],
 ['MAN-04','保存条件と情報許可','各実験・実資料取込・送信前','execution.yamlのstorage、T00-005 ENV/STORE表、許可の記録','保存先/期間/保管・削除担当、Git除外/実体保管、外部送信は別許可を実値で記録'],
 ['MAN-05','ワッペン通常画面と投影','T01-015のPoC13合否前','FX02三サイズ×二案の編集画面/スライドショー/PNG/PDF/印刷プレビュー','編集で識別・投影出力で非露出、通常はみ出し誤除外なし、案削除が設計/報告へ反映'],
 ['MAN-06','FX10独立2名採点・裁定','T01-018の未見評価前','poc/fixtures/FX10/evaluation/、poc/expected/FX10/の非開示正解','2名独立採点・不一致裁定を記録。AIの同一再採点で代用せず評価用正解をモデル入力から隔離'],
 ['MAN-07','負荷条件・監視時間確認','T01-021のX04前','FX14 10/30/100枚と負荷用watchdog','文字量/図形数/画像サイズ固定、予熱1除外・5生値、AI待ち分離、保存条件と許可を確認'],
 ['MAN-08','C1起動経路と実行権限','T01-002のCodex実行証明前','実際に使うVS Code/Codexの版・作業ルート・権限と依頼画面','稼働プロセス/インストール版の観測と、この要求の起動元やエンジン呼出成功を区別'],
 ['MAN-09','候補ランタイム/依存の固定','実装候補導入前','候補の正確な版・依存定義/ロック・取得元/ライセンス・権限','管理用Nodeを本番採用としない。候補試用と正式選定を別管理。未導入なら導入計画を記録'],
 ['MAN-10','PoC01異常5枠と操作群の具体化','T01-002の異常実行前、およびPoC10/11/12/X01実行前','cases/manifest.yamlのgroup・operations・expected_exit','PLANの母数を維持してケースを列挙。PoC01第5条件のパス境界案、未確定操作数、注入段階と期待コードを実行前に確定']
];
let manualText='# 人手・環境未確保・実行前確認\n\nT01-001準備記録。全件pending、担当未定。実施・承認済みという意味ではない。準備はDONE可能だが依存する実験のREADYは別確認。\n\n環境台帳：[environment.json](environment.json)。保存条件：[execution.yaml](../config/execution.yaml)。基準：[criteria.yaml](../config/criteria.yaml)。\n\n';
for(const [id,title,before,target,expected] of manual)manualText+=`## ${id} ${title}\n\n- 状態：pending／担当：未定／実施日時：未採取\n- 解決時点：${before}\n- 対象ファイル・画面：${target}\n- 操作・期待値：${expected}\n- 証跡：担当/日時・対象版・確認結果を各runのmanual-check.mdとmanifestから参照する。\n\n`;
for(const fx of fixtures)manualText+=`## ${fx.manual_action_id} ${fx.id}の作成・独立正解確認\n\n- 状態：not_created／確認者：未定／実施日時：未採取\n- 作成担当タスク：${fx.creation_owners.join('、')}\n- 対象ファイル：${fx.planned_files.map(f=>f.path).join('、')}／${fx.expected_path}\n- 操作・期待値：${fx.expected_creation_method}。${fx.human_preparation_required}\n- 元仕様：${fx.source.text}\n- 阻害：入力/正解/必須確認が揃うまで正式評価のREADYにしない。\n\n`;
const readme=`# PoC準備設定（T01-001）\n\n18 PoC＋横断4、FX01〜14を登録した準備スナップショット。実験・FX実データ・PPTX生成は未実施。\n\n- [criteria.yaml](criteria.yaml)：criterion-ID、原文/節/行/hash、指標/値/単位/比較式/母数、機能/性能等の区分、全件未承認提案。\n- [execution.yaml](execution.yaml)：作業ルート、候補アダプター、監視時間、反復/終了コード、保存未決定と実行前ゲート。\n- [cases manifest](../cases/manifest.yaml)：22対象、操作群、母数と算定規則、PoC02初回/最終・PoC08最小/全件、期待挙動/終了コード・依存/証跡/担当。\n- [fixtures manifest](../fixtures/manifest.json)：14件の予定ファイル、独立正解、初期/追加担当。sha256・sizeは未作成なのでnull。\n- [environment.json](../environment/environment.json)／[manual-actions.md](../environment/manual-actions.md)：メタデータ採取と未確保/未確認、人手作業を分離。\n\n## 準備データの再現・検査\n\nリポジトリルートで次を使う。ビルダーは当該結果ディレクトリの準備用補助であり、PoCエンジン・ランナー・正式Schemaではない。アプリ起動、外部送信、fixture実データ作成を行わない。\n\n\`\`\`text\nnode tasks/results/T01-001/build-preparation.mjs --check\nnode tools/task-management/cli.mjs check\nnode tools/task-management/cli.mjs generate\nnode tools/task-management/cli.mjs generate --check\n\`\`\`\n\n初回ビルドは同ビルダーを--checkなしで実行した。現在のsourceと環境台帳から6ファイルを生成し、環境台帳自体は上書きしない。後続でケース/設定を具体化したらこの準備スナップショットを無条件に再生成しない。版・理由・影響と旧結果を残して更新し、当該ビルダーの比較基準も見直す。\n\n## 読み方と制約\n\nYAMLはJSON記法のYAML1.2。全PLAN値・反復・母数は提案の状態を保持し、達成しても正式合格/採用を自動決定しない。性能目安はPoC01/08の60秒・X04の180秒/2GB。監視300秒、負荷900秒、接続600秒はハング防止の局所暫定値で性能閾値ではない。\n\n正常試行、独立ケース、測定反復を混同しない。性能は予熱1除外＋5測定、PoC01正常3回、PoC08全件20枚×3画像化、AI未見40枚×3評価は別系列。PoC09修正は各品質10指摘。\n\nPoC01は異常5枠の第5名称が原PLANで明確でない。EXECのパス境界とT01-002の指定範囲からフォルダ逸脱を局所案とし、実行前に確定する。PoC10/11/12等の操作群・X01の設定組合せは数を創作せずnullと算定規則を保持。\n\nPoC07はPoC06の最小チャート基盤を使い正式なデータ編集評価を担当。PoC18の抽出準備と、人手確認後・PoC12/17成立後の3修正を分ける。PoC02初回/最終は別phaseに正常3回と異常4ケースを保持。PoC08最小出力は全件合格に算入せず、PoC03の手動基準画像取得を妨げない。\n\nFX05はT01-006がbase/three-wayを初期作成し、T01-007がprotectionを追加する。すべてのFX実体・独立正解・hash・確認者はまだ未作成/未確認。ネイティブ原本の通常PowerPoint操作、人手編集確認、FX10の2名採点を自動で済んだことにしない。\n\nW1のOS/Office登録/フォント等は取得したが、PowerPoint通常起動・ライセンス・実画面倍率は未確認。C1の稼働/インストール情報と実起動経路は別、C2の対象ChatGPTデスクトップは未確認、W2未確保、macOS実機は将来。\n\n保存担当・期限・実保存先確認は未定、実資料利用/外部送信は不可の既定。個別実験の開始前に[環境/Git運用](../../docs/development/environment-and-git.md)と[保存規約](../../docs/development/evidence-policy.md)の条件を満たす。準備タスクDONEは後続実験READYやPoC合格を意味しない。\n`;
const outputs={'poc/config/criteria.yaml':criteriaFile,'poc/config/execution.yaml':execution,'poc/cases/manifest.yaml':manifest,'poc/fixtures/manifest.json':fixtureManifest,'poc/environment/manual-actions.md':manualText,'poc/config/README.md':readme};
assert.equal(cases.length,22);assert.equal(fixtures.length,14);assert.equal(new Set(criteria.map(c=>c.id)).size,criteria.length);
const criterionIds=new Set(criteria.map(c=>c.id)),taskIds=new Set(ledger.tasks.map(t=>t.id));
for(const c of cases){assert(c.source.text===section(P,c.id.startsWith('X')?`10.${Number(c.id.slice(1))} `:c.id+'：').text);c.criteria_ids.concat(c.common_criteria_ids,c.measurement_criteria_ids).forEach(id=>assert(criterionIds.has(id),id));c.owner_tasks.forEach(id=>assert(taskIds.has(id)));c.fixture_ids.forEach(id=>assert(fixtures.some(f=>f.id===id)));c.dependencies.forEach(id=>assert(cases.some(t=>t.id===id)));c.manual_actions.forEach(id=>assert(manualText.includes('## '+id+' '),id));assert.equal(c.execution_status,'not_run');assert.equal(c.measurements,null);assert(c.title&&c.expected_behavior&&c.required_evidence.length);}
for(const f of fixtures){assert.equal(f.created,false);assert.equal(f.sha256,null);assert.equal(f.confirmed_by,null);f.planned_files.forEach(p=>{assert.equal(p.sha256,null);assert(!fs.existsSync(path.join(root,p.path)),p.path+' unexpectedly exists');});}
for(const c of criteria){assert.equal(c.approval_status,'proposed_unapproved');assert.equal(c.approval_record,null);assert.equal(c.measurement,null);assert(c.unit&&c.comparison&&c.population&&c.source_criterion_text);}
assert.equal(criteria.find(c=>c.id==='PoC06-cases').value,78);assert.equal(criteria.find(c=>c.id==='PoC05-cases').value,24);assert.equal(criteria.find(c=>c.id==='PoC09-recall').value,80);assert.equal(criteria.find(c=>c.id==='COMMON-repeats').value,5);
assert.deepEqual(fixtures.find(f=>f.id==='FX05').creation_owners,['T01-006','T01-007']);
assert.equal(env.poc_runs_performed,0);assert.equal(env.fixture_data_created,false);
if(process.argv.includes('--check')){for(const [file,value] of Object.entries(outputs)){if(typeof value==='string')assert.equal(read(file),value,file);else assert.deepEqual(JSON.parse(read(file)),value,file);}console.log(`PASS: 22 targets, 14 fixtures, ${criteria.length} proposed criteria, all source/owner/ref checks; preparation only`);}
else {for(const [file,value] of Object.entries(outputs))fs.writeFileSync(path.join(root,file),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n');console.log(`Built 6 preparation files; environment inventory unchanged; ${criteria.length} criteria`);}
