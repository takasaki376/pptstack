import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const rel = p => path.relative(root, p).replaceAll('\\', '/');
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const put = (p, value) => {
  if (fs.existsSync(p)) throw new Error('Preserve existing output: ' + p);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
};

const indexPath = path.join(root, 'tasks/task-index.yaml');
const ledger = readJson(indexPath);
const task = ledger.tasks.find(t => t.id === 'T01-010');
if (!task) throw new Error('T01-010 missing');
if (task.status !== 'TODO') throw new Error('T01-010 is not TODO: ' + task.status);
const instructionPath = path.join(root, task.instruction_path);
const instructionText = fs.readFileSync(instructionPath, 'utf8');
const contract = JSON.parse(instructionText.match(/```json\s*([\s\S]*?)```/)[1]);
if (contract.id !== 'T01-010') throw new Error('Unexpected contract id');

const files = [];
function walk(input) {
  const abs = path.join(root, input);
  if (!fs.existsSync(abs)) throw new Error('Missing input: ' + input);
  const stat = fs.statSync(abs);
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(abs).sort()) walk(path.join(rel(abs), name));
  } else {
    files.push({ path: rel(abs), sha256: hash(abs) });
  }
}
for (const input of [...contract.inputs, 'tasks/task-index.yaml', task.instruction_path]) walk(input);
files.sort((a, b) => a.path.localeCompare(b.path));

const resultDir = path.join(root, 'tasks/results/T01-010');
put(path.join(resultDir, 'input-snapshot.json'), {
  task_id: 'T01-010',
  started_at: new Date().toISOString(),
  instruction_path: task.instruction_path,
  instruction_sha256: hash(instructionPath),
  instruction_version: contract.instruction_version,
  contract,
  files,
  predecessor: ledger.tasks.find(t => t.id === 'T01-009'),
  environment_check: {
    node: process.version,
    powershell: '5.1.26100.10248',
    powerpoint_process_at_start: 'not_running',
    formal_adoption: false
  },
  storage: 'local only, prior consent, no deletion/push',
  formal_adoption: false
});
put(path.join(resultDir, 'ledger-before.json'), ledger);
put(path.join(resultDir, 'attempt-001.md'), `# T01-010 実行結果 attempt-001

- 実行状態：実行中
- タスク状態：IN_PROGRESS
- 指示書の実行時パス・現在パス：${task.instruction_path}（未移動）
- 指示書版・hash／入力版・hash／コード版：instruction_version ${contract.instruction_version}、input-snapshot.json
- 開始日時：${new Date().toISOString()}（UTC）
- 作業者／確認者：Devin（実装・自動検証）／通常操作確認は利用者へ依頼予定
- 前提タスク結果・必要決定・承認記録：T01-009 attempt-001 DONE。必要決定なし。提案基準はproposed_unapproved
- 変更ファイル：開始時点では本attempt、input-snapshot、ledger-before、task-indexの当該行のみ
- 出力・証跡への相対リンク：poc/expected/FX03/cross-template/、poc/fixtures/FX03/cross-template/、poc/src/core/cross-template/、poc/src/adapters/cross-template/、poc/tests/cross-template/、poc/reports/PoC05.md、poc/runs/<run-id>/PoC05/<case-id>/

## 完了条件ごとの確認

| AC | 条件 | 実施した検証 | 結果・実測/母数 | 証跡 | 未確認理由 |
|---|---|---|---|---|---|
| AC01 | 全24例の素材・方針・座標/テーマ変換・固定要素優先・独立構造/画像正解が実行前に固定される | これから固定 | 未採取 | input-snapshot.json | 実験未実施 |
| AC02 | 24例の転用・再開封・内容/数値/編集性と方針別の画像/属性/はみ出しを評価する | これから実施 | 未採取 | 未作成 | 実験未実施 |
| AC03 | マスタ対応・重複/欠落・未知領域停止・未達の代替と関連回帰を報告する | これから実施 | 未採取 | 未作成 | 実験未実施 |

## 観測事実

- 指示書 tasks/instructions/T01/T01-010.md version ${contract.instruction_version} を入口に、task-contractのinputs/outputs/ACを確認した。
- 前提T01-009はDONE。固定FX03の同一確認済み元マスタ転用まで成立し、任意テンプレート解決済みではない。
- 開始時点でPowerPointプロセスは未検出、Node ${process.version}、Windows PowerShell 5.1.26100.10248。
- Git作業ツリーは開始時点で差分なし。

## 推測・提案

- なし（実験前）。

## 未完了・課題・制約

- 24例の独立正解・素材・変換規則・基準画像・通常操作確認が未作成/未実施。
- 必要な人手確認が残る場合はBLOCKED/REVIEWへ遷移し、成功扱いしない。

## PoCの場合

- PoC ID／run-id／case-id：PoC05／未採番／CT-<AB|BA|AC>-<KEEP|ADAPT>-<COMPARE|CHART|TABLE|LOGO>
- 実験実施状態／機能判定／基準承認状態：未実施／未評価／proposed_unapproved
- 母数不足・除外・必須手動未確認：全24例が未実施
- 元方式の失敗と代替試験・回帰証跡：なし
- macOSで共通化可能・置換必要・未検証：未検証

## 台帳更新と終了

- T01-010をTODOからIN_PROGRESSへ更新し、latest_resultを本attemptへ設定する。
`);

task.status = 'IN_PROGRESS';
task.latest_result = 'tasks/results/T01-010/attempt-001.md';
fs.writeFileSync(indexPath, JSON.stringify(ledger, null, 2) + '\n');
console.log(JSON.stringify({ ok: true, files: files.length, attempt: 'tasks/results/T01-010/attempt-001.md' }));
