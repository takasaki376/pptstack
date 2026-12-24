# T01-017 / W01 実行手順書 001 — 独立入力契約と保存再開封ハーネス

- 状態：**PLAN_ONLY 手順書**。実装・PowerPoint操作・FX09生成は未実施。Codex `W01-plan-review-NNN.md` と明示EXECUTE指示を受けるまで全コマンドを実行しない。
- 対応設計：`tasks/planning/T01-017/W01-design-001.md`（本書と対）。全API根拠・probe・schema・100定義は設計書を正本とし、本書はコマンド工程のみを定める。
- cwd：`C:\Users\takas\llmPlugin\pptstack`（Git Bash表記 `/c/Users/takas/llmPlugin/pptstack`）。
- シェル：外側はbash（Git Bash）。PowerShell系は `pwsh.exe` を第一候補（environment-readonly-001.json実測 PS **7.6.11**）。`pwsh.exe` が無い/版不一致なら `powershell.exe` へ無断代替せず停止報告。Node は `node`（実測 v24.22.1）。
- 本W01にMAIN工程はない。全工程は PLAN_ONLY(済)→REVIEW→EXECUTE(SMOKE範囲のみ)→受入待ち。

## 0. フェーズ一覧とゲート

| フェーズ | 内容 | ゲート |
|---|---|---|
| P0 PLAN_ONLY | 本2文書の作成（済） | Codex `W01-plan-review-NNN.md` |
| P1 REVIEW | Codexが設計/手順/構成変更案を審査 | `W01-plan-review-NNN.md`＋EXECUTE指示 |
| E0 ENV | 読取専用の環境/入力/hash/git確認 | 全hash一致・POWERPNT 0件・版記録 |
| E1 DEFINE | 独立100定義4JSONの生成＋contracts自己検査 | contracts exit 0 |
| E2 IMPL | harnessコード作成＋構文検査 | `node --check`/`pwsh`構文error 0件 |
| G1 DEFS-REVIEW | **Codexが独立定義JSONを直接確認するゲート**（W01.md作業2） | Codex確認記録。未通過ならE3以降へ進まない |
| E3 PREFLIGHT | contracts/preflight＋5実負例＋node:test | 正常受理・5負例が期待理由で拒否 |
| E4 SMOKE | fixture→inspect→inspect-pptx→verify→cleanup | smoke-result.json verdict=pass |
| E5 RESULT | W01-result-001.md作成・全証跡hash・停止 | Codex `W01-acceptance-NNN.md`待ち |

## 1. 実行前の共通変数（各コマンドブロックの先頭で初期化）

```bash
cd /c/Users/takas/llmPlugin/pptstack
ROOT=/c/Users/takas/llmPlugin/pptstack
PWSH=pwsh.exe
DATE=$(date +%Y%m%d)
RUNROOT="poc/runs/RUN-PoC16-${DATE}-001"
TRIAL=W01-smoke-001
SMOKE_DIR="${RUNROOT}/PoC16/${TRIAL}"
FIX=poc/fixtures/FX09
EXP=poc/expected/FX09
CORE=poc/src/core/overlap
ADAPT=poc/src/adapters/overlap
TESTS=poc/tests/overlap
```

以降のパスは全て `$ROOT` 起点の相対表記。日本語を含むパス（`docs/sources/`内）はnode/pwshの引数として直接渡し、bash側ではクォートする。

## 2. E0 環境・入力・原本確認（読取のみ。PowerPoint非起動）

### E0-1 inputChecks全件hash再計算（snapshot-002、24件）

```bash
cd /c/Users/takas/llmPlugin/pptstack
node -e "const fs=require('fs'),c=require('crypto'),path=require('path');const s=JSON.parse(fs.readFileSync('tasks/planning/T01-017/input-snapshot-002.json','utf8'));let bad=0,miss=0;for(const f of s.inputChecks){const p=path.join(s.root||'.',f.path);if(!fs.existsSync(p)){console.log('MISSING',f.path);miss++;continue}const h=c.createHash('sha256').update(fs.readFileSync(p)).digest('hex');if(h!==f.expected){console.log('MISMATCH',f.path,'expected',f.expected,'actual',h);bad++}}console.log('checked',s.inputChecks.length,'mismatch',bad,'missing',miss);process.exit(bad+miss?5:0)"
```
- 期待：`checked 24 mismatch 0 missing 0`、exit 0。
- 異常：MISMATCH/MISSINGが1件でもあればexit 5→停止。snapshot-002を上書きせず、不一致一覧をW01-resultへ記録しCodexへ提示（新snapshot番号はCodex判断）。

