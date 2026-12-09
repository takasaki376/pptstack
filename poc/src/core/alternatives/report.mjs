import fs from 'node:fs';import path from 'node:path';import {read,hash,put} from './setup.mjs';
const run='poc/runs/RUN-T01-023-20261209/T01-023',result='tasks/results/T01-023',confirmation='poc/expected/FX05/alternatives/confirmation.json';
const confirmed=fs.existsSync(confirmation)&&read(confirmation).status==='confirmed',state=confirmed?'DONE':'BLOCKED';
const audit=read(run+'/audit-001.json'),native=read(run+'/native-001/semantic-audit.json'),ordered=read(run+'/native-001/ordered-format-audit.json');
if(native.native_success!==38||native.rows.some(r=>!r.native_success||r.declared_supported_attribute_changes.length))throw Error('Native result changed');
const report=`# 主要リスクの代替・併用構成比較

2026-12-09／T01-023。**自動実験・分析・回帰は実施済み、タスク状態${state}**。${confirmed?'利用者が新8対象の表示・編集・別名保存・再開封を確認した。':'新8対象の通常操作確認待ち。自動検査や旧版の確認で代用しない。'} 機能基準・正式採用・タスク完了は別管理で、全閾値proposed_unapproved。G2/G5の正式Goは保留を維持する。

## 候補・固定入力・基準

[候補表](../expected/FX05/alternatives/candidate-matrix.json)、[16ケース正解](../expected/FX05/alternatives/cases.json)、[故障注入計画](../expected/FX05/alternatives/transaction-plan.json)、[補助2境界](../expected/FX05/alternatives/additional-boundaries.json)、[基準原文snapshot](../expected/FX05/alternatives/criteria-snapshot.json)。入力/旧コードhashは[input-snapshot](../../tasks/results/T01-023/input-snapshot.json)、現環境は[environment](../../tasks/results/T01-023/environment.json)。同じ固定入力・正解・1機能試行/候補で比較。性能予熱1+測定5は実施せず、性能主張なし。16件と100%は新たな未承認案で、旧PLANの21操作/30変更10無変更/保護12追加10を減らしていない。

| 責務 | 現行A | 代替・併用B |
|---|---|---|
| 生成/解析 | 固定FX05、Node標準XML/ZIPとPowerPoint | 共有。旧コード/正解は保全、候補コピーで実施 |
| ID | UUID/物理ID/パーツ＋呼出元の由来boolean | 外部文書名前空間ゲート＋同じ追跡器。名前空間は入口/人が管理、コピー元を自動解決する機能ではない |
| 差分読取 | 重複排除したrPr集合 | 段落/ラン順序・文字範囲・空ラン・明示/既定プロパティ。継承後の見た目は未解決 |
| 保護/パッチ | 旧B/P/D・限定XML更新 | 旧設計契約を共有。新書式表現を完了Dへ黙って移行せず、読み取りの比較候補と書込契約を区別 |
| 抽出物の由来 | 申告source hash、キャッシュ由来期待値 | 実P再抽出、packageとsnapshotの内容一致、再抽出後P hash再確認 |
| 公開/復旧 | P/Dロック＋stageをMove、receipt | P/D/stageロック・検査hash照合・同じストリームからCreateNew・journal。欠落/不整合receipt時は停止。コピー途中の部分出力を自動完了しない |
| 保存/レンダリング | Windows PowerPoint COM | 同一Office 16.0.20625.20174、1920×1080。追加導入なし |

候補Bは4原因に対応する局所併用試用で、本番契約や旧coreを変更していない。Aのtransactionはimport補正と公開直後process.exit(99)の故障注入だけを施したコピー。通常Aの処理を修正して元の失敗を消していない。

## 新16境界の実測

| 領域 | A | B | 観測 |
|---|---|---|---|
| ID4 | 安全期待3/4 | 4/4 | A01は別文書なのに呼出元がverifiedLineage=trueという故障条件で誤対応。通常Aでfalseなら停止する。A02複製/A03欠落/A04同形衝突は双方停止 |
| 書式4 | raw差検出1/4 | 4/4 | AはB01範囲交換/B02反復範囲長/B03空ラン位置を見逃す。B04継承対明示は生構造差として双方検出、実表示の同等性はN/A |
| 抽出4 | 安全期待3/4 | 4/4 | C01片側snapshot/C02片側packageはAも最終検査で失敗保全、Bは計画前に拒否。C03双方古い＋申告hash偽整合ではAが誤版公開、Bは拒否。C04外部D更新は双方停止・更新版維持 |
| 公開4 | 安全期待2/4 | 4/4 | D01stage追記/D02パス差替えはAが未検査版を公開しBは拒否。D03公開後receipt前実終了とD04不整合receiptは双方既存出力を維持して再実行停止 |
| 計 | 診断9/16 | 16/16 | 異なる目的のケース合計であり一般資料の成功率ではない。${confirmed?'通常操作確認取得済み。':'必須通常操作未確認のため最終受入前。'} |

C03を公開後に独立再抽出すると、実Pの「文字変更済み」が「テキスト編集対象」へ戻っていた。D02も同じ手編集喪失を確認。D01は本文を維持するが、公開バイトhashが検査済みhashと不一致。元P/完了Dは上書きしない専用別版の実験で、利用者原本の喪失ではない。Bは3件とも公開せず原本とDを保持。[独立監査](../runs/RUN-T01-023-20261209/T01-023/audit-001.json)は、取り違えたキャッシュから期待値を逆生成せず、公開済みPPTXを再抽出して確認した。

D03は実プロセスexit99、result/receipt未記録・公開ファイル残存を確認し、再開は両候補stopped_existing_output。成功復旧とは数えず安全停止と分類する。追加SRC-C04-P（外部P更新）とPUB-D04-MISSING（receipt欠落）は各候補2/2で外部版/出力/Dを保全した。主16の分母へ足していない。

## 旧母集団の回帰・通常保存

| 集合 | A/Bの実測 | 取得・再利用条件 |
|---|---|---|
| FX04独立21操作 | 1593/1594追跡、誤同定0、新規2/2、複製0/12。旧resolvedと完全一致 | 両経路を21件再計算。旧抽出と独立oracleはhash固定して再利用。新たなCOM操作21件を行ったという意味ではない |
| FX05差分30変更＋無変更10 | 各TP31/FP0/FN0、precision/recall100%、無変更10例差0 | 同じパッケージを両表現で再正規化。Bは文字更新由来の範囲メタデータ2件を副次観測として別集計 |
| 旧分類8境界 | 共通の旧B/P/D契約で再計算 | 新書式契約への移行は未実施。独立旧期待と照合し、競合/停止を維持 |
| 旧UI補助9 | 各9/9で必要属性を検出 | 元の利用者編集P hash一致。補助であり主precisionへ追加しない |
| 保護12/追加10 | 各12/12・10/10。保護717/717、許可4/4、拒否8/8 | A/Bの新しい専用P/D/出力で全件実実行。717は属性観測で図形数ではない |
| 復旧3経路 | 各3/3で再開公開、再実行already_published・重複0 | save-midway/計画後/検査後停止の各失敗・完了D・新attempt・receiptを保持 |
| 別版代替8 | 各8/8、保護維持・独立許可更新のみ | 旧拒否要求を黙って採用せず、新候補で別版を実生成。利用者による代替案採用は仮定しない |
| 実未保存編集 | Bは強制保存0、Saved=false・メモリ編集・原P hash維持、終了後hash維持 | 所有した合成COMだけに新たに未保存編集を作った。Aの実UI旧証跡と今回のガード再実行を区別 |
| 実機再開封/別名保存/再開封 | 38/38成功、旧対応属性差0/38 | 正常8＋復旧6＋新書式8＋代替16。各PNGとsaved-package、saved-diffを保持。APIが成功した事実と通常操作確認を分ける |

旧コード/入力/正解の原hashを照合し保全。機能1試行の結果で性能や大規模信頼性を保証しない。値や保護は緩い類似度でなく正規化実値で照合。画像は故意に変更した意味/書式の目視補助で、SSIM同等性の実測はN/A、固定除外マスクなし。RGB差8・1%/SSIM0.99や幾何0.5pt/0.1度は未承認案のまま保持し、未測定値を0で埋めない。6枚（FMT01前後、FMT02前後、FMT03後、content-normal-B）を実際に目視し、色範囲・段落・日本語表示を確認した。全38の画像目視をしたという意味ではない。

## 追加発見・未対応・提案

FMT-B03の空ランは通常別名保存で両入力とも削除された。旧対応属性に変化はないがBのordered text_formatには8書式ファイル中2件のraw差が残る。本文や色範囲の喪失と混同せず、[ISSUE-T01-023-02](../../issues/ISSUE-T01-023-02.md)へ記録。raw表現と表示意味を分ける候補が必要で、今回のBを完成した意味差分契約として採用しない。継承実表示、フィールド/明示改行を含む網羅性、異種書式の書込み、埋込Excel、未知属性は今回解決していない。

ID由来は外部名前空間を正しく維持する前提で、任意の複製操作履歴や自動複製親確定は未対応。BのCreateNewコピーは書込途中の障害で部分出力が残り得る。journal/receipt照合で安全停止する範囲で、電源断からの自動復旧・ネットワーク/クラウドファイルの原子的公開は未検証。別言語COM/Open XML SDK/Office.js等は未評価=N/A、重み付き総合点は作らない。

Windows固有はPowerShell ZIP/COM・ファイル共有ロック。解析・ポリシー・固定ケースは共通化候補だがmacOS実機/別Office版/他AI入口は未検証。旧実装の静的3課題は本比較で具体的な失敗を再現したが、旧本体を修正/正式採用したわけではなく、元課題を解消済みにしない。

## 証跡・人手・後続

run：poc/runs/RUN-T01-023-20261209/T01-023。comparison-002、transactions-001、supplement-001、additional-boundaries-001、native-dirty-B-001、native-001に前後値/入力/正解/ログ/出力/失敗ステージ/画像/評価を分離。初回compareはB-package所在誤りで中断し、部分結果を残してcomparison-002へ修正再実行。package.ps1のsandbox実行はポリシー拒否後、承認付き同コマンドで実行、設定緩和なし。既存PowerPointを検出した初期は接続せず、利用者の「終了しました」後に実機作業を開始した。

[通常操作手順](../expected/FX05/alternatives/manual-review.md)・[review原hash](../expected/FX05/alternatives/review-manifest.json)の新8対象を確認する。${confirmed?'[今回の回答](../expected/FX05/alternatives/confirmation.json)を採用し、旧版回答は新候補へ流用していない。':'確認を依頼済みで、回答を待つ。'} 保存は既存合意のローカル/Git除外・採用判断まで・利用者保管/削除別途確認・バックアップ未確認を継承、外部送信/commit/pushなし。

T01-019/020はTODO・outline・結果なしでobserves。独立比較は実施し、統合更新/復元の成立はT01-024/025へ持越し。CRF01〜04は本結果、05図表・06任意テンプレート・07最終Work・08統合・09Marp/HTML・10他OSは該当後続で評価する。台帳依存/要件/閾値/正式採用を変更せず、後続を自動実行しない。G2はID未達/書式意味差/統合未検証で保留、G5は採用未決定。候補Bは追加の正式判断材料である。
`;
fs.writeFileSync('poc/reports/alternative-comparison.md',report);
const record=`# T01-023 実行結果 attempt-001

- 実行状態：${confirmed?'完了':'自動実験完了・通常操作確認待ち'}
- タスク状態：${state}
- 指示書実行時パス：tasks/instructions/T01/T01-023.md、版0.1。hashはinput-snapshot.json
- 現在パス：${confirmed?'tasks/finish/T01-023.md':'tasks/instructions/T01/T01-023.md'}
- 開始UTC：${read(result+'/input-snapshot.json').started_at}。本記録生成UTC：${new Date().toISOString()}（利用者日付JST2026-12-09）
- 作業者：Codex／通常操作確認者：${confirmed?'利用者、confirmation.json':'利用者へ依頼済み'}
- 前提：T01-008 attempt-001 DONE、required_decisionsなし。T01-019/020は未到来observesでハード待ちにしない
- 入力/コード/環境hash：input-snapshot.json、environment.json、final-validation.json
- 変更：poc/src/core/alternatives、poc/src/adapters/alternatives、poc/tests/alternatives、FX05/alternatives（fixtures/expected）、比較報告、当該結果/台帳、必要課題/生成一覧。旧PoC実装・正解・結果を変更しない
- 証跡：[報告](../../../poc/reports/alternative-comparison.md)、poc/runs/RUN-T01-023-20261209/T01-023

## 完了条件ごとの確認

| AC | 実施・母数 | 結果 | 未確認/制約 |
|---|---|---|---|
| AC01 | A/B4責務、16境界/正解/入力hash、旧回帰との対応、未承認原基準固定 | 実施 | 閾値を正式承認しない |
| AC02 | 16境界×2候補、補助2×2、公開実終了/再実行、公開後独立再抽出 | 診断A9/16・B16/16、元方式の3危険公開を保全 | 継承実表示N/A、一般化不可 |
| AC03 | ID21×2、差分40×2、分類8、補助9×2、保護12追加10×2、別版8×2、復旧3×2、実dirty B、native38 | 自動実施済み。テスト77/77、旧属性の保存後差0/38 | ${confirmed?'通常操作新8対象も確認済み':'必須通常操作新8対象が未確認'}。空ランraw差2/8、ID旧未達維持 |
| AC04 | observes未到来/CRF後半/T01-024/025へ引継ぎ、G2/G5保留 | 実施 | 技術正式採用なし |

## 観測事実

詳細な条件/数値/失敗と代替/回帰は比較報告とaudit-001.json。Aの双方キャッシュ旧版で実P手編集が別版出力から失われた。Aの検査後stage改変/差替えで未検査hashが公開された。Bは拒否。原P/完了Dは全実験で保全し、外部更新ケースではその外部版を残した。公開後receipt前の実exit99は双方既存出力を保全して再実行停止し、自動復旧成功へ数えない。

保護は各717/717、許可4/4、拒否8/8、主12/12・追加10/10。ID追跡1593/1594、複製0/12の旧未達は未解決。差分主TP31/FP0/FN0、無変更10差0。B副次範囲2観測と空ラン保存正規化2ファイルは別集計。自動native38/38と通常操作を分ける。

初期の既存PowerPointには接続/終了せず、利用者の終了連絡後に実機検証した。初回compareの入力パス誤りを修正し元部分結果を残した。sandbox内PS拒否は承認付き同実行へ切替、設定変更なし。

## 未完了・課題・提案

- ISSUE-T01-023-01：${confirmed?'通常確認取得でCLOSED':'OPEN、通常操作の新8対象回答待ち'}。
- ISSUE-T01-023-02：OPEN、空ランrawと表示意味差の分離。旧ISSUE-T01-005/008の問題は局所候補で評価したが旧本体は未修正のため閉じない。
- 正式共通契約・採用・範囲縮小なし。Bの欠落receiptは安全停止に限定、コピー途中障害/電源断/任意資料/継承/異種書式の書込み/macOS/他AIは未検証。
- CRF05〜10、PoC17/18統合結果は後続へ持越し。次候補は案内だけで実行しない。

## 台帳更新と終了

T01-023のみ${state}・latest_resultを本attemptへ同期。${confirmed?'指示書をhash不変でfinishへ移動し、instruction_path/contract_refを更新。':'指示書は未完了のためinstructions/T01に保持。'} 管理check/generate/generate --checkと原入力・他120行保全はfinal-validation.json。基準proposed_unapproved・選定not_selectedを維持する。
`;
fs.writeFileSync(result+'/attempt-001.md',record);
console.log(JSON.stringify({state,confirmed,report_written:true}));