### E0-2 git状態の保全記録

```bash
cd /c/Users/takas/llmPlugin/pptstack
git status --porcelain > "${RUNROOT:-poc/runs}/.git-status-pre-$(date +%Y%m%d-%H%M%S).txt" 2>&1 || git status --porcelain
```
- 実際にはrun未作成のため、出力は `poc/runs/` が無ければコンソール記録のみとし、E0-5でrun作成後に `pre-execute` スナップショットを保存する。ここでは `git status --porcelain` を実行して目視記録（stdoutをW01-resultへ転記）。

```bash
cd /c/Users/takas/llmPlugin/pptstack
git status --porcelain
git check-ignore -v poc/runs poc/work poc/fixtures/FX09 poc/expected/FX09 || true
```
- 期待：`poc/runs`・`poc/work` がignore対象。追跡済みなら実体を保全して報告（削除しない）。

### E0-3 ランタイム・PowerPoint・baseline確認

```bash
cd /c/Users/takas/llmPlugin/pptstack
node --version
pwsh.exe -NoLogo -NoProfile -Command "\$PSVersionTable.PSVersion.ToString()"
node -e "const {execSync}=require('child_process');try{const v=execSync('reg query \"HKLM\\SOFTWARE\\Microsoft\\Office\\ClickToRun\\Configuration\" /v VersionToReport',{encoding:'utf8'});console.log(v)}catch(e){console.log('REG_QUERY_FAIL',e.message)}"
pwsh.exe -NoLogo -NoProfile -Command "\$p=@(Get-Process POWERPNT -ErrorAction SilentlyContinue); if(\$p.Count -eq 0){'POWERPNT_COUNT=0'; exit 0}else{'POWERPNT_RUNNING pids='+(\$p.Id -join ','); exit 5}"
node -e "const fs=require('fs'),c=require('crypto');const b='resources/presentation-baselines/user-default/v1/baseline.pptx';const m='resources/presentation-baselines/user-default/v1/manifest.json';const h=c.createHash('sha256').update(fs.readFileSync(b)).digest('hex');const mh=c.createHash('sha256').update(fs.readFileSync(m)).digest('hex');console.log('baseline.pptx',h);console.log('manifest.json',mh);process.exit(h==='e1db0fade43d70f7f8e58c66a8bb21a0afc4c9bd12b16d308dde129e63712397'&&mh==='8b1ff283ba068f439305ce12c3ede45d883073ebe4daab3bb026982c7e06e9df'?0:5)"
```
- 期待：node `v24.22.1`系、pwsh `7.6.11`系、Office `16.0.20625.20232`、POWERPNT_COUNT=0、baseline hash一致、全exit 0。
- 異常：いずれか不一致→停止。版差異は「記録して報告」（PowerPoint版・Node版の差異は設計値と照合のうえCodex判断。pwsh不在は代替せず停止）。

## 3. E1 独立100定義の生成（EXECUTE・SMOKE範囲）

### E1-0 出力ディレクトリ作成（既存なら停止）

```bash
cd /c/Users/takas/llmPlugin/pptstack
for d in poc/fixtures/FX09 poc/expected/FX09 poc/src/core/overlap poc/src/adapters/overlap poc/tests/overlap; do
  if [ -e "$d" ]; then echo "EXISTS $d"; else mkdir -p "$d" && echo "MKDIR $d"; fi
done
ls -la poc/fixtures/FX09 poc/expected/FX09
```
- 期待：5ディレクトリがMKDIR（既存ならEXISTS→内容確認し、空でなければ衝突として停止・新番号相談）。

### E1-1 author-definitions実行（構成変更案が採用された場合のみ）

```bash
cd /c/Users/takas/llmPlugin/pptstack
node poc/src/core/overlap/author-definitions.mjs --fixture-dir poc/fixtures/FX09 --expected-dir poc/expected/FX09
echo "EXIT=$?"
```
- 期待：exit 0、`poc/fixtures/FX09/overlap-cases.json`、`poc/expected/FX09/{expected,allow-overlaps,coverage,smoke-expected}.json` の5ファイル生成。既存ファイルがある場合は `wx` 失敗でexit 5（上書き禁止）。
- author-definitions不採用の場合：Devinが設計§7に従いJSONを直接作成（作成方法はwrite tool、UTF-8）。この場合E1-1はスキップしE1-2へ。

### E1-2 contracts自己検査（生成直後）

```bash
cd /c/Users/takas/llmPlugin/pptstack
node poc/src/core/overlap/contracts.mjs \
  --cases poc/fixtures/FX09/overlap-cases.json \
  --expected poc/expected/FX09/expected.json \
  --allow poc/expected/FX09/allow-overlaps.json \
  --coverage poc/expected/FX09/coverage.json \
  --smoke poc/expected/FX09/smoke-expected.json \
  --baseline-manifest resources/presentation-baselines/user-default/v1/manifest.json \
  --baseline-pptx resources/presentation-baselines/user-default/v1/baseline.pptx \
  --out poc/expected/FX09/contracts-selfcheck.json
echo "EXIT=$?"
```
- 期待：exit 0。`contracts-selfcheck.json` に `ok:true`、checks内訳（100ID集合・50/50・群各10・major10・allow35・correction10・baseline hash一致・cases側にverdict/majorキー無し）。
- 異常：exit 5→生成物を保全したまま停止しCodexへ（定義側の不整合。検出器で辻褄を合わせない）。

## 4. E2 ハーネス実装（作成方法と構文検査）

### E2-1 ファイル作成（Devin write tool。順序は依存順）

作成順：
1. `poc/src/core/overlap/contracts.mjs`（schema/ID/件数/hash検査。E1-2で使用済みのためE2で完成形へ）
2. `poc/src/core/overlap/author-definitions.mjs`（採用時のみ。E1-1で使用するため実質E1前に完成している必要あり→**実装順は contracts→author-definitions→E1→残り**に読み替える。下記E2-0参照）
3. `poc/src/core/overlap/inspect-pptx.mjs`
4. `poc/src/core/overlap/preflight.mjs`
5. `poc/src/core/overlap/verify-smoke.mjs`（採用時のみ）
6. `poc/src/core/overlap/run-smoke.mjs`
7. `poc/src/adapters/overlap/check-environment.ps1`（**UTF-8 BOM付き**で保存）
8. `poc/src/adapters/overlap/fixture.ps1`（BOM付き）
9. `poc/src/adapters/overlap/inspect.ps1`（BOM付き）
10. `poc/tests/overlap/contracts.test.mjs`

実装上の必須事項（設計書§3-§10に対応。コード全文は本書に貼らない＝ファイルが正本）：
- contracts.mjs：`validateAll`が `{cases,expected,allow,coverage,smoke}` を読み、ID集合/件数/版/hash/対応を検査。CLIは上記E1-2の引数通り。exit 0/5/2。
- inspect-pptx.mjs：`zip.mjs`/`xml.mjs`/`pptx.mjs`/`pptx-text.mjs`をimport再利用（変更禁止）。shape毎に `{slide_index,slide_tag,object_key(tag),tag,physical_id(cNvPr id),name,parent_path,rect_emu,rect_pt,rot_60000ths,z_index(doc order),fill{visible,type,rgb,alpha},line{visible,weight_pt,rgb,dash,head_end,tail_end},text_bodies,connector{begin,end},group{chOff,chExt,children}}` を出力。`a:alpha`省略=opacity1.0。`p:cxnSp`の`a:stCxn/a:endCxn`を記録。
- preflight.mjs：contracts実行＋`--negatives-dir`へ5変異コピー生成→各々validateAllを実行し期待拒否理由と照合→`preflight.json`出力。
- fixture.ps1：引数 `-SpecFile -Baseline -OutputFile -EvidenceDirectory -ResponseFile`。冒頭でPOWERPNT確認→所有起動→probe ops(P1-P5)→smoke-expected.jsonの`creation.slides`をops順に実行→SaveAs(24)→Close→再開封(-1,0,0)で読み戻し検査→各slide `Export PNG 1920x1080`→Close→所有Quit→`generation.json`/`cleanup-result.json`/`process-lease.json`出力。失敗時はprobe_fail/例外をJSONへ記録しexit 5。既存POWERPNT・baseline hash不一致で即exit 5。
- inspect.ps1：引数 `-InputFile -ResponseFile`。read-only(-1,0,0)で開き、slide/shapeのname/type/id/tags/座標/回転/ZOrderPosition/Fill(ForeColor.RGB,Transparency読戻し)/Line(Weight,ForeColor.RGB,EndArrowheadStyle)/本文/HasTable/HasChart/connector Begin*/End*/GroupItemsを`com-observations.json`へ。所有のみ終了。
- run-smoke.mjs：`--preflight-only`で環境・構文・node:test・manifest複写まで、`--run-root/--trial`でE4実行。内部で fixture.ps1→inspect.ps1→inspect-pptx.mjs→verify-smoke.mjs を直列呼出し、各exit codeとJSONを集約して`smoke-result.json`へ。
- verify-smoke.mjs：smoke-expectedのcasesと保存実体（xml-observations/com-observations/png）を照合。幾何±0.5pt、タグ完全一致、Z順、接続readback、PNG存在/実寸1920×1080/領域inkを検査。unknownはfail。
- check-environment.ps1：`-ProcessesOnly`（PID一覧JSON）/`-ParseDirectory`（指定dirのps1をパーサ検査）の2モード。text-overflow版と同一IF。
- contracts.test.mjs：正常一式受理＋インメモリ変異（欠落/重複/未知ID/許可slide不一致/重大欠落/baseline hash不一致）の拒否をnode:testで検査。

### E2-0 作成順の整合（author-definitionsを使う場合）

E1-1がauthor-definitionsを必要とするため、実装順は **contracts.mjs → author-definitions.mjs → E1実行 → inspect-pptx.mjs → preflight.mjs → verify-smoke.mjs → run-smoke.mjs → ps1×3 → contracts.test.mjs** とする。E2-1の番号は依存関係を示すもので、実際の着手順は本項に従う。**E1-1実行前にauthor-definitions.mjsが完成していること。**

### E2-2 構文検査

```bash
cd /c/Users/takas/llmPlugin/pptstack
for f in poc/src/core/overlap/contracts.mjs poc/src/core/overlap/author-definitions.mjs poc/src/core/overlap/preflight.mjs poc/src/core/overlap/inspect-pptx.mjs poc/src/core/overlap/verify-smoke.mjs poc/src/core/overlap/run-smoke.mjs poc/tests/overlap/contracts.test.mjs; do
  node --check "$f" && echo "OK $f" || echo "SYNTAX_FAIL $f"
done
pwsh.exe -NoLogo -NoProfile -File poc/src/adapters/overlap/check-environment.ps1 -ParseDirectory poc/src/adapters/overlap
echo "PS_PARSE_EXIT=$?"
```
- 期待：全 `OK`、`PS_PARSE_EXIT=0`（parse error 0件）。
- 異常：SYNTAX_FAIL/parse error→修正して再検査（同じ失敗の繰返しはしない。原因確定してから再試行）。

## 5. G1 独立定義レビュー（ゲート。Devinはここで停止してCodex確認を待つ）

E1-2通過後、以下をCodexへ提示して確認を取る：
- `poc/fixtures/FX09/overlap-cases.json`（100ペアの作成仕様。D/N分類を含まないこと）
- `poc/expected/FX09/{expected,allow-overlaps,coverage,smoke-expected}.json`
- `poc/expected/FX09/contracts-selfcheck.json`
- 設計書§7の意図とJSON実体の対応（Codexが直接100行・許可35行・重大10行・coverageを読む）

**Codex確認記録が得られるまでE3以降へ進まない。** 不一致指摘時は旧JSONを削除せず、新ファイル名/新版で対応しCodexへ再提示。

## 6. E3 preflight＋負例（EXECUTE）

### E3-0 runルート作成

```bash
cd /c/Users/takas/llmPlugin/pptstack
DATE=$(date +%Y%m%d)
N=001
while [ -e "poc/runs/RUN-PoC16-${DATE}-${N}" ]; do N=$((10#$N+1)); done
RUNROOT="poc/runs/RUN-PoC16-${DATE}-${N}"
mkdir -p "${RUNROOT}/PoC16/W01-smoke-001/negatives" "${RUNROOT}/PoC16/W01-smoke-001/logs"
echo "RUNROOT=${RUNROOT}"
```
- 期待：`RUNROOT=poc/runs/RUN-PoC16-<date>-<NNN>` が衝突なく作成。既存runは一切変更しない。

### E3-1 preflight実行（正常＋5負例）

```bash
cd /c/Users/takas/llmPlugin/pptstack
node poc/src/core/overlap/preflight.mjs \
  --cases poc/fixtures/FX09/overlap-cases.json \
  --expected poc/expected/FX09/expected.json \
  --allow poc/expected/FX09/allow-overlaps.json \
  --coverage poc/expected/FX09/coverage.json \
  --smoke poc/expected/FX09/smoke-expected.json \
  --baseline-manifest resources/presentation-baselines/user-default/v1/manifest.json \
  --baseline-pptx resources/presentation-baselines/user-default/v1/baseline.pptx \
  --negatives-dir "${RUNROOT}/PoC16/W01-smoke-001/negatives" \
  --out "${RUNROOT}/PoC16/W01-smoke-001/preflight.json"
echo "EXIT=$?"
```
- 期待：exit 0。`preflight.json` に `ok:true`、正常一式受理＋NEG-01..05が各々期待理由（`case_set_mismatch`/`duplicate_id`/`allow_slide_mismatch`/`tag_collision`/`baseline_hash_mismatch`）で拒否。`negatives/NEG-xx/`に実変異コピーが保存される。
- 異常：exit 5→`preflight.json`とnegativesを保全して停止報告。

### E3-2 contracts単体試験

```bash
cd /c/Users/takas/llmPlugin/pptstack
node --test poc/tests/overlap/contracts.test.mjs
echo "EXIT=$?"
```
- 期待：全test pass、exit 0。出力を `logs/contracts-test.log` へ保存（tee）。

## 7. E4 スモーク実行（EXECUTE。PowerPoint起動を伴う）

### E4-0 preflight-only（環境・構文・manifest）

```bash
cd /c/Users/takas/llmPlugin/pptstack
RUNROOT="poc/runs/RUN-PoC16-$(date +%Y%m%d)-001"   # E3-0で確定した値に置換
node poc/src/core/overlap/run-smoke.mjs --preflight-only --run-root "${RUNROOT}/PoC16" --trial W01-smoke-001
echo "EXIT=$?"
```
- 期待：exit 0。環境JSON・コードhash manifest・node:test結果をrun配下へ保存。POWERPNTが1件以上ならここでexit 5。
- 注：`--run-root`はE3-0で作った `RUNROOT/PoC16` を指定（`RUNROOT`変数はE3-0の出力値を使う。dateが変わった場合はE3-0の実値を優先）。

### E4-1 スモーク本実行（fixture→inspect→inspect-pptx→verify）

```bash
cd /c/Users/takas/llmPlugin/pptstack
node poc/src/core/overlap/run-smoke.mjs --run-root "${RUNROOT}/PoC16" --trial W01-smoke-001
echo "EXIT=$?"
```
- 内部で直列実行：
  1. `pwsh.exe -NoProfile -File poc/src/adapters/overlap/fixture.ps1 -SpecFile poc/expected/FX09/smoke-expected.json -Baseline resources/presentation-baselines/user-default/v1/baseline.pptx -OutputFile "${SMOKE_DIR}/smoke.pptx" -EvidenceDirectory "${SMOKE_DIR}" -ResponseFile "${SMOKE_DIR}/generation.json"`
  2. `pwsh.exe -NoProfile -File poc/src/adapters/overlap/inspect.ps1 -InputFile "${SMOKE_DIR}/smoke.pptx" -ResponseFile "${SMOKE_DIR}/com-observations.json"`
  3. `node poc/src/core/overlap/inspect-pptx.mjs "${SMOKE_DIR}/smoke.pptx" --out "${SMOKE_DIR}/xml-observations.json"`
  4. `node poc/src/core/overlap/verify-smoke.mjs --expected poc/expected/FX09/smoke-expected.json --run "${SMOKE_DIR}" --out "${SMOKE_DIR}/smoke-result.json"`
- 期待：exit 0。`smoke-result.json` verdict=pass。`smoke.pptx`存在、`png/slide-00{1..5}.png`（S01-S04+PROBE）が1920×1080、`com-observations.json`/`xml-observations.json`/`process-lease.json`/`cleanup-result.json`が揃う。`after_powerpoint_pids`が空。
- 異常：いずれかexit 5→その時点のJSON/ログを保全して停止。`probe_fail:P*`なら設計書§6の停止経路に従いCodexへ。POWERPNT残存なら`left_open_*`を記録して報告（killしない）。

### E4-2 実体の手動照合（Codex受入の前段）

```bash
cd /c/Users/takas/llmPlugin/pptstack
SMOKE_DIR="${RUNROOT}/PoC16/W01-smoke-001"
ls -la "${SMOKE_DIR}" "${SMOKE_DIR}/png"
node -e "const fs=require('fs');for(const f of ['smoke.pptx','com-observations.json','xml-observations.json','generation.json','process-lease.json','cleanup-result.json','smoke-result.json']){const p='${SMOKE_DIR}/'+f;console.log(f,fs.existsSync(p)?fs.statSync(p).size:'MISSING')}"
pwsh.exe -NoLogo -NoProfile -Command "\$p=@(Get-Process POWERPNT -ErrorAction SilentlyContinue); 'POWERPNT_NOW='+\$p.Count"
```
- 期待：全ファイル存在・サイズ>0、PNGが5枚、POWERPNT_NOW=0。

## 8. E5 結果文書と終了

### E5-1 index.json生成（run内全ファイルhash）

```bash
cd /c/Users/takas/llmPlugin/pptstack
SMOKE_DIR="${RUNROOT}/PoC16/W01-smoke-001"
node -e "const fs=require('fs'),c=require('crypto'),path=require('path');const root='${SMOKE_DIR}';const out=[];function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name!=='index.json'){const b=fs.readFileSync(p);out.push({path:path.relative(root,p).replace(/\\\\/g,'/'),bytes:b.length,sha256:c.createHash('sha256').update(b).digest('hex')})}}}walk(root);fs.writeFileSync(path.join(root,'index.json'),JSON.stringify({root,files:out},null,2));console.log('indexed',out.length)"
```
- 期待：`indexed <N>`。index.jsonがrun内全成果のpath/bytes/sha256を保持。

### E5-2 W01-result-001.md作成

Devinが `tasks/planning/T01-017/W01-result-001.md` を新規作成し、以下を記録：実コマンド一覧と各終了コード、生成ファイルとhash、smoke結果、preflight/負例結果、probe結果（P1-P5のreadback値）、未実施・失敗・残件、所有プロセス終了の確認（process-lease/cleanup-result/POWERPNT_NOW）、baseline hash不変の再確認、既存変更未接触の確認。**その後停止し、Codex `W01-acceptance-NNN.md` を待つ。W02へ進まない。**

## 9. 異常・停止・再実行の共通規則

- 停止条件：未固定期待値/未知API probe不成立/既存POWERPNT/スモーク不成立/出力衝突/原本hash変化/許可外操作/必須人手不足/構成変更案の不採用。
- 失敗時：当該run/subrunを削除せず保全。新しいtrial/run番号で再実行（`--trial W01-smoke-002`等）。旧失敗・旧定義・旧コードhashを残す。
- 原本保全：baseline.pptx/manifestは読取のみ。input-snapshot-002・既存タスク差分（T01-016等）は一切変更しない。
- コマンド置換の点検：`$()`・バッククォート・`"`を含む引数はbashでクォート済み。`pwsh.exe -Command`内の`$`は`\$`でエスケープ（上記コマンドはエスケープ済み）。日本語パスはnode/pwshへ直接渡す。
- インストール・ExecutionPolicy変更・Bypass・commit/push・管理更新・権限緩和は禁止。

## 10. 計画-実績差分の扱い

実行中に設計/本書と異なるコマンド・API・閾値・母数が必要になった場合は、**当該設計書か本手順書だけを改版（新番号）してCodexへ戻す**。実行しながら無断でAPI/出力/閾値/母数を変えない。差分はW01-result-001.mdへ「計画値/実績値/理由/影響」を記録する。
